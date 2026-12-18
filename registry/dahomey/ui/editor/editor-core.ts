/*
 * The pure core of the Dahomey editor family: the document model (Tiptap JSON), the template
 * engine (variables, conditions, loops, page breaks), a safe HTML export and the small list helpers
 * the slide editor uses. No DOM, no React, no code execution: a template is data, read by rules.
 */

/* ------------------------------------------------------------- document */

export type DocMark = { type: string; attrs?: Record<string, unknown> };
/** A node of a Tiptap / ProseMirror JSON document. */
export type DocNode = { type: string; attrs?: Record<string, unknown>; content?: DocNode[]; text?: string; marks?: DocMark[] };

export const EMPTY_DOC: DocNode = { type: "doc", content: [{ type: "paragraph" }] };

/** Lower case, accents removed: « Écrire » matches « ecr ». */
export function fold(text: string): string {
  return text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

/** The plain text of a document, one line per block. */
export function toPlainText(node: DocNode): string {
  if (node.type === "text") return node.text ?? "";
  if (node.type === "hardBreak") return "\n";
  if (node.type === "templateVariable") return `{{${String(node.attrs?.path ?? "")}}}`;
  if (node.type === "mention") return `@${String(node.attrs?.label ?? node.attrs?.id ?? "")}`;
  const inner = (node.content ?? []).map(toPlainText);
  const block = !INLINE.has(node.type);
  return block ? inner.join(node.content?.every((c) => INLINE.has(c.type)) ? "" : "\n") : inner.join("");
}
const INLINE = new Set(["text", "hardBreak", "templateVariable", "mention"]);

/** Words in a document, for a counter. */
export function wordCount(node: DocNode): number {
  return toPlainText(node).split(/\s+/).filter(Boolean).length;
}

/* ------------------------------------------------------------ data paths */

/** A path is dot-separated keys or indexes: client.name, lines.0.label, @number. */
const SEGMENT = /^(@?[A-Za-z_][\w-]*|\d+)$/;
const FORBIDDEN = new Set(["__proto__", "prototype", "constructor"]);
export const MAX_PATH_SEGMENTS = 8;

/** Splits a path, or returns null when it is not one the engine accepts. */
export function parsePath(path: string): string[] | null {
  if (typeof path !== "string" || path.length === 0 || path.length > 120) return null;
  const parts = path.trim().split(".");
  if (parts.length > MAX_PATH_SEGMENTS) return null;
  for (const p of parts) if (!SEGMENT.test(p) || FORBIDDEN.has(p)) return null;
  return parts;
}

/** Reads a value by path, through own properties only (never the prototype chain). */
export function readPath(data: unknown, path: string | string[]): unknown {
  const parts = Array.isArray(path) ? path : parsePath(path);
  if (!parts) return undefined;
  let cur: unknown = data;
  for (const key of parts) {
    if (cur === null || typeof cur !== "object") return undefined;
    if (FORBIDDEN.has(key) || !Object.prototype.hasOwnProperty.call(cur, key)) return undefined;
    cur = (cur as Record<string, unknown>)[key];
  }
  return cur;
}

/** The loop frames of a template, innermost last: each names its item and its number. */
type Frame = { alias: string; item: unknown; index: number };

function lookup(data: unknown, frames: Frame[], path: string): unknown {
  const parts = parsePath(path);
  if (!parts) return undefined;
  const [head, ...rest] = parts;
  for (let i = frames.length - 1; i >= 0; i--) {
    const f = frames[i];
    if (head === "@index" && rest.length === 0) return f.index;
    if (head === "@number" && rest.length === 0) return f.index + 1;
    if (head === f.alias) return rest.length ? readPath(f.item, rest) : f.item;
  }
  if (head.startsWith("@")) return undefined;
  return readPath(data, parts);
}

/** How a value prints in a document: text and numbers as they are, lists joined, objects never. */
export function formatValue(value: unknown, locale = "fr"): string | undefined {
  if (value === null || value === undefined) return undefined;
  if (typeof value === "string") return value;
  if (typeof value === "number") return Number.isFinite(value) ? new Intl.NumberFormat(locale).format(value) : undefined;
  if (typeof value === "boolean") return value ? (locale === "fr" ? "oui" : "yes") : locale === "fr" ? "non" : "no";
  if (Array.isArray(value)) {
    const parts = value.map((v) => formatValue(v, locale)).filter((v): v is string => v !== undefined && v !== "");
    return parts.length ? parts.join(", ") : undefined;
  }
  return undefined;
}

/* ------------------------------------------------------------ conditions */

export type ConditionOp = "filled" | "empty" | "equals" | "notEquals" | "contains" | "gt" | "lt";
export const CONDITION_OPS: ConditionOp[] = ["filled", "empty", "equals", "notEquals", "contains", "gt", "lt"];
/** Whether an operator compares with a value. */
export const opNeedsValue = (op: ConditionOp) => op !== "filled" && op !== "empty";

export type Condition = { path: string; op: ConditionOp; value?: string };

const isEmptyValue = (v: unknown) => v === undefined || v === null || v === "" || v === false || (Array.isArray(v) && v.length === 0);

function asNumber(v: unknown): number | null {
  if (typeof v === "number") return Number.isFinite(v) ? v : null;
  if (typeof v === "string" && v.trim() !== "") {
    const n = Number(v.replace(",", "."));
    return Number.isFinite(n) ? n : null;
  }
  return null;
}

/** Evaluates a condition by rule: a path, an operator from a fixed list, a literal. */
export function testCondition(cond: Condition, value: unknown): boolean {
  const target = cond.value ?? "";
  switch (cond.op) {
    case "filled":
      return !isEmptyValue(value);
    case "empty":
      return isEmptyValue(value);
    case "equals":
    case "notEquals": {
      const a = asNumber(value);
      const b = asNumber(target);
      const same = a !== null && b !== null ? a === b : fold(String(formatValue(value) ?? "")) === fold(target);
      return cond.op === "equals" ? same : !same;
    }
    case "contains":
      if (Array.isArray(value)) return value.some((v) => fold(String(formatValue(v) ?? "")) === fold(target));
      return fold(String(formatValue(value) ?? "")).includes(fold(target));
    case "gt":
    case "lt": {
      const a = asNumber(value);
      const b = asNumber(target);
      if (a === null || b === null) return false;
      return cond.op === "gt" ? a > b : a < b;
    }
    default:
      return false;
  }
}

/* --------------------------------------------------------------- engine */

export type RenderOptions = {
  /** Items a loop repeats at most; the rest is cut and reported. */
  maxLoopItems?: number;
  /** Template blocks nested at most (a condition in a loop in a loop…). */
  maxDepth?: number;
  /** Nodes the rendered document holds at most. */
  maxNodes?: number;
  /** What a variable without a value becomes: kept as a marked chip, left empty, or written {{path}}. */
  missing?: "mark" | "empty" | "raw";
  locale?: string;
};

export type RenderResult = {
  doc: DocNode;
  /** The paths that had no value, once each. */
  missing: string[];
  /** True when a limit cut the output. */
  truncated: boolean;
};

export const RENDER_LIMITS = { maxLoopItems: 200, maxDepth: 6, maxNodes: 20000 } as const;

/** {{ path }} written in plain text, outside a chip. */
const INLINE_VARIABLE = /\{\{\s*([@\w.-]+)\s*\}\}/g;

/**
 * Renders a template document with data. Variables take their values, conditions keep or drop
 * their content, loops repeat theirs, page breaks stay. Nothing is evaluated as code: paths are
 * read key by key, operators come from a fixed list, and loops, depth and size are bounded.
 */
export function renderTemplate(template: DocNode, data: unknown, options: RenderOptions = {}): RenderResult {
  const maxLoop = clampInt(options.maxLoopItems, 0, 10000, RENDER_LIMITS.maxLoopItems);
  const maxDepth = clampInt(options.maxDepth, 0, 32, RENDER_LIMITS.maxDepth);
  const maxNodes = clampInt(options.maxNodes, 1, 200000, RENDER_LIMITS.maxNodes);
  const mode = options.missing ?? "mark";
  const locale = options.locale ?? "fr";
  const missing = new Set<string>();
  let count = 0;
  let truncated = false;

  const variable = (path: string, frames: Frame[], marks: DocMark[] | undefined, attrs: Record<string, unknown> = {}): DocNode[] => {
    const text = parsePath(path) ? formatValue(lookup(data, frames, path), locale) : undefined;
    if (text !== undefined && text !== "") return [withMarks({ type: "text", text }, marks)];
    missing.add(path);
    if (mode === "empty") return [];
    if (mode === "raw") return [withMarks({ type: "text", text: `{{${path}}}` }, marks)];
    return [{ type: "templateVariable", attrs: { ...attrs, path, missing: true }, ...(marks?.length ? { marks } : {}) }];
  };

  const walk = (node: DocNode, frames: Frame[], depth: number): DocNode[] => {
    if (count >= maxNodes) {
      truncated = true;
      return [];
    }
    switch (node.type) {
      case "templateVariable":
        count++;
        return variable(String(node.attrs?.path ?? ""), frames, node.marks, node.attrs);
      case "text": {
        count++;
        const text = node.text ?? "";
        if (!text.includes("{{")) return [node];
        const out: DocNode[] = [];
        let last = 0;
        for (const m of text.matchAll(INLINE_VARIABLE)) {
          if (m.index! > last) out.push(withMarks({ type: "text", text: text.slice(last, m.index) }, node.marks));
          out.push(...variable(m[1], frames, node.marks));
          last = m.index! + m[0].length;
        }
        if (last < text.length) out.push(withMarks({ type: "text", text: text.slice(last) }, node.marks));
        return out;
      }
      case "conditionalBlock": {
        count++;
        // A block without content is refused: it would only cost work.
        if (!node.content?.length) return [];
        if (depth >= maxDepth) {
          truncated = true;
          return [];
        }
        const cond = readCondition(node.attrs);
        const keep = cond ? testCondition(cond, lookup(data, frames, cond.path)) : false;
        return keep ? children(node, frames, depth + 1) : [];
      }
      case "loopBlock": {
        count++;
        if (!node.content?.length) return [];
        if (depth >= maxDepth) {
          truncated = true;
          return [];
        }
        const path = String(node.attrs?.path ?? "");
        const alias = String(node.attrs?.alias ?? "item");
        const list = parsePath(path) && SEGMENT.test(alias) && !alias.startsWith("@") ? lookup(data, frames, path) : undefined;
        if (!Array.isArray(list)) {
          missing.add(path);
          return [];
        }
        if (list.length > maxLoop) truncated = true;
        const out: DocNode[] = [];
        // Every pass counts against the global budget, so nested loops cannot multiply past it.
        for (let i = 0; i < Math.min(list.length, maxLoop); i++) {
          if (++count >= maxNodes) {
            truncated = true;
            break;
          }
          out.push(...children(node, [...frames, { alias, item: list[i], index: i }], depth + 1));
        }
        return out;
      }
      default: {
        count++;
        if (!node.content) return [node];
        const content = children(node, frames, depth);
        return [{ ...node, content: content.length || !REQUIRES_CONTENT.has(node.type) ? content : [{ type: "paragraph" }] }];
      }
    }
  };

  const children = (node: DocNode, frames: Frame[], depth: number): DocNode[] => {
    const out: DocNode[] = [];
    for (const child of node.content ?? []) {
      if (count >= maxNodes) {
        truncated = true;
        break;
      }
      out.push(...walk(child, frames, depth));
    }
    return out;
  };

  const [doc] = walk(template.type === "doc" ? template : { type: "doc", content: [template] }, [], 0);
  const safe = doc && doc.content?.length ? doc : EMPTY_DOC;
  return { doc: safe, missing: [...missing], truncated };
}

/** Nodes ProseMirror refuses empty: they get an empty paragraph. */
const REQUIRES_CONTENT = new Set(["doc", "listItem", "taskItem", "blockquote", "tableCell", "tableHeader"]);

function withMarks(node: DocNode, marks?: DocMark[]): DocNode {
  return marks?.length ? { ...node, marks } : node;
}

function clampInt(v: number | undefined, min: number, max: number, fallback: number): number {
  if (typeof v !== "number" || !Number.isFinite(v)) return fallback;
  return Math.min(max, Math.max(min, Math.floor(v)));
}

/** A condition from a node's attributes, or null when it is not a valid one. */
export function readCondition(attrs: Record<string, unknown> | undefined): Condition | null {
  const path = String(attrs?.path ?? "");
  const op = String(attrs?.op ?? "filled") as ConditionOp;
  if (!parsePath(path) || !CONDITION_OPS.includes(op)) return null;
  return { path, op, value: attrs?.value == null ? "" : String(attrs.value) };
}

/** Every data path a template reads, in order of appearance, loop paths included. */
export function templatePaths(node: DocNode): string[] {
  const out = new Set<string>();
  const visit = (n: DocNode) => {
    if (n.type === "templateVariable" && n.attrs?.path) out.add(String(n.attrs.path));
    if ((n.type === "conditionalBlock" || n.type === "loopBlock") && n.attrs?.path) out.add(String(n.attrs.path));
    if (n.type === "text" && n.text) for (const m of n.text.matchAll(INLINE_VARIABLE)) out.add(m[1]);
    n.content?.forEach(visit);
  };
  visit(node);
  return [...out];
}

/* ------------------------------------------------------------- HTML out */

const ESCAPES: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
/** Escapes text for HTML content and attribute values. */
export function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (c) => ESCAPES[c]);
}

/** A link target the export keeps: http(s), mailto, tel, or a path on the same site. */
export function safeHref(href: unknown): string | null {
  if (typeof href !== "string") return null;
  // Control characters and spaces hide schemes (java\tscript:); refuse them outright.
  if (/[\u0000- \u007f-\u009f]/.test(href)) return null;
  const trimmed = href.trim();
  if (/^(https?:|mailto:|tel:)/i.test(trimmed)) return trimmed;
  if (/^(\/(?!\/)|#|\.\.?\/)/.test(trimmed)) return trimmed;
  return null;
}

const MARK_TAGS: Record<string, string> = { bold: "strong", italic: "em", underline: "u", strike: "s", code: "code", subscript: "sub", superscript: "sup" };
const BLOCK_TAGS: Record<string, string> = { paragraph: "p", blockquote: "blockquote", bulletList: "ul", orderedList: "ol", listItem: "li", tableRow: "tr" };

/**
 * Serialises a document to HTML from an allow-list: every text and attribute is escaped, links keep
 * only safe targets, unknown nodes keep their text and lose their markup. Nothing from the document
 * becomes a tag, an attribute name, a style or a script.
 */
export function toSafeHtml(node: DocNode): string {
  const inner = () => (node.content ?? []).map(toSafeHtml).join("");
  switch (node.type) {
    case "doc":
      return inner();
    case "text": {
      let html = escapeHtml(node.text ?? "");
      for (const mark of node.marks ?? []) {
        if (mark.type === "link") {
          const href = safeHref(mark.attrs?.href);
          html = href ? `<a href="${escapeHtml(href)}" rel="noopener noreferrer nofollow">${html}</a>` : html;
        } else if (MARK_TAGS[mark.type]) html = `<${MARK_TAGS[mark.type]}>${html}</${MARK_TAGS[mark.type]}>`;
      }
      return html;
    }
    case "heading": {
      const level = clampInt(Number(node.attrs?.level), 1, 6, 2);
      return `<h${level}>${inner()}</h${level}>`;
    }
    case "codeBlock": {
      const lang = String(node.attrs?.language ?? "").replace(/[^a-z0-9+#-]/gi, "").slice(0, 24);
      return `<pre><code${lang ? ` class="language-${lang}"` : ""}>${escapeHtml(toPlainText(node))}</code></pre>`;
    }
    case "hardBreak":
      return "<br>";
    case "horizontalRule":
      return "<hr>";
    case "pageBreak":
      return '<div data-page-break="" style="break-after:page"></div>';
    case "table":
      return `<table><tbody>${inner()}</tbody></table>`;
    case "tableHeader":
    case "tableCell": {
      const tag = node.type === "tableHeader" ? "th" : "td";
      const colspan = clampInt(Number(node.attrs?.colspan), 1, 100, 1);
      const rowspan = clampInt(Number(node.attrs?.rowspan), 1, 100, 1);
      return `<${tag}${colspan > 1 ? ` colspan="${colspan}"` : ""}${rowspan > 1 ? ` rowspan="${rowspan}"` : ""}>${inner()}</${tag}>`;
    }
    case "mention":
      return `<span data-mention="">@${escapeHtml(String(node.attrs?.label ?? node.attrs?.id ?? ""))}</span>`;
    case "templateVariable":
      return `<span data-variable="">{{${escapeHtml(String(node.attrs?.path ?? ""))}}}</span>`;
    case "orderedList": {
      const start = clampInt(Number(node.attrs?.start), 1, 100000, 1);
      return `<ol${start > 1 ? ` start="${start}"` : ""}>${inner()}</ol>`;
    }
    default: {
      const tag = BLOCK_TAGS[node.type];
      return tag ? `<${tag}>${inner()}</${tag}>` : inner();
    }
  }
}

/* ---------------------------------------------------------------- lists */

/** Moves one entry of a list to another index (clamped), returning a new list. */
export function moveItem<T>(list: readonly T[], from: number, to: number): T[] {
  if (from < 0 || from >= list.length) return [...list];
  const target = Math.max(0, Math.min(list.length - 1, to));
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(target, 0, item);
  return next;
}

let seq = 0;
/** A short id, unique in the page. */
export function makeId(prefix = "id"): string {
  seq = (seq + 1) % 1e6;
  return `${prefix}-${Date.now().toString(36)}${seq.toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}
