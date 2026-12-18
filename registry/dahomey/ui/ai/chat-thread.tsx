"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import * as React from "react";
import { cn } from "@/lib/utils";
import { formatBytes, formatMessageTime, hostOf, safeUrl, toDate, type Attachment, type ChatMessage, type Citation, type ToolCall } from "@/components/dahomey/ai/ai-core";
import { useNow } from "@/components/dahomey/ai/ai-hooks";
import { AI_CSS, AiIcon, AiRosette, AiSpinner, ICON_BUTTON, type AiIconName } from "@/components/dahomey/ai/ai-icons";
import { markdownToText } from "@/components/dahomey/ai/markdown";
import { Favicon, Markdown, useCopy } from "@/components/dahomey/ai/markdown-view";
import { ThinkingIndicator } from "@/components/dahomey/motion/thinking-indicator";

export type Party = { name: string; avatar?: React.ReactNode };

export type ChatThreadProps = {
  messages: ChatMessage[];
  /** Who answers: name and avatar (a `Bot3D`, an `Orb`, an image). Default « Assistant » with a small mark. */
  assistant?: Party;
  /** Who asks. Default « Toi ». */
  user?: Party;
  /** Words the thinking indicator takes turns with when a message brings none. */
  thinkingWords?: string[];
  /** Feedback on an answer; called again with null to take it back. */
  onFeedback?: (id: string, value: "up" | "down" | null) => void;
  /** « Régénérer » on an answer, or « Réessayer » after an error. */
  onRetry?: (id: string) => void;
  /** Shown while there is no message. */
  empty?: React.ReactNode;
  /** Locale of times and dates. Default fr-FR. */
  locale?: string;
  /** Under the messages, pinned to the bottom of the thread: your composer. */
  footer?: React.ReactNode;
  /** Accessible name of the thread region; unique when several threads share a page. Default « Conversation ». */
  label?: string;
  className?: string;
};

/** The default assistant mark: a small sphere with almond eyes, in the theme colour. */
export function AssistantMark({ size = 24, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className={cn("shrink-0", className)}>
      <circle cx="12" cy="12" r="11" fill="var(--primary)" />
      <path d="M8.2 10.4c.9-.7 2-.7 2.6.1-.3 1.2-1.5 1.9-2.6 1.4-.4-.4-.4-1 0-1.5ZM15.8 10.4c-.9-.7-2-.7-2.6.1.3 1.2 1.5 1.9 2.6 1.4.4-.4.4-1 0-1.5Z" fill="var(--primary-foreground)" />
    </svg>
  );
}

const DEFAULT_THINKING = ["Réflexion", "Recherche", "Rédaction"];

function dayLabel(d: Date, now: Date, locale: string) {
  const day = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diff = Math.round((day(now) - day(d)) / 86_400_000);
  const fr = locale.startsWith("fr");
  if (diff === 0) return fr ? "Aujourd'hui" : "Today";
  if (diff === 1) return fr ? "Hier" : "Yesterday";
  return d.toLocaleDateString(locale, { weekday: "long", day: "numeric", month: "long" });
}

function Time({ value, locale }: { value: ChatMessage["createdAt"]; locale: string }) {
  const d = toDate(value);
  const now = useNow();
  return (
    <time dateTime={d.toISOString()} title={now ? d.toLocaleString(locale, { dateStyle: "full", timeStyle: "short" }) : undefined} className="font-mono text-[11px] text-muted-foreground tabular-nums">
      {now ? formatMessageTime(d, now, locale) : " "}
    </time>
  );
}

function ActionButton({ icon, label, pressed, small, onClick, children }: { icon: AiIconName; label: string; pressed?: boolean; small?: boolean; onClick: () => void; children?: React.ReactNode }) {
  return (
    <button type="button" aria-label={label} aria-pressed={pressed} title={label} onClick={onClick} className={cn(ICON_BUTTON, small ? "size-6" : "size-7", "aria-pressed:text-foreground")}>
      {children ?? <AiIcon name={icon} className="size-[15px]" />}
    </button>
  );
}

function AttachmentChips({ items, align = "end" }: { items: Attachment[]; align?: "start" | "end" }) {
  return (
    <ul aria-label="Pièces jointes" className={cn("flex flex-wrap gap-1.5", align === "end" && "justify-end")}>
      {items.map((a) => (
        <li key={a.id} className="flex max-w-[240px] items-center gap-2 rounded-lg bg-[var(--surface-1,var(--card))] py-1.5 pr-2.5 pl-1.5">
          <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-md bg-[var(--surface-3,var(--accent))] text-muted-foreground">
            <AiIcon name={a.type.startsWith("image/") ? "image" : "file"} className="size-3.5" />
          </span>
          <span className="grid min-w-0">
            <span className="truncate text-[12.5px] leading-tight font-medium">{a.name}</span>
            <span className="font-mono text-[10.5px] leading-tight text-muted-foreground">{formatBytes(a.size)}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

function duration(t: ToolCall) {
  if (!t.startedAt || !t.endedAt) return null;
  const s = (t.endedAt - t.startedAt) / 1000;
  return `${s.toLocaleString("fr-FR", { maximumFractionDigits: 1 })} s`;
}

/** One tool call: what it does, its state, how long it took; open it to read its input and result. */
export function ToolCallCard({ tool }: { tool: ToolCall }) {
  const [open, setOpen] = React.useState(false);
  const id = React.useId();
  const reduced = useReducedMotion() ?? false;
  const took = duration(tool);
  return (
    <div data-slot="tool-call" data-status={tool.status} className="rounded-lg bg-[var(--surface-1,var(--card))]">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
        className="flex h-10 w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 text-left text-[13px] outline-none hover:bg-[color-mix(in_oklab,var(--foreground)_4%,transparent)] focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span className="inline-flex size-4 items-center justify-center">
          {tool.status === "running" ? <AiSpinner className="size-4 text-primary" /> : tool.status === "done" ? <AiRosette size={16} /> : <AiIcon name="x" className="text-destructive" strokeWidth={2.2} />}
        </span>
        <span className={cn("min-w-0 truncate font-medium", tool.status === "running" && "text-foreground")}>{tool.title ?? tool.name}</span>
        <span className="hidden min-w-0 truncate font-mono text-[11px] text-muted-foreground sm:inline">{tool.name}</span>
        <span className="ml-auto shrink-0 font-mono text-[11px] text-muted-foreground tabular-nums">{tool.status === "running" ? "en cours" : tool.status === "error" ? "échec" : took}</span>
        <AiIcon name="chevronDown" className={cn("size-3.5 text-muted-foreground transition-transform duration-200 motion-reduce:transition-none", open && "rotate-180")} />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={id}
            initial={reduced ? false : { height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.2, 0.8, 0.2, 1] }}
            className="overflow-hidden"
          >
            <div className="grid gap-2 px-3 pt-1 pb-3">
              {tool.args && Object.keys(tool.args).length > 0 && (
                <div className="grid gap-1">
                  <span className="font-mono text-[10.5px] tracking-[0.06em] text-muted-foreground uppercase">Entrée</span>
                  <pre tabIndex={0} className="overflow-x-auto rounded-md bg-[var(--surface-2,var(--muted))] p-2.5 font-mono text-[11.5px] leading-relaxed outline-none focus-visible:ring-2 focus-visible:ring-ring">
                    {JSON.stringify(tool.args, null, 2)}
                  </pre>
                </div>
              )}
              <div className="grid gap-1">
                <span className="font-mono text-[10.5px] tracking-[0.06em] text-muted-foreground uppercase">Résultat</span>
                <p className="text-[12.5px] leading-relaxed text-muted-foreground">{tool.status === "running" ? "En attente…" : (tool.result ?? "Terminé.")}</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/** The sources of an answer, numbered as in the text. */
const SOURCE_ROW =
  "flex h-8 max-w-[260px] items-center gap-2 rounded-md bg-[var(--surface-1,var(--card))] pr-2.5 pl-1.5 text-[12px]";

/** One source: a link when its address is http(s), a plain row otherwise (checked again here, whatever the origin). */
function SourceLink({ citation: c }: { citation: Citation }) {
  const href = safeUrl(c.url);
  const body = (
    <>
      <span className="inline-flex size-5 items-center justify-center rounded-[5px] bg-[var(--surface-3,var(--accent))] font-mono text-[10.5px] font-medium">{c.index}</span>
      {href && <Favicon url={href} />}
      <span className="min-w-0 truncate">{c.source ?? (href ? hostOf(href) : c.title)}</span>
    </>
  );
  if (!href)
    return (
      <span title={c.title} className={SOURCE_ROW}>
        {body}
      </span>
    );
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" title={c.title} className={cn(SOURCE_ROW, "outline-none transition-colors hover:bg-[var(--surface-2,var(--muted))] focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none")}>
      {body}
    </a>
  );
}

export function SourceList({ citations }: { citations: Citation[] }) {
  return (
    <div className="mt-3 grid gap-1.5">
      <span className="font-mono text-[10.5px] tracking-[0.06em] text-muted-foreground uppercase">Sources</span>
      <ol className="flex flex-wrap gap-1.5">
        {citations.map((c) => (
          <li key={c.index}>
            <SourceLink citation={c} />
          </li>
        ))}
      </ol>
    </div>
  );
}

function UserMessage({ m, user, locale }: { m: ChatMessage; user: Party; locale: string }) {
  const [copied, copy] = useCopy();
  return (
    <div className="group/msg ml-auto grid max-w-[min(85%,560px)] justify-items-end gap-1.5">
      <span className="sr-only">{user.name} :</span>
      {m.attachments && m.attachments.length > 0 && <AttachmentChips items={m.attachments} />}
      {(m.content || m.command) && (
        <div className="rounded-[14px] rounded-br-[5px] bg-[var(--surface-2,var(--muted))] px-3.5 py-2.5 text-[14.5px] leading-[1.6] whitespace-pre-wrap [overflow-wrap:anywhere]">
          {m.command && <span className="mr-1.5 inline-flex h-[22px] items-center rounded-[5px] bg-[color-mix(in_oklab,var(--primary)_20%,transparent)] px-1.5 align-[0.05em] font-mono text-[12px] text-[color-mix(in_oklab,var(--primary)_55%,var(--foreground))]">/{m.command}</span>}
          {m.content}
        </div>
      )}
      <div className="-mb-6 flex h-6 items-center gap-1 opacity-0 transition-opacity duration-150 group-focus-within/msg:opacity-100 group-hover/msg:opacity-100 motion-reduce:transition-none">
        <Time value={m.createdAt} locale={locale} />
        <ActionButton icon="copy" label={copied ? "Copié" : "Copier le message"} small onClick={() => copy(m.content)}>
          {copied ? <AiRosette size={14} /> : undefined}
        </ActionButton>
      </div>
    </div>
  );
}

function AssistantMessage({ m, assistant, last, locale, thinkingWords, onFeedback, onRetry }: { m: ChatMessage; assistant: Party; last: boolean; locale: string; thinkingWords: string[] } & Pick<ChatThreadProps, "onFeedback" | "onRetry">) {
  const [copied, copy] = useCopy();
  const streaming = m.status === "streaming";
  const thinking = m.status === "thinking" || (streaming && !m.content);
  const settled = !streaming && !thinking;
  return (
    <div className="group/msg grid min-w-0 gap-2">
      <div className="flex items-center gap-2">
        <span className="inline-flex size-6 items-center justify-center overflow-hidden rounded-full">{assistant.avatar ?? <AssistantMark />}</span>
        <span className="text-[13px] font-semibold">{assistant.name}</span>
        {m.model && <span className="font-mono text-[11px] text-muted-foreground">{m.model}</span>}
        <span className="ml-auto">
          <Time value={m.createdAt} locale={locale} />
        </span>
      </div>
      <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-2 pl-8">
        {m.tools && m.tools.length > 0 && (
          <div className="grid gap-1" aria-label="Outils utilisés" role="group">
            {m.tools.map((t) => (
              <ToolCallCard key={t.id} tool={t} />
            ))}
          </div>
        )}
        {thinking && <ThinkingIndicator words={m.thinking?.length ? m.thinking : thinkingWords} className="h-7 text-[13.5px]" />}
        {m.content && <Markdown text={m.content} streaming={streaming} citations={m.citations} />}
        {m.citations && m.citations.length > 0 && settled && <SourceList citations={m.citations} />}
        {m.status === "error" && (
          <div role="alert" className="flex flex-wrap items-center gap-2 rounded-lg bg-[color-mix(in_oklab,var(--destructive)_10%,transparent)] px-3 py-2 text-[13px]">
            <AiIcon name="info" className="text-destructive" />
            <span className="min-w-0 flex-1">{m.error ?? "La réponse n'a pas abouti."}</span>
            {onRetry && (
              <button type="button" onClick={() => onRetry(m.id)} className={cn(ICON_BUTTON, "h-7 w-auto gap-1.5 px-2 text-[12.5px] text-foreground")}>
                <AiIcon name="retry" className="size-3.5" />
                Réessayer
              </button>
            )}
          </div>
        )}
        {m.status === "stopped" && <p className="font-mono text-[11px] text-muted-foreground">Réponse interrompue</p>}
        {settled && m.status !== "error" && m.content && (
          <div
            className={cn(
              "-ml-1.5 flex items-center gap-0.5 transition-opacity duration-150 motion-reduce:transition-none",
              last ? "opacity-100" : "opacity-0 group-focus-within/msg:opacity-100 group-hover/msg:opacity-100",
            )}
          >
            <ActionButton icon="copy" label={copied ? "Copié" : "Copier la réponse"} onClick={() => copy(markdownToText(m.content))}>
              {copied ? <AiRosette size={14} /> : undefined}
            </ActionButton>
            {onFeedback && (
              <>
                <ActionButton icon="thumbUp" label="Bonne réponse" pressed={m.feedback === "up"} onClick={() => onFeedback(m.id, m.feedback === "up" ? null : "up")} />
                <ActionButton icon="thumbDown" label="Mauvaise réponse" pressed={m.feedback === "down"} onClick={() => onFeedback(m.id, m.feedback === "down" ? null : "down")} />
              </>
            )}
            {onRetry && <ActionButton icon="retry" label="Régénérer" onClick={() => onRetry(m.id)} />}
            {m.feedback && <span className="ml-1.5 text-[12px] text-muted-foreground">Merci pour ton retour</span>}
          </div>
        )}
      </div>
    </div>
  );
}

const NEAR_BOTTOM = 96;

/**
 * A conversation with an assistant: your messages in tinted bubbles on the right, its
 * answers as open text on the left (Markdown with highlighted code to copy, cited sources,
 * tool calls you can open), the thinking indicator while it works, streamed words as they
 * arrive, feedback and regeneration, times and day separators. It follows the newest words
 * while you are at the bottom, and offers a way back when you scrolled up. A finished answer
 * is read once to screen readers.
 */
export function ChatThread({ messages, assistant = { name: "Assistant" }, user = { name: "Toi" }, thinkingWords = DEFAULT_THINKING, onFeedback, onRetry, empty, locale = "fr-FR", footer, label = "Conversation", className }: ChatThreadProps) {
  const scroller = React.useRef<HTMLDivElement>(null);
  const atBottom = React.useRef(true);
  const [away, setAway] = React.useState(false);
  const [unseen, setUnseen] = React.useState(false);
  const reduced = useReducedMotion() ?? false;
  const lastAssistant = [...messages].reverse().find((m) => m.role === "assistant");
  const tail = messages[messages.length - 1];
  const signature = `${messages.length}:${tail?.content.length ?? 0}:${tail?.status}:${tail?.tools?.length ?? 0}:${tail?.thinking?.length ?? 0}`;

  // Follow the newest words while the reader is at the bottom; otherwise, say there is more.
  React.useLayoutEffect(() => {
    const el = scroller.current;
    if (!el) return;
    if (atBottom.current) el.scrollTop = el.scrollHeight;
    else setUnseen(true);
  }, [signature]);

  // A message the reader sends brings the thread back down.
  const count = messages.length;
  const lastRole = tail?.role;
  React.useEffect(() => {
    if (lastRole !== "user") return;
    atBottom.current = true;
    const el = scroller.current;
    el?.scrollTo({ top: el.scrollHeight, behavior: reduced ? "auto" : "smooth" });
  }, [count, lastRole, reduced]);

  // A finished answer is said once, in full, to screen readers (its words were hidden while streaming).
  const finished = lastAssistant?.status === "done" && lastAssistant.content ? lastAssistant : null;
  const said = React.useMemo(() => (finished ? `${assistant.name} : ${markdownToText(finished.content)}` : ""), [finished, assistant.name]);

  const onScroll = () => {
    const el = scroller.current;
    if (!el) return;
    const near = el.scrollHeight - el.scrollTop - el.clientHeight < NEAR_BOTTOM;
    atBottom.current = near;
    setAway(!near);
    if (near) setUnseen(false);
  };

  const now = useNow();
  const days = messages.map((m) => toDate(m.createdAt).toDateString());
  return (
    <section aria-label={label} data-slot="chat-thread" className={cn("relative flex min-h-0 flex-col", className)}>
      <style>{AI_CSS}</style>
      <span className="sr-only" aria-live="polite">
        {said}
      </span>
      <div className="relative min-h-0 flex-1">
      <div ref={scroller} onScroll={onScroll} className="h-full overflow-y-auto overscroll-contain [scrollbar-gutter:stable]">
        {messages.length === 0 ? (
          <div className="grid h-full place-items-center p-6">{empty}</div>
        ) : (
          <ol className="mx-auto grid w-full max-w-[720px] grid-cols-[minmax(0,1fr)] gap-6 px-4 py-6">
            {messages.map((m, i) => {
              const separator = now && (i === 0 || days[i] !== days[i - 1]) ? dayLabel(toDate(m.createdAt), now, locale) : null;
              return (
                <React.Fragment key={m.id}>
                  {separator && (
                    <li aria-hidden="true" className="flex items-center gap-3 font-mono text-[10.5px] tracking-[0.08em] text-muted-foreground uppercase">
                      <span className="h-px flex-1 bg-[color-mix(in_oklab,var(--foreground)_8%,transparent)]" />
                      {separator}
                      <span className="h-px flex-1 bg-[color-mix(in_oklab,var(--foreground)_8%,transparent)]" />
                    </li>
                  )}
                  <motion.li
                    className="min-w-0"
                    data-role={m.role}
                    data-status={m.status}
                    initial={reduced ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.32, ease: [0.2, 0.8, 0.2, 1] }}
                  >
                    {m.role === "user" ? (
                      <UserMessage m={m} user={user} locale={locale} />
                    ) : (
                      <AssistantMessage m={m} assistant={assistant} last={m === lastAssistant} locale={locale} thinkingWords={thinkingWords} onFeedback={onFeedback} onRetry={onRetry} />
                    )}
                  </motion.li>
                </React.Fragment>
              );
            })}
          </ol>
        )}
      </div>
      <AnimatePresence>
        {away && (
          <motion.button
            type="button"
            onClick={() => {
              const el = scroller.current;
              el?.scrollTo({ top: el.scrollHeight, behavior: reduced ? "auto" : "smooth" });
            }}
            initial={reduced ? false : { opacity: 0, y: 6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.96, transition: { duration: 0.12 } }}
            className="absolute bottom-3 left-1/2 z-10 inline-flex h-8 -translate-x-1/2 cursor-pointer items-center gap-1.5 rounded-full bg-[var(--surface-3,var(--accent))] px-3 text-[12.5px] font-medium shadow-[0_4px_16px_rgb(0_0_0/0.22)] outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <AiIcon name="arrowDown" className="size-3.5" />
            {unseen ? "Nouveaux messages" : "Revenir en bas"}
          </motion.button>
        )}
      </AnimatePresence>
      </div>
      {footer && <div className="shrink-0">{footer}</div>}
    </section>
  );
}
