"use client";

import { PreviewCard } from "@base-ui/react/preview-card";
import * as React from "react";
import { cn } from "@/lib/utils";
import { hostOf, safeUrl, type Citation } from "@/components/dahomey/ai/ai-core";
import { AiIcon, AiRosette, ICON_BUTTON } from "@/components/dahomey/ai/ai-icons";
import { parseMarkdown, type Block, type Inline } from "@/components/dahomey/ai/markdown";
import { StreamingText } from "@/components/dahomey/motion/streaming-text";

/* ───────────── Code ───────────── */

const KEYWORDS =
  /^(?:const|let|var|function|return|if|else|for|while|import|from|export|default|async|await|new|class|extends|type|interface|true|false|null|undefined|def|lambda|None|True|False|in|of|as|try|catch|throw|yield|echo|then|fi|do|done)$/;

type Token = { kind: "plain" | "kw" | "str" | "num" | "com" | "fn"; text: string };

/** A light tokenizer for code in answers (JS/TS, Python, shell, JSON): enough to read, never a parser. */
export function highlight(code: string, lang: string): Token[] {
  const hash = /^(py|python|sh|bash|shell|zsh|yaml|yml|toml|r)$/.test(lang);
  const re = hash
    ? /(#[^\n]*)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|(\b\d[\d_.]*\b)|([A-Za-z_$][\w$]*)(?=\s*\()|([A-Za-z_$][\w$]*)/g
    : /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`)|(\b\d[\d_.]*\b)|([A-Za-z_$][\w$]*)(?=\s*\()|([A-Za-z_$][\w$]*)/g;
  const out: Token[] = [];
  let last = 0;
  for (const m of code.matchAll(re)) {
    if (m.index > last) out.push({ kind: "plain", text: code.slice(last, m.index) });
    const [all, com, str, num, fn, word] = m;
    out.push({ kind: com ? "com" : str ? "str" : num ? "num" : fn ? (KEYWORDS.test(fn) ? "kw" : "fn") : word && KEYWORDS.test(word) ? "kw" : "plain", text: all });
    last = m.index + all.length;
  }
  if (last < code.length) out.push({ kind: "plain", text: code.slice(last) });
  return out;
}

// Tints mixed with the text colour keep AA contrast on every theme and in both modes.
const TOKEN_CLASS: Record<Token["kind"], string> = {
  plain: "",
  kw: "text-[color-mix(in_oklab,var(--primary)_62%,var(--foreground))]",
  str: "text-[color-mix(in_oklab,var(--brand-3)_60%,var(--foreground))]",
  num: "text-[color-mix(in_oklab,var(--brand-2)_60%,var(--foreground))]",
  fn: "text-[color-mix(in_oklab,var(--brand-2)_45%,var(--foreground))]",
  com: "text-muted-foreground italic",
};

/** Copies `text`; says it for 1.6 s with the rosette. */
export function useCopy(): [boolean, (text: string) => void] {
  const [done, setDone] = React.useState(false);
  const timer = React.useRef(0);
  React.useEffect(() => () => window.clearTimeout(timer.current), []);
  return [
    done,
    (text) => {
      void navigator.clipboard?.writeText(text).then(
        () => {
          setDone(true);
          window.clearTimeout(timer.current);
          timer.current = window.setTimeout(() => setDone(false), 1600);
        },
        () => undefined,
      );
    },
  ];
}

export function CodeBlock({ code, lang, closed = true }: { code: string; lang?: string; closed?: boolean }) {
  const [copied, copy] = useCopy();
  const tokens = React.useMemo(() => highlight(code, lang ?? ""), [code, lang]);
  return (
    <div data-slot="code-block" className="my-3 overflow-hidden rounded-lg bg-[var(--surface-1,var(--card))] first:mt-0 last:mb-0">
      <div className="flex h-9 items-center gap-2 bg-[color-mix(in_oklab,var(--foreground)_4%,transparent)] pr-1 pl-3">
        <span className="font-mono text-[11px] tracking-[0.06em] text-muted-foreground uppercase">{lang || "texte"}</span>
        <button
          type="button"
          disabled={!closed}
          onClick={() => copy(code)}
          className={cn(ICON_BUTTON, "ml-auto h-7 w-auto gap-1.5 px-2 text-[12px]", copied && "text-foreground")}
        >
          {copied ? <AiRosette size={14} /> : <AiIcon name="copy" className="size-3.5" />}
          <span aria-live="polite">{copied ? "Copié" : "Copier"}</span>
        </button>
      </div>
      <pre tabIndex={0} aria-label={`Code ${lang || ""}`.trim()} className="overflow-x-auto p-3.5 font-mono text-[12.5px] leading-[1.65] outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset">
        <code>
          {tokens.map((t, i) =>
            t.kind === "plain" ? (
              <React.Fragment key={i}>{t.text}</React.Fragment>
            ) : (
              <span key={i} className={TOKEN_CLASS[t.kind]}>
                {t.text}
              </span>
            ),
          )}
        </code>
      </pre>
    </div>
  );
}

/* ───────────── Citations ───────────── */

export function CitationChip({ citation, index }: { citation?: Citation; index: number }) {
  const chip = "mx-0.5 inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-[5px] bg-[var(--surface-3,var(--accent))] px-1 align-[0.12em] font-mono text-[10.5px] leading-none font-medium text-foreground no-underline transition-colors hover:bg-primary hover:text-primary-foreground focus-visible:outline-2 focus-visible:outline-ring motion-reduce:transition-none";
  // Checked again here: a citation may come from anywhere, not only from the stream parser.
  const href = citation ? safeUrl(citation.url) : null;
  if (!citation || !href)
    return (
      <span className={chip} title={citation?.title}>
        {index}
      </span>
    );
  return (
    <PreviewCard.Root>
      <PreviewCard.Trigger href={href} target="_blank" rel="noopener noreferrer" aria-label={`Source ${index} : ${citation.title}`} className={chip}>
        {index}
      </PreviewCard.Trigger>
      <PreviewCard.Portal>
        <PreviewCard.Positioner sideOffset={8} className="z-50">
          <PreviewCard.Popup className="w-72 origin-(--transform-origin) rounded-lg bg-popover p-3 text-popover-foreground shadow-[0_8px_30px_rgb(0_0_0/0.25)] ring-1 ring-border transition-[opacity,scale] duration-150 data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0 motion-reduce:transition-none">
            <span className="flex items-center gap-2 font-mono text-[11px] text-muted-foreground">
              <Favicon url={href} />
              {citation.source ?? hostOf(href)}
            </span>
            <span className="mt-1.5 block text-[13px] leading-snug font-medium">{citation.title}</span>
            {citation.snippet && <span className="mt-1 line-clamp-3 block text-[12px] leading-relaxed text-muted-foreground">{citation.snippet}</span>}
          </PreviewCard.Popup>
        </PreviewCard.Positioner>
      </PreviewCard.Portal>
    </PreviewCard.Root>
  );
}

/** The site's initial on a tinted square: no third-party favicon request. */
export function Favicon({ url, className }: { url: string; className?: string }) {
  const host = hostOf(url);
  return (
    <span aria-hidden="true" className={cn("inline-flex size-4 shrink-0 items-center justify-center rounded-[4px] bg-[color-mix(in_oklab,var(--primary)_22%,var(--surface-2,var(--muted)))] text-[9px] font-semibold text-foreground uppercase", className)}>
      {host.replace(/^[^a-z0-9]+/i, "").charAt(0)}
    </span>
  );
}

/* ───────────── Markdown ───────────── */

type Ctx = { live: boolean; citations?: Citation[] };

function renderInline(nodes: Inline[], ctx: Ctx, key = ""): React.ReactNode[] {
  return nodes.map((n, i) => {
    const k = `${key}${i}`;
    switch (n.type) {
      case "text":
        if (!ctx.live) return <React.Fragment key={k}>{n.text}</React.Fragment>;
        {
          // StreamingText drops the whitespace after its last word: keep it outside, so the next segment does not stick.
          const [, lead, core, trail] = /^(\s*)([\s\S]*?)(\s*)$/.exec(n.text)!;
          return (
            <React.Fragment key={k}>
              {lead}
              {core && <StreamingText text={core} caret={false} pace={45} />}
              {trail}
            </React.Fragment>
          );
        }
      case "strong":
        return (
          <strong key={k} className="font-semibold text-foreground">
            {renderInline(n.children, ctx, `${k}.`)}
          </strong>
        );
      case "em":
        return <em key={k}>{renderInline(n.children, ctx, `${k}.`)}</em>;
      case "code":
        return (
          <code key={k} className="rounded-[4px] bg-[var(--surface-2,var(--muted))] px-[0.35em] py-[0.1em] font-mono text-[0.88em]">
            {n.text}
          </code>
        );
      case "link":
        return (
          <a key={k} href={n.href} target="_blank" rel="noopener noreferrer" className="font-medium text-foreground underline decoration-[color-mix(in_oklab,var(--primary)_60%,transparent)] decoration-1 underline-offset-[3px] hover:decoration-primary">
            {renderInline(n.children, ctx, `${k}.`)}
          </a>
        );
      case "cite":
        return <CitationChip key={k} index={n.index} citation={ctx.citations?.find((c) => c.index === n.index)} />;
    }
  });
}

function Caret() {
  return <span aria-hidden="true" className="dh-ai-pulse ml-1 inline-block size-[0.5em] rounded-full bg-primary align-baseline" />;
}

function renderBlock(b: Block, i: number, ctx: Ctx, tail: boolean): React.ReactNode {
  const caret = tail ? <Caret /> : null;
  switch (b.type) {
    case "paragraph":
      return (
        <p key={i} className="my-2.5 first:mt-0 last:mb-0">
          {renderInline(b.children, ctx)}
          {caret}
        </p>
      );
    case "heading": {
      // A titled paragraph, not a page heading: answers stay out of the host page's outline.
      return (
        <p key={i} data-heading={b.level} className={cn("mt-5 mb-2 font-semibold tracking-[-0.01em] text-foreground first:mt-0", b.level === 1 ? "text-[17px]" : b.level === 2 ? "text-[15.5px]" : "text-[14.5px]")}>
          {renderInline(b.children, ctx)}
          {caret}
        </p>
      );
    }
    case "code":
      return <CodeBlock key={i} code={b.text} lang={b.lang} closed={b.closed} />;
    case "list": {
      const L = b.ordered ? "ol" : "ul";
      return (
        <L key={i} start={b.ordered ? b.start : undefined} className="my-2.5 grid gap-1.5 first:mt-0 last:mb-0">
          {b.items.map((item, j) => (
            <li key={j} className="relative grid grid-cols-[1.4em_1fr] items-baseline">
              {b.ordered ? (
                <span aria-hidden="true" className="font-mono text-[0.8em] text-muted-foreground tabular-nums">
                  {b.start + j}.
                </span>
              ) : (
                <span aria-hidden="true" className="relative top-[-0.12em] size-[5px] rounded-[1.5px] bg-[color-mix(in_oklab,var(--primary)_70%,var(--foreground))]" />
              )}
              <span>
                {renderInline(item, ctx, `${j}-`)}
                {tail && j === b.items.length - 1 ? caret : null}
              </span>
            </li>
          ))}
        </L>
      );
    }
    case "quote":
      return (
        <blockquote key={i} className="my-3 rounded-md bg-[var(--surface-1,var(--card))] px-3.5 py-2.5 text-muted-foreground first:mt-0 last:mb-0">
          {renderInline(b.children, ctx)}
          {caret}
        </blockquote>
      );
    case "rule":
      return <hr key={i} className="my-4 h-px border-0 bg-[color-mix(in_oklab,var(--foreground)_10%,transparent)]" />;
  }
}

export type MarkdownProps = {
  /** The Markdown text. */
  text: string;
  /** The text is still arriving: open markers run to the end, new words fade in, a dot leads. */
  streaming?: boolean;
  /** Sources behind `[1]`, `[2]`: a chip opens a card with the title and the site. */
  citations?: Citation[];
  className?: string;
};

/**
 * A model answer in Markdown. While `streaming`, words arrive with `StreamingText` (the
 * family's stream motion) and the text is hidden from assistive technologies (say it once
 * complete, as `ChatThread` does); a moment after it ends, it settles into plain markup.
 */
export function Markdown({ text, streaming = false, citations, className }: MarkdownProps) {
  const [live, setLive] = React.useState(streaming);
  if (streaming && !live) setLive(true);
  React.useEffect(() => {
    if (streaming || !live) return;
    const t = window.setTimeout(() => setLive(false), 1400);
    return () => window.clearTimeout(t);
  }, [streaming, live]);
  const blocks = React.useMemo(() => parseMarkdown(text, { streaming }), [text, streaming]);
  const ctx: Ctx = { live, citations };
  return (
    <div data-slot="markdown" aria-hidden={streaming || undefined} className={cn("text-[14.5px] leading-[1.7] text-foreground/90 [overflow-wrap:anywhere]", className)}>
      {blocks.map((b, i) => renderBlock(b, i, ctx, streaming && i === blocks.length - 1 && b.type !== "code"))}
      {streaming && (blocks.length === 0 || blocks[blocks.length - 1].type === "code") && <Caret />}
    </div>
  );
}
