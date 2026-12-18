"use client";

import * as React from "react";
import { Bold, Heading2, Italic, Link2, List, TextQuote } from "lucide-react";
import { cn } from "@/lib/utils";
import { FOCUS } from "@/components/dahomey/refined/refined-ui";

/* ------------------------------------------------------------------ the small Markdown */

export type Inline = { t: "text"; v: string } | { t: "strong"; c: Inline[] } | { t: "em"; c: Inline[] } | { t: "code"; v: string } | { t: "link"; href: string; c: Inline[] };
export type Block =
  | { t: "h"; level: 1 | 2 | 3; c: Inline[] }
  | { t: "p"; c: Inline[] }
  | { t: "quote"; c: Inline[] }
  | { t: "ul" | "ol"; items: Inline[][] }
  | { t: "code"; v: string }
  | { t: "hr" };

const SAFE_HREF = /^(https?:\/\/|mailto:|\/|#)/i;

/** Inline marks: **strong**, *em* or _em_, `code` and [links](https://…); unsafe links stay text. */
export function parseInline(src: string): Inline[] {
  const out: Inline[] = [];
  const re = /(\*\*([^*]+)\*\*)|(`([^`]+)`)|(\[([^\]]+)\]\(([^)\s]+)\))|(\*([^*]+)\*)|(_([^_]+)_)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(src))) {
    if (m.index > last) out.push({ t: "text", v: src.slice(last, m.index) });
    if (m[2] !== undefined) out.push({ t: "strong", c: parseInline(m[2]) });
    else if (m[4] !== undefined) out.push({ t: "code", v: m[4] });
    else if (m[6] !== undefined) out.push(SAFE_HREF.test(m[7]) ? { t: "link", href: m[7], c: parseInline(m[6]) } : { t: "text", v: m[0] });
    else out.push({ t: "em", c: parseInline(m[9] ?? m[11]) });
    last = re.lastIndex;
  }
  if (last < src.length) out.push({ t: "text", v: src.slice(last) });
  return out;
}

/** Blocks: # titles, > quotes, - and 1. lists, ``` code, --- rules and paragraphs. */
export function parseMarkdown(src: string): Block[] {
  const lines = src.replace(/\r\n?/g, "\n").split("\n");
  const blocks: Block[] = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) {
      i++;
      continue;
    }
    if (line.startsWith("```")) {
      const body: string[] = [];
      i++;
      while (i < lines.length && !lines[i].startsWith("```")) body.push(lines[i++]);
      i++;
      blocks.push({ t: "code", v: body.join("\n") });
      continue;
    }
    const h = /^(#{1,3})\s+(.*)$/.exec(line);
    if (h) {
      blocks.push({ t: "h", level: h[1].length as 1 | 2 | 3, c: parseInline(h[2]) });
      i++;
      continue;
    }
    if (/^(-{3,}|\*{3,})\s*$/.test(line)) {
      blocks.push({ t: "hr" });
      i++;
      continue;
    }
    if (/^>\s?/.test(line)) {
      const body: string[] = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) body.push(lines[i++].replace(/^>\s?/, ""));
      blocks.push({ t: "quote", c: parseInline(body.join(" ")) });
      continue;
    }
    const list = /^\s*([-*]|\d+[.)])\s+/;
    if (list.test(line)) {
      const ordered = /^\s*\d/.test(line);
      const items: Inline[][] = [];
      while (i < lines.length && list.test(lines[i]) && /^\s*\d/.test(lines[i]) === ordered) items.push(parseInline(lines[i++].replace(list, "")));
      blocks.push({ t: ordered ? "ol" : "ul", items });
      continue;
    }
    const body: string[] = [];
    while (i < lines.length && lines[i].trim() && !/^(#{1,3}\s|>|```|\s*([-*]|\d+[.)])\s)/.test(lines[i])) body.push(lines[i++]);
    blocks.push({ t: "p", c: parseInline(body.join(" ")) });
  }
  return blocks;
}

/** Wraps the selection in marks (or inserts them around a placeholder); returns the new text and selection. */
export function wrapSelection(text: string, start: number, end: number, before: string, after = before, placeholder = "texte") {
  const picked = text.slice(start, end) || placeholder;
  const next = text.slice(0, start) + before + picked + after + text.slice(end);
  return { text: next, start: start + before.length, end: start + before.length + picked.length };
}

/** Puts a prefix at the start of every selected line (« - », « > », « ## »). */
export function prefixLines(text: string, start: number, end: number, prefix: string) {
  const from = text.lastIndexOf("\n", start - 1) + 1;
  const chunk = text.slice(from, end);
  const done = chunk
    .split("\n")
    .map((l) => (l.startsWith(prefix) ? l : prefix + l))
    .join("\n");
  return { text: text.slice(0, from) + done + text.slice(end), start: from, end: from + done.length };
}

export const wordCount = (s: string) => s.replace(/[#>*_`[\]()-]/g, " ").split(/\s+/).filter(Boolean).length;

function renderInline(nodes: Inline[]): React.ReactNode[] {
  return nodes.map((n, i) => {
    if (n.t === "text") return n.v;
    if (n.t === "code") return <code key={i} className="rounded bg-[var(--surface-2,var(--muted))] px-1 py-0.5 font-mono text-[0.88em]">{n.v}</code>;
    if (n.t === "strong") return <strong key={i} className="font-semibold text-foreground">{renderInline(n.c)}</strong>;
    if (n.t === "em") return <em key={i}>{renderInline(n.c)}</em>;
    return (
      <a key={i} href={n.href} className="text-foreground underline decoration-primary underline-offset-4" rel="noopener noreferrer">
        {renderInline(n.c)}
      </a>
    );
  });
}

/** The Markdown above as React elements: no HTML is ever injected. */
export function MarkdownView({ source, className }: { source: string; className?: string }) {
  const blocks = React.useMemo(() => parseMarkdown(source), [source]);
  return (
    <div className={cn("grid gap-4 text-[15px] leading-[1.7] text-muted-foreground", className)}>
      {blocks.map((b, i) => {
        if (b.t === "h") {
          const Tag = (["h2", "h3", "h4"] as const)[b.level - 1];
          return (
            <Tag key={i} className={cn("font-semibold tracking-[-0.02em] text-foreground", b.level === 1 ? "text-[26px] leading-tight" : b.level === 2 ? "mt-2 text-[19px]" : "text-[16px]")}>
              {renderInline(b.c)}
            </Tag>
          );
        }
        if (b.t === "p") return <p key={i}>{renderInline(b.c)}</p>;
        if (b.t === "quote")
          return (
            <blockquote key={i} className="border-l-2 border-[color-mix(in_srgb,var(--foreground)_20%,transparent)] pl-4 text-foreground italic">
              {renderInline(b.c)}
            </blockquote>
          );
        if (b.t === "hr") return <hr key={i} className="border-[color-mix(in_srgb,var(--foreground)_12%,transparent)]" />;
        if (b.t === "code")
          return (
            <pre key={i} className="overflow-x-auto rounded-lg bg-[var(--surface-2,var(--muted))] p-3 font-mono text-[12.5px] leading-relaxed text-foreground">
              {b.v}
            </pre>
          );
        const List = b.t;
        return (
          <List key={i} className={cn("grid gap-1.5 pl-5", b.t === "ul" ? "list-[square] marker:text-primary" : "list-decimal marker:font-mono marker:text-[12px]")}>
            {b.items.map((it, j) => (
              <li key={j} className="pl-1">
                {renderInline(it)}
              </li>
            ))}
          </List>
        );
      })}
    </div>
  );
}

/* ---------------------------------------------------------------------- the editor */

type View = "write" | "split" | "preview";
const TOOLS = [
  { id: "h", label: "Titre", key: "", icon: Heading2 },
  { id: "b", label: "Gras", key: "B", icon: Bold },
  { id: "i", label: "Italique", key: "I", icon: Italic },
  { id: "a", label: "Lien", key: "K", icon: Link2 },
  { id: "ul", label: "Liste", key: "", icon: List },
  { id: "q", label: "Citation", key: "", icon: TextQuote },
] as const;

/**
 * An article editor with two faces: write in Markdown on the left, read the result on the
 * right, both scrolling together; or only one of them. A small toolbar (title, bold, italic,
 * link, list, quote; Ctrl or ⌘ + B, I, K), the word count and the reading time. The preview is
 * built as elements: no HTML from the text ever reaches the page.
 */
export function SplitEditor({
  value,
  defaultValue = "",
  onValueChange,
  defaultView = "split",
  label = "Contenu de l'article",
  height = 420,
  viewLabels = { write: "Écrire", split: "Côte à côte", preview: "Aperçu" },
  className,
}: {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  defaultView?: View;
  label?: string;
  height?: number;
  viewLabels?: Record<View, string>;
  className?: string;
}) {
  const [inner, setInner] = React.useState(defaultValue);
  const text = value ?? inner;
  const [chosen, setView] = React.useState<View>(defaultView);
  const root = React.useRef<HTMLDivElement>(null);
  const [narrow, setNarrow] = React.useState(false);
  React.useEffect(() => {
    const el = root.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => setNarrow(el.clientWidth < 640));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  // Too narrow for two faces: the split view shows the writing side.
  const view: View = narrow && chosen === "split" ? "write" : chosen;
  const area = React.useRef<HTMLTextAreaElement>(null);
  const preview = React.useRef<HTMLDivElement>(null);
  const syncing = React.useRef(false);
  const ids = React.useId();

  const set = (next: string) => {
    if (value === undefined) setInner(next);
    onValueChange?.(next);
  };

  const apply = (tool: (typeof TOOLS)[number]["id"]) => {
    const el = area.current;
    if (!el) return;
    const { selectionStart: s, selectionEnd: e } = el;
    const r =
      tool === "b"
        ? wrapSelection(text, s, e, "**")
        : tool === "i"
          ? wrapSelection(text, s, e, "*")
          : tool === "a"
            ? wrapSelection(text, s, e, "[", "](https://)", "lien")
            : prefixLines(text, s, e, tool === "h" ? "## " : tool === "ul" ? "- " : "> ");
    set(r.text);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(r.start, r.end);
    });
  };

  const sync = (from: HTMLElement | null, to: HTMLElement | null) => {
    if (!from || !to || view !== "split") return;
    if (syncing.current) {
      syncing.current = false;
      return;
    }
    const room = from.scrollHeight - from.clientHeight;
    syncing.current = true;
    to.scrollTop = room > 0 ? (from.scrollTop / room) * (to.scrollHeight - to.clientHeight) : 0;
  };

  const words = wordCount(text);
  return (
    <div ref={root} className={cn("@container w-full overflow-hidden rounded-2xl bg-[var(--surface-1,var(--card))] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_8%,transparent)]", className)}>
      <div className="flex flex-wrap items-center gap-2 border-b border-[color-mix(in_srgb,var(--foreground)_8%,transparent)] px-2.5 py-2">
        <div role="toolbar" aria-label="Mise en forme" aria-controls={`${ids}-area`} className={cn("flex gap-0.5", view === "preview" && "invisible")}>
          {TOOLS.map((t) => (
            <button
              key={t.id}
              type="button"
              aria-label={t.key ? `${t.label} (Ctrl+${t.key})` : t.label}
              title={t.key ? `${t.label} · Ctrl+${t.key}` : t.label}
              onClick={() => apply(t.id)}
              className={cn("grid size-8 place-items-center rounded-md text-muted-foreground hover:bg-[var(--surface-2,var(--muted))] hover:text-foreground [&_svg]:size-4", FOCUS)}
            >
              <t.icon aria-hidden="true" />
            </button>
          ))}
        </div>
        <div role="group" aria-label="Affichage" className="ml-auto flex rounded-lg bg-[var(--surface-2,var(--muted))] p-0.5">
          {(["write", "split", "preview"] as const).map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={view === v}
              onClick={() => setView(v)}
              className={cn("h-7 rounded-md px-2.5 text-[12.5px] text-muted-foreground hover:text-foreground aria-pressed:bg-[var(--surface-1,var(--card))] aria-pressed:text-foreground aria-pressed:shadow-sm", v === "split" && narrow && "hidden", FOCUS)}
            >
              {viewLabels[v]}
            </button>
          ))}
        </div>
      </div>

      <div className={cn("grid", view === "split" && "grid-cols-2")} style={{ height }}>
        <textarea
          ref={area}
          id={`${ids}-area`}
          aria-label={label}
          value={text}
          spellCheck
          onChange={(e) => set(e.target.value)}
          onScroll={() => sync(area.current, preview.current)}
          onKeyDown={(e) => {
            if (!(e.metaKey || e.ctrlKey)) return;
            const k = e.key.toLowerCase();
            const t = k === "b" ? "b" : k === "i" ? "i" : k === "k" ? "a" : null;
            if (t) {
              e.preventDefault();
              apply(t);
            }
          }}
          className={cn(
            "h-full w-full resize-none bg-transparent p-5 font-mono text-[13px] leading-[1.75] text-foreground outline-none focus-visible:shadow-[inset_0_0_0_1.5px_var(--ring)]",
            view === "preview" && "hidden",
            view === "split" && "border-r border-[color-mix(in_srgb,var(--foreground)_8%,transparent)]",
          )}
        />
        <div
          ref={preview}
          tabIndex={0}
          role="region"
          aria-label={viewLabels.preview}
          onScroll={() => sync(preview.current, area.current)}
          className={cn("h-full overflow-y-auto p-5 outline-none focus-visible:shadow-[inset_0_0_0_1.5px_var(--ring)] @min-[40rem]:px-8", view === "write" && "hidden")}
        >
          <MarkdownView source={text} className="mx-auto max-w-[40rem]" />
        </div>
      </div>

      <div className="flex items-center gap-3 border-t border-[color-mix(in_srgb,var(--foreground)_8%,transparent)] px-4 py-2 font-mono text-[11px] text-muted-foreground">
        <span>
          {words} mot{words > 1 ? "s" : ""}
        </span>
        <span aria-hidden="true" className="size-1 rotate-45 bg-[var(--faint,var(--muted-foreground))]" />
        <span>{Math.max(1, Math.round(words / 220))} min de lecture</span>
        <span className="ml-auto hidden @min-[30rem]:inline">Markdown</span>
      </div>
    </div>
  );
}
