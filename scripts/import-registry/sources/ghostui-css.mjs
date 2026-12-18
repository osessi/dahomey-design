// Ghost UI's tokens (design-system/tokens.css, pulled in by src/components/ui/tokens.css) rewritten for Dahomey.
//
// Ghost UI ships a whole theme: its :root and dark blocks repaint shadcn's roles (background, primary, radius,
// fonts…), and a few rules restyle every scrollbar and every <code>/<pre> of the page. In Dahomey:
//   - the roles Dahomey defines (background, primary, border, radius, fonts…) are Dahomey's, never Ghost's;
//   - Ghost's neutral palette (--palette-50 … 950) is drawn between Dahomey's paper and ink, per mode;
//   - its own roles (surfaces, outline states, menu metrics, spacing, type scale…) are kept;
//   - global rules (scrollbars, code/pre fonts, palette switches) and the fontsource imports go;
//   - blurred drop shadows become a hairline ring (the house style has no soft shadows).

/** Variables Dahomey itself defines (styles/tokens.css, app/globals.css): Ghost must not redefine them. */
export const DAHOMEY_VARS = new Set(
  "accent accent-foreground background border card card-foreground destructive font-mono font-sans foreground input muted muted-foreground popover popover-foreground primary primary-foreground radius radius-lg radius-md radius-sm ring secondary secondary-foreground surface-1 surface-2 surface-3 brand-2 brand-3".split(" "),
);
const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];

/** Top-level rules of a stylesheet, comments attached to the rule that follows. */
export function rules(css) {
  const out = [];
  let i = 0;
  let start = 0;
  while (i < css.length) {
    if (css.startsWith("/*", i)) {
      i = css.indexOf("*/", i) + 2;
      continue;
    }
    if (css[i] === ";") {
      out.push(css.slice(start, i + 1));
      start = ++i;
      continue;
    }
    if (css[i] === "{") {
      let depth = 0;
      let j = i;
      for (; j < css.length; j++) {
        if (css.startsWith("/*", j)) j = css.indexOf("*/", j) + 1;
        else if (css[j] === "{") depth++;
        else if (css[j] === "}" && --depth === 0) break;
      }
      out.push(css.slice(start, j + 1));
      start = i = j + 1;
      continue;
    }
    i++;
  }
  if (css.slice(start).trim()) out.push(css.slice(start));
  return out.map((text) => ({ text, head: text.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\{[\s\S]*$/, "").replace(/\s+/g, " ").trim() }));
}

/** Splits a block body into declarations (values may hold parentheses and semicolons inside strings). */
function declarations(body) {
  const out = [];
  let depth = 0;
  let cur = "";
  for (const ch of body.replace(/\/\*[\s\S]*?\*\//g, "")) {
    if (ch === "(") depth++;
    if (ch === ")") depth--;
    if (ch === ";" && depth === 0) {
      if (cur.trim()) out.push(cur.trim());
      cur = "";
    } else cur += ch;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

const isDark = (head) => /\.dark|="dark"/.test(head);

function palette(dark) {
  // Light: steps run from paper (50) to ink (950). Dark: Ghost reads 950 as its deepest surface, so the steps run
  // from ink (50) to paper (950) — Dahomey's dark paper is the deep one.
  return STEPS.map((s) => {
    const pct = s === 50 ? 3 : s === 950 ? 94 : s / 10;
    return dark ? `--palette-${s}: color-mix(in oklab, var(--background) ${pct}%, var(--foreground))` : `--palette-${s}: color-mix(in oklab, var(--foreground) ${pct}%, var(--background))`;
  });
}

function keepDecl(decl) {
  const name = decl.match(/^(--[\w-]+)\s*:/)?.[1];
  if (!name) return true;
  const bare = name.slice(2);
  if (DAHOMEY_VARS.has(bare)) return false;
  if (/^--palette-\d+$/.test(name)) return false;
  if (/^--color-(neutral|stone|zinc|mauve|olive|mist|taupe)-\d+$/.test(name)) return false;
  if (/^--font-(signature)$/.test(name)) return false;
  return true;
}

function shadowsFlat(decl) {
  // Soft drop shadows (blur ≥ 4px) become a hairline ring of the border colour.
  return decl.replace(/^(--shadow(?:-card|-popover)?)\s*:\s*.*$/, "$1: 0 0 0 1px var(--border)");
}

function tokenBlock({ text, head }) {
  const body = text.slice(text.indexOf("{") + 1, text.lastIndexOf("}"));
  const decls = declarations(body)
    .filter(keepDecl)
    .filter((d) => !/^color-scheme\s*:/.test(d)) // Dahomey sets the page's colour scheme itself
    .map(shadowsFlat)
    .map((d) => d.replace(/:\s*#fff$/, ": var(--background)"));
  const themed = /^:root|^\.dark|^\[data-theme/.test(head) && /--palette-/.test(body) ? [...palette(isDark(head)), ...decls] : decls;
  if (!themed.length) return null;
  return `${head} {\n  ${themed.join(";\n  ")};\n}`;
}

const DROP = [/^\[data-ui-palette=/, /^:where\(\[data-ui-palette\]\)/, /^:where\(\*\)/, /^@supports not \(scrollbar-width/, /^@media \(pointer: coarse\), \(forced-colors/, /^:where\(pre, kbd, samp\)/, /^:where\(code\)/, /^:where\(pre code/, /^\.ui-mono :where/];

/** design-system/tokens.css → Dahomey. */
export function dahomeyGhostTokens(css) {
  const out = [];
  for (const r of rules(css)) {
    if (DROP.some((re) => re.test(r.head))) continue;
    if (/^@media \(prefers-reduced-motion/.test(r.head) || /^@theme/.test(r.head) || /^:where\(\.ui-radius/.test(r.head)) {
      out.push(r.text.trim());
      continue;
    }
    if (/^(:root|\.dark|\[data-theme|\[data-ui-theme)/.test(r.head)) {
      const b = tokenBlock(r);
      if (b) out.push(b);
      continue;
    }
    out.push(r.text.trim());
  }
  return out.join("\n\n");
}

/** src/components/ui/tokens.css: its fontsource imports go and the design tokens are inlined, rewritten. */
export function dahomeyUiTokens(uiTokens, designTokens) {
  const rest = uiTokens.replace(/^@import "@fontsource\/[^"]+";\n/gm, "").replace(/^@import "\.\.\/\.\.\/\.\.\/design-system\/tokens\.css";\n/m, "");
  if (/@import/.test(rest)) throw new Error("ghostui tokens.css: an import is left");
  return `/* Ghost UI tokens on Dahomey's: its roles, spacing and type scale; colours drawn from Dahomey's paper and ink. */\n${dahomeyGhostTokens(designTokens)}\n\n${rest.trim()}\n`;
}
