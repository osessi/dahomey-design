/*
 * Cleaned SVG markup (scripts/shared/svg-clean.mjs output) to a tree, and the
 * tree to JSX source. The input is the build's own output, already checked
 * against an allowlist; the parser still refuses anything it does not expect.
 */

export type SvgElement = { tag: string; attrs: [string, string][]; children: SvgChild[] };
export type SvgChild = SvgElement | { text: string };

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };

function decode(text: string): string {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (whole, code: string) => {
    if (code[0] === "#") {
      const n = code[1] === "x" || code[1] === "X" ? Number.parseInt(code.slice(2), 16) : Number.parseInt(code.slice(1), 10);
      return Number.isFinite(n) && n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : "";
    }
    return ENTITIES[code.toLowerCase()] ?? whole;
  });
}

const TAG = /^[a-zA-Z][a-zA-Z0-9:_-]*$/;
const ATTR = /\s*([a-zA-Z_:][-a-zA-Z0-9_:.]*)\s*=\s*"([^"]*)"/y;

/** Parses one SVG document into its root element. Throws on anything unexpected. */
export function parseSvg(markup: string): SvgElement {
  let at = 0;
  const src = markup.trim();
  const stack: SvgElement[] = [];
  let root: SvgElement | null = null;

  const push = (child: SvgChild) => {
    const parent = stack.at(-1);
    if (!parent) throw new Error("content outside the root");
    parent.children.push(child);
  };

  while (at < src.length) {
    if (src.startsWith("<![CDATA[", at)) {
      const end = src.indexOf("]]>", at);
      if (end < 0) throw new Error("unclosed CDATA");
      push({ text: src.slice(at + 9, end) });
      at = end + 3;
    } else if (src.startsWith("<!--", at)) {
      const end = src.indexOf("-->", at);
      if (end < 0) throw new Error("unclosed comment");
      at = end + 3;
    } else if (src.startsWith("</", at)) {
      const end = src.indexOf(">", at);
      const tag = src.slice(at + 2, end).trim();
      const open = stack.pop();
      if (!open || open.tag !== tag) throw new Error(`mismatched </${tag}>`);
      at = end + 1;
    } else if (src[at] === "<") {
      if (src[at + 1] === "?" || src[at + 1] === "!") throw new Error("declarations are not expected");
      const nameEnd = src.slice(at + 1).search(/[\s/>]/);
      const tag = src.slice(at + 1, at + 1 + nameEnd);
      if (!TAG.test(tag)) throw new Error(`bad tag ${tag}`);
      at += 1 + nameEnd;
      const attrs: [string, string][] = [];
      for (;;) {
        ATTR.lastIndex = at;
        const m = ATTR.exec(src);
        if (!m) break;
        attrs.push([m[1], decode(m[2])]);
        at = ATTR.lastIndex;
      }
      while (/\s/.test(src[at] ?? "")) at++;
      const selfClosing = src.startsWith("/>", at);
      if (!selfClosing && src[at] !== ">") throw new Error(`bad attributes on <${tag}>`);
      at += selfClosing ? 2 : 1;
      const element: SvgElement = { tag, attrs, children: [] };
      if (stack.length) push(element);
      else if (root) throw new Error("two roots");
      else root = element;
      if (!selfClosing) stack.push(element);
    } else {
      const end = src.indexOf("<", at);
      const text = src.slice(at, end < 0 ? src.length : end);
      if (text.trim()) push({ text: decode(text) });
      at = end < 0 ? src.length : end;
    }
  }
  if (!root || root.tag !== "svg" || stack.length) throw new Error("not a complete svg document");
  return root;
}

/** SVG attribute name → its React prop. */
export function jsxName(name: string): string | null {
  if (name === "class") return "className";
  if (name.startsWith("xmlns")) return null;
  if (name === "xlink:href") return "href";
  if (name.startsWith("data-") || name.startsWith("aria-")) return name;
  if (name.startsWith("on")) return null;
  const [ns, local] = name.includes(":") ? name.split(":") : [null, name];
  const camel = local.replace(/[-_]([a-z])/g, (_, c: string) => c.toUpperCase());
  return ns ? ns + camel[0].toUpperCase() + camel.slice(1) : camel;
}

/**
 * A value as a JS expression. With `ids`, the prefix the build gave the file's
 * ids is replaced by the component's own id (`uid`), so two instances never
 * share ids.
 */
function jsxExpr(value: string, ids?: { prefix: string }): string {
  if (ids && value.includes(ids.prefix)) {
    const pieces: string[] = [];
    value.split(ids.prefix).forEach((part, i) => {
      if (i > 0) pieces.push("uid");
      if (part) pieces.push(JSON.stringify(part));
    });
    return pieces.join(" + ");
  }
  return JSON.stringify(value);
}

/** A value as a JSX attribute value: a plain string when JSX reads it literally. */
function jsxValue(value: string, ids?: { prefix: string }): string {
  if (!(ids && value.includes(ids.prefix)) && /^[^"\\{}<>&\n]*$/.test(value)) return `"${value}"`;
  return `{${jsxExpr(value, ids)}}`;
}

function styleObject(style: string, ids?: { prefix: string }): string {
  const entries = style
    .split(";")
    .map((rule) => {
      const at = rule.indexOf(":");
      if (at < 0) return null;
      const prop = rule.slice(0, at).trim();
      const key = prop.startsWith("--") ? JSON.stringify(prop) : prop.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase());
      return `${key}: ${jsxExpr(rule.slice(at + 1).trim(), ids)}`;
    })
    .filter(Boolean);
  return `{{ ${entries.join(", ")} }}`;
}

/** JSX of a parsed element. The root gets `rootExtra` (props spread, role, label). */
export function toJsx(node: SvgElement, depth: number, options: { ids?: { prefix: string }; rootExtra?: string } = {}): string {
  const pad = "  ".repeat(depth);
  const attrs = node.attrs
    .map(([key, value]) => {
      const name = jsxName(key);
      if (!name) return "";
      return name === "style" ? ` style=${styleObject(value, options.ids)}` : ` ${name}=${jsxValue(value, options.ids)}`;
    })
    .join("");
  const extra = options.rootExtra ?? "";
  const inner = { ids: options.ids };
  if (!node.children.length) return `${pad}<${node.tag}${attrs}${extra} />`;
  const children = node.children.map((child) =>
    "text" in child ? `${pad}  {${jsxExpr(child.text, options.ids)}}` : toJsx(child, depth + 1, inner),
  );
  return `${pad}<${node.tag}${attrs}${extra}>\n${children.join("\n")}\n${pad}</${node.tag}>`;
}

/** True when the markup defines ids (gradients, clip paths, masks…). */
export const hasIds = (node: SvgElement): boolean =>
  node.attrs.some(([k]) => k === "id") || node.children.some((c) => !("text" in c) && hasIds(c));
