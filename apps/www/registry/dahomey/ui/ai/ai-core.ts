/*
 * The shared, pure core of the Dahomey AI family: message types, the stream protocol
 * (parser and reducer), slash commands, keyboard rules and formatting. No React, no DOM:
 * usable on the server, in a worker and in tests.
 */

/* ───────────────────────── Messages ───────────────────────── */

export type ChatRole = "user" | "assistant";

export type ToolCall = {
  id: string;
  /** Machine name, e.g. `search_web`. */
  name: string;
  /** What a person reads: « Recherche sur le web ». */
  title?: string;
  args?: Record<string, unknown>;
  status: "running" | "done" | "error";
  /** Short result shown when the card is opened. */
  result?: string;
  startedAt?: number;
  endedAt?: number;
};

export type Citation = {
  /** The number written in the text, `[1]`. */
  index: number;
  title: string;
  url: string;
  /** Site name; the host of `url` when absent. */
  source?: string;
  snippet?: string;
};

export type Attachment = {
  id: string;
  name: string;
  size: number;
  type: string;
  /** Upload progress 0..1 while `status` is `uploading`. */
  progress?: number;
  status?: "uploading" | "ready" | "error";
  url?: string;
};

export type MessageStatus = "thinking" | "streaming" | "done" | "error" | "stopped";

export type ChatMessage = {
  id: string;
  role: ChatRole;
  /** Markdown. Grows while `status` is `streaming`. */
  content: string;
  createdAt: number | string | Date;
  status?: MessageStatus;
  /** What the assistant says it is doing, in turn, while thinking. */
  thinking?: string[];
  tools?: ToolCall[];
  citations?: Citation[];
  attachments?: Attachment[];
  /** A slash command the message was sent with. */
  command?: string;
  feedback?: "up" | "down" | null;
  error?: string;
  /** The model or agent that wrote it. */
  model?: string;
};

/* ───────────────────────── Stream protocol ───────────────────────── */

/**
 * One event of a model stream. A server sends them as Server-Sent Events (`data: {...}`)
 * or as newline-delimited JSON; `createStreamParser` reads both.
 */
export type StreamEvent =
  | { type: "thinking"; label: string }
  | { type: "text"; delta: string }
  | { type: "tool-start"; id: string; name: string; title?: string; args?: Record<string, unknown> }
  | { type: "tool-end"; id: string; result?: string; error?: string }
  | { type: "citation"; citation: Citation }
  | { type: "done" }
  | { type: "error"; message: string };

const EVENT_TYPES = new Set(["thinking", "text", "tool-start", "tool-end", "citation", "done", "error"]);

function asEvent(value: unknown): StreamEvent | null {
  if (!value || typeof value !== "object") return null;
  const v = value as Record<string, unknown>;
  if (typeof v.type !== "string" || !EVENT_TYPES.has(v.type)) return null;
  switch (v.type) {
    case "thinking":
      return typeof v.label === "string" ? { type: "thinking", label: v.label } : null;
    case "text":
      return typeof v.delta === "string" ? { type: "text", delta: v.delta } : null;
    case "tool-start":
      return typeof v.id === "string" && typeof v.name === "string" ? (v as StreamEvent) : null;
    case "tool-end":
      return typeof v.id === "string" ? (v as StreamEvent) : null;
    case "citation": {
      const c = v.citation as Citation | undefined;
      if (!c || typeof c.index !== "number" || typeof c.url !== "string" || typeof c.title !== "string") return null;
      // A source that is not plain http(s) keeps its number and title but loses its address: never a link.
      return { type: "citation", citation: { ...c, url: safeUrl(c.url) ?? "" } };
    }
    case "error":
      return { type: "error", message: typeof v.message === "string" ? v.message : "Erreur inconnue" };
    default:
      return { type: "done" };
  }
}

export type StreamParser = {
  /** Feeds a chunk (it may end in the middle of a line); returns the events completed. */
  push(chunk: string): StreamEvent[];
  /** Reads what is left once the stream ended. */
  flush(): StreamEvent[];
  /** Lines that were not events (bad JSON, unknown types), for diagnostics. */
  readonly skipped: number;
};

/**
 * An incremental reader for model streams: SSE (`data: {...}` lines, `:` comments,
 * `[DONE]`) and NDJSON (one JSON object per line), even mixed, even split anywhere
 * across chunks. Malformed lines are skipped, never thrown.
 */
export function createStreamParser(): StreamParser {
  let buffer = "";
  let skipped = 0;
  const line = (raw: string): StreamEvent | null => {
    let text = raw.replace(/\r$/, "").trim();
    if (!text || text.startsWith(":") || /^(event|id|retry):/.test(text)) return null;
    if (text.startsWith("data:")) text = text.slice(5).trim();
    if (!text) return null;
    if (text === "[DONE]") return { type: "done" };
    try {
      const event = asEvent(JSON.parse(text));
      if (!event) skipped += 1;
      return event;
    } catch {
      skipped += 1;
      return null;
    }
  };
  const drain = (final: boolean) => {
    const events: StreamEvent[] = [];
    const lines = buffer.split("\n");
    buffer = final ? "" : (lines.pop() ?? "");
    for (const l of lines) {
      const e = line(l);
      if (e) events.push(e);
    }
    return events;
  };
  return {
    push(chunk) {
      buffer += chunk;
      return drain(false);
    },
    flush() {
      return drain(true);
    },
    get skipped() {
      return skipped;
    },
  };
}

/**
 * The assistant message after one stream event: thinking words gather, text grows,
 * tools start and end, citations are added once by number. Pure: returns a new message.
 */
export function applyStreamEvent(message: ChatMessage, event: StreamEvent, now = Date.now()): ChatMessage {
  switch (event.type) {
    case "thinking":
      return {
        ...message,
        status: message.content ? message.status : "thinking",
        thinking: [...(message.thinking ?? []).filter((w) => w !== event.label), event.label],
      };
    case "text":
      return { ...message, status: "streaming", content: message.content + event.delta };
    case "tool-start": {
      const tools = (message.tools ?? []).filter((t) => t.id !== event.id);
      const tool: ToolCall = { id: event.id, name: event.name, title: event.title, args: event.args, status: "running", startedAt: now };
      return { ...message, tools: [...tools, tool] };
    }
    case "tool-end":
      return {
        ...message,
        tools: (message.tools ?? []).map((t) =>
          t.id === event.id ? { ...t, status: event.error ? "error" : "done", result: event.error ?? event.result ?? t.result, endedAt: now } : t,
        ),
      };
    case "citation": {
      const rest = (message.citations ?? []).filter((c) => c.index !== event.citation.index);
      return { ...message, citations: [...rest, event.citation].sort((a, b) => a.index - b.index) };
    }
    case "error":
      return { ...message, status: "error", error: event.message, tools: settleTools(message.tools, "error", now) };
    case "done":
      return { ...message, status: "done", tools: settleTools(message.tools, "done", now) };
  }
}

function settleTools(tools: ToolCall[] | undefined, as: "done" | "error", now: number) {
  return tools?.map((t) => (t.status === "running" ? { ...t, status: as, endedAt: now } : t));
}

/** Reads a fetch body (or any async source of text) as stream events. */
export async function* readStream(
  source: ReadableStream<Uint8Array> | AsyncIterable<string | Uint8Array>,
  signal?: AbortSignal,
): AsyncGenerator<StreamEvent> {
  const parser = createStreamParser();
  const decoder = new TextDecoder();
  const iterable: AsyncIterable<string | Uint8Array> =
    Symbol.asyncIterator in source
      ? (source as AsyncIterable<string | Uint8Array>)
      : {
          async *[Symbol.asyncIterator]() {
            const reader = (source as ReadableStream<Uint8Array>).getReader();
            try {
              for (;;) {
                const { done, value } = await reader.read();
                if (done) return;
                yield value;
              }
            } finally {
              reader.releaseLock();
            }
          },
        };
  for await (const chunk of iterable) {
    if (signal?.aborted) return;
    const text = typeof chunk === "string" ? chunk : decoder.decode(chunk, { stream: true });
    yield* parser.push(text);
  }
  yield* parser.flush();
}

/* ───────────────────────── Slash commands ───────────────────────── */

export type SlashCommand = {
  /** Typed after the slash: `resume`. Lowercase, no spaces. */
  name: string;
  /** Shown in the menu: « Résumer ». */
  label: string;
  description?: string;
  /** Other words that find it. */
  keywords?: string[];
  /** Menu group heading. */
  group?: string;
  /** Shortcut shown on the right, e.g. `⌘R`. */
  shortcut?: string;
};

/** The slash being typed before the caret: `/` at the start or after a space, then a word. */
export function slashQuery(text: string, caret: number): { query: string; start: number; end: number } | null {
  const before = text.slice(0, caret);
  const match = /(^|\s)\/([\p{L}\p{N}_-]*)$/u.exec(before);
  if (!match) return null;
  const start = caret - match[2].length - 1;
  return { query: match[2], start, end: caret };
}

const fold = (s: string) =>
  s
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase();

/** How well `query` matches `command`: higher is better, 0 is no match. */
export function scoreCommand(command: SlashCommand, query: string): number {
  const q = fold(query);
  if (!q) return 1;
  const name = fold(command.name);
  const label = fold(command.label);
  if (name === q) return 100;
  if (name.startsWith(q)) return 80 - Math.min(20, name.length - q.length);
  if (label.startsWith(q)) return 60;
  const words = [label, ...(command.keywords ?? []).map(fold)].join(" ").split(/[\s-]+/);
  if (words.some((w) => w.startsWith(q))) return 40;
  if (q.length >= 3 && (name.includes(q) || label.includes(q))) return 25;
  // Letters in order from the first one (`rsm` finds `resume`).
  if (name[0] !== q[0]) return 0;
  let i = 0;
  for (const ch of name) if (ch === q[i]) i += 1;
  return i === q.length ? 10 : 0;
}

/** The commands matching `query`, best first; ties keep their order. */
export function filterCommands(commands: readonly SlashCommand[], query: string): SlashCommand[] {
  return commands
    .map((command, order) => ({ command, order, score: scoreCommand(command, query) }))
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score || a.order - b.order)
    .map((r) => r.command);
}

/** The next highlighted row of a list of `length`, wrapping around. */
export function moveActive(index: number, delta: number, length: number): number {
  if (length <= 0) return -1;
  if (index < 0) return delta > 0 ? 0 : length - 1;
  return (((index + delta) % length) + length) % length;
}

/** The text once the typed `/query` is taken out (the command becomes a chip). */
export function removeSlash(text: string, range: { start: number; end: number }): { text: string; caret: number } {
  const next = text.slice(0, range.start) + text.slice(range.end).replace(/^ /, "");
  return { text: next, caret: range.start };
}

/* ───────────────────────── Keyboard ───────────────────────── */

export type SendMode = "enter" | "mod-enter";

/** Whether a key press sends: Enter (Shift+Enter is a new line), or ⌘/Ctrl+Enter. Never mid-IME. */
export function isSendKey(
  e: { key: string; shiftKey?: boolean; metaKey?: boolean; ctrlKey?: boolean; altKey?: boolean; isComposing?: boolean },
  mode: SendMode = "enter",
): boolean {
  if (e.key !== "Enter" || e.isComposing) return false;
  if (mode === "mod-enter") return Boolean(e.metaKey || e.ctrlKey);
  return !e.shiftKey && !e.altKey;
}

/* ───────────────────────── Formatting ───────────────────────── */

/** `m:ss` for a duration in milliseconds. */
export function formatClock(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}

/** `12 Ko`, `3,4 Mo`: file sizes in French units. */
export function formatBytes(bytes: number, locale = "fr-FR"): string {
  const units = locale.startsWith("fr") ? ["o", "Ko", "Mo", "Go"] : ["B", "KB", "MB", "GB"];
  let value = bytes;
  let u = 0;
  while (value >= 1024 && u < units.length - 1) {
    value /= 1024;
    u += 1;
  }
  const digits = u === 0 || value >= 10 ? 0 : 1;
  return `${value.toLocaleString(locale, { maximumFractionDigits: digits })} ${units[u]}`;
}

export const toDate = (value: number | string | Date) => (value instanceof Date ? value : new Date(value));

/** `14:05` today; `hier, 14:05`; `3 déc., 14:05` before. */
export function formatMessageTime(value: number | string | Date, now: Date = new Date(), locale = "fr-FR"): string {
  const d = toDate(value);
  const time = d.toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" });
  const day = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diff = Math.round((day(now) - day(d)) / 86_400_000);
  if (diff === 0) return time;
  if (diff === 1) return `${locale.startsWith("fr") ? "hier" : "yesterday"}, ${time}`;
  return `${d.toLocaleDateString(locale, { day: "numeric", month: "short" })}, ${time}`;
}

/** `à l'instant`, `5 min`, `2 h`, `hier`, `3 déc.`: the age shown in a conversation list. */
export function formatAge(value: number | string | Date, now: Date = new Date(), locale = "fr-FR"): string {
  const d = toDate(value);
  const minutes = Math.floor((now.getTime() - d.getTime()) / 60_000);
  const fr = locale.startsWith("fr");
  if (minutes < 1) return fr ? "à l'instant" : "now";
  if (minutes < 60) return `${minutes} min`;
  if (minutes < 60 * 24 && now.getDate() === d.getDate()) return `${Math.floor(minutes / 60)} h`;
  if (minutes < 60 * 48) return fr ? "hier" : "yesterday";
  return d.toLocaleDateString(locale, { day: "numeric", month: "short" });
}

/**
 * The URL when it is an absolute http(s) address, normalised; null otherwise. Rejects
 * `javascript:`, `data:`, `vbscript:` and any other scheme whatever the case, padding,
 * control characters or entity encoding, and protocol-relative `//host` addresses.
 * Apply it to every address that comes from a model before it becomes a link.
 */
export function safeUrl(url: unknown): string | null {
  if (typeof url !== "string") return null;
  const raw = url.trim();
  // Control characters and inner whitespace can hide a scheme from naive checks: refuse them outright.
  if (!raw || /[\u0000-\u001f\u007f\s]/.test(raw)) return null;
  if (!/^https?:\/\/[^/]/i.test(raw)) return null;
  try {
    const parsed = new URL(raw);
    return parsed.protocol === "http:" || parsed.protocol === "https:" ? parsed.href : null;
  } catch {
    return null;
  }
}

/** The host of a URL without `www.`, or the URL itself when unreadable. */
export function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

/** A short id, unique enough for keys and message ids. */
export function uid(prefix = "m"): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}${Date.now().toString(36).slice(-4)}`;
}
