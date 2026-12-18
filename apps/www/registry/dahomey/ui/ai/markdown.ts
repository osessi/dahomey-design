/*
 * A small Markdown reader for model answers: paragraphs, headings, lists, quotes, rules,
 * fenced code, and inline strong, emphasis, code, links and citations `[1]`.
 *
 * Built for streaming: with `streaming: true`, an unclosed fence is an open code block, an
 * unclosed `**`, `*` or backtick runs to the end, and a half-typed marker at the very end
 * is held back. So a growing answer only ever grows on screen: nothing flips from raw
 * text to formatting. Raw HTML is never produced; links are http(s) or mailto only.
 */

import { safeUrl } from "@/components/dahomey/ai/ai-core";

export type Inline =
  | { type: "text"; text: string }
  | { type: "strong"; children: Inline[] }
  | { type: "em"; children: Inline[] }
  | { type: "code"; text: string }
  | { type: "link"; href: string; children: Inline[] }
  | { type: "cite"; index: number };

export type Block =
  | { type: "paragraph"; children: Inline[] }
  | { type: "heading"; level: 1 | 2 | 3; children: Inline[] }
  | { type: "code"; lang: string; text: string; closed: boolean }
  | { type: "list"; ordered: boolean; start: number; items: Inline[][] }
  | { type: "quote"; children: Inline[] }
  | { type: "rule" };

export type ParseOptions = { streaming?: boolean };


/** Inline markup of one block's text. */
export function parseInline(src: string, { streaming = false }: ParseOptions = {}): Inline[] {
  let text = src;
  // A marker still being typed at the end of a stream is held back.
  if (streaming) text = text.replace(/(\*{1,2}|_{1,2}|`|\[[^\]]*(\](\([^)]*)?)?)$/, holdBack);
  const out: Inline[] = [];
  let buf = "";
  const flush = () => {
    if (buf) out.push({ type: "text", text: buf });
    buf = "";
  };
  let i = 0;
  while (i < text.length) {
    const ch = text[i];
    const rest = text.slice(i);
    if (ch === "\\" && i + 1 < text.length && /[\\`*_[\]()#>-]/.test(text[i + 1])) {
      buf += text[i + 1];
      i += 2;
      continue;
    }
    if (ch === "`") {
      const end = text.indexOf("`", i + 1);
      if (end > i) {
        flush();
        out.push({ type: "code", text: text.slice(i + 1, end) });
        i = end + 1;
        continue;
      }
      if (streaming) {
        flush();
        out.push({ type: "code", text: text.slice(i + 1) });
        break;
      }
    }
    if (rest.startsWith("**") || rest.startsWith("__")) {
      const mark = rest.slice(0, 2);
      const end = text.indexOf(mark, i + 2);
      if (end > i + 2) {
        flush();
        out.push({ type: "strong", children: parseInline(text.slice(i + 2, end)) });
        i = end + 2;
        continue;
      }
      if (streaming && end < 0 && text.length > i + 2) {
        flush();
        out.push({ type: "strong", children: parseInline(text.slice(i + 2), { streaming }) });
        break;
      }
    }
    if ((ch === "*" || ch === "_") && text[i + 1] !== ch && text[i + 1] !== " " && text[i + 1] !== undefined) {
      // `_` only between word boundaries, so snake_case stays text.
      const opens = ch === "*" || i === 0 || /[\s(]/.test(text[i - 1]);
      const end = opens ? findClosing(text, ch, i + 1) : -1;
      if (end > i + 1) {
        flush();
        out.push({ type: "em", children: parseInline(text.slice(i + 1, end)) });
        i = end + 1;
        continue;
      }
      if (opens && streaming && end < 0 && ch === "*") {
        flush();
        out.push({ type: "em", children: parseInline(text.slice(i + 1), { streaming }) });
        break;
      }
    }
    if (ch === "[") {
      const cite = /^\[(\d{1,3})\](?!\()/.exec(rest);
      if (cite) {
        flush();
        out.push({ type: "cite", index: Number(cite[1]) });
        i += cite[0].length;
        continue;
      }
      const link = /^\[([^\]]+)\]\(([^)\s]+)\)/.exec(rest);
      if (link) {
        flush();
        const href = /^mailto:[^\s:]+@/i.test(link[2]) ? link[2] : safeUrl(link[2]);
        if (href) out.push({ type: "link", href, children: parseInline(link[1]) });
        else out.push(...parseInline(link[1]));
        i += link[0].length;
        continue;
      }
      if (streaming) {
        // `[label](http…` while the address is still arriving: show the label only.
        const open = /^\[([^\]]+)\](\([^)]*)?$/.exec(rest);
        if (open) {
          flush();
          out.push(...parseInline(open[1]));
          break;
        }
      }
    }
    buf += ch;
    i += 1;
  }
  flush();
  return out;
}

/** What a marker cut by the end of a stream shows meanwhile: nothing, or a link's label so far. */
function holdBack(m: string): string {
  if (/^\[\d+\]$/.test(m)) return m;
  if (!m.startsWith("[") || /^\[\d*$/.test(m)) return "";
  const close = m.indexOf("]");
  return close < 0 ? m.slice(1) : m.slice(1, close);
}

function findClosing(text: string, mark: string, from: number): number {
  for (let j = from; j < text.length; j++) {
    if (text[j] === mark && text[j - 1] !== " " && text[j + 1] !== mark && (mark === "*" || j + 1 >= text.length || /[\s.,;:!?)]/.test(text[j + 1]))) return j;
  }
  return -1;
}

const FENCE = /^ {0,3}(`{3,}|~{3,})\s*([\w+#.-]*)\s*$/;
const HEADING = /^ {0,3}(#{1,3})\s+(.*?)\s*#*\s*$/;
const BULLET = /^ {0,3}[-*+]\s+(.*)$/;
const ORDERED = /^ {0,3}(\d{1,9})[.)]\s+(.*)$/;
const RULE = /^ {0,3}([-*_])(\s*\1){2,}\s*$/;
const QUOTE = /^ {0,3}>\s?(.*)$/;

/** The blocks of a Markdown text. */
export function parseMarkdown(src: string, options: ParseOptions = {}): Block[] {
  const streaming = options.streaming ?? false;
  const lines = src.replace(/\r\n?/g, "\n").split("\n");
  const blocks: Block[] = [];
  let i = 0;
  const isLast = (index: number) => index >= lines.length - 1;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) {
      i += 1;
      continue;
    }
    const fence = FENCE.exec(line);
    if (fence) {
      const body: string[] = [];
      let j = i + 1;
      let closed = false;
      for (; j < lines.length; j++) {
        const close = new RegExp(`^ {0,3}${fence[1][0]}{${fence[1].length},}\\s*$`).exec(lines[j]);
        if (close) {
          closed = true;
          break;
        }
        body.push(lines[j]);
      }
      blocks.push({ type: "code", lang: fence[2].toLowerCase(), text: body.join("\n"), closed: closed || !streaming });
      i = j + 1;
      continue;
    }
    const heading = HEADING.exec(line);
    if (heading) {
      const level = heading[1].length as 1 | 2 | 3;
      blocks.push({ type: "heading", level, children: parseInline(heading[2], { streaming: streaming && isLast(i) }) });
      i += 1;
      continue;
    }
    if (RULE.test(line)) {
      blocks.push({ type: "rule" });
      i += 1;
      continue;
    }
    const bullet = BULLET.exec(line);
    const ordered = ORDERED.exec(line);
    if (bullet || ordered) {
      const isOrdered = !bullet;
      const items: string[] = [];
      let j = i;
      for (; j < lines.length; j++) {
        const b = BULLET.exec(lines[j]);
        const o = ORDERED.exec(lines[j]);
        const m = isOrdered ? o : b;
        if (m) items.push(isOrdered ? m[2] : m[1]);
        else if (lines[j].trim() && /^\s{2,}\S/.test(lines[j]) && items.length) items[items.length - 1] += ` ${lines[j].trim()}`;
        else break;
      }
      const last = j >= lines.length;
      blocks.push({
        type: "list",
        ordered: isOrdered,
        start: ordered ? Number(ordered[1]) : 1,
        items: items.map((t, k) => parseInline(t, { streaming: streaming && last && k === items.length - 1 })),
      });
      i = j;
      continue;
    }
    const quote = QUOTE.exec(line);
    if (quote) {
      const body: string[] = [];
      let j = i;
      for (; j < lines.length && QUOTE.test(lines[j]); j++) body.push(QUOTE.exec(lines[j])![1]);
      blocks.push({ type: "quote", children: parseInline(body.join(" "), { streaming: streaming && j >= lines.length }) });
      i = j;
      continue;
    }
    const body: string[] = [];
    let j = i;
    for (; j < lines.length; j++) {
      const l = lines[j];
      if (!l.trim() || FENCE.test(l) || HEADING.test(l) || BULLET.test(l) || ORDERED.test(l) || QUOTE.test(l) || RULE.test(l)) break;
      body.push(l.trim());
    }
    blocks.push({ type: "paragraph", children: parseInline(body.join(" "), { streaming: streaming && j >= lines.length }) });
    i = j;
  }
  return blocks;
}

/** The plain text of inline nodes (copy, screen readers, search). */
export function inlineText(nodes: Inline[]): string {
  return nodes
    .map((n) => {
      switch (n.type) {
        case "text":
        case "code":
          return n.text;
        case "cite":
          return `[${n.index}]`;
        default:
          return inlineText(n.children);
      }
    })
    .join("");
}

/** The answer as plain text, Markdown markers removed: what « Copier » puts on the clipboard as text. */
export function markdownToText(src: string): string {
  return parseMarkdown(src)
    .map((b) => {
      switch (b.type) {
        case "code":
          return b.text;
        case "list":
          return b.items.map((it, k) => `${b.ordered ? `${b.start + k}.` : "•"} ${inlineText(it)}`).join("\n");
        case "rule":
          return "";
        default:
          return inlineText(b.children);
      }
    })
    .filter(Boolean)
    .join("\n\n");
}
