// Code transforms shared by the two AI Canvas sources: the free components (aicanvas.mjs) and the
// free design system Andromeda Legacy (andromeda.mjs). Both read the MIT repository
// github.com/aicanvas-me/aicanvas at one pinned commit; AI Canvas Premium (its own private
// repository, the Pro design system, its templates, the AI Brain, premium standalones) is never read.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const SHA = "5304e37f4e7a8ce4dacd59c4a8f04873fde676d8";
export const REPO = "https://github.com/aicanvas-me/aicanvas";
export const RAW = `https://raw.githubusercontent.com/aicanvas-me/aicanvas/${SHA}`;
export const COPYRIGHT = "Copyright (c) 2026 AI Canvas";
export const MIT_TEXT =
  'MIT License. Copyright (c) 2026 AI Canvas. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.';

const here = dirname(fileURLToPath(import.meta.url));
/** AI Canvas's Line icons (not MIT, served from its private source) → their lucide-react equivalents. */
export const ICONS = JSON.parse(readFileSync(join(here, "aicanvas.icons.json"), "utf8"));

/**
 * `import { Gear } from '@/app/_icons/icons/gear'` → `import { Settings as Gear } from "lucide-react"`.
 * The Line set's `weight` prop becomes a stroke width; its `IconProps` type is lucide's.
 */
export function swapIcons(code) {
  let out = code.replace(/import\s+(type\s+)?\{\s*([^}]+?)\s*\}\s+from\s+['"]@\/app\/_icons\/icons\/([a-z0-9-]+)['"];?/g, (whole, type, names, file) => {
    const lucide = ICONS[file];
    if (!lucide) throw new Error(`no lucide equivalent for the icon ${file}`);
    const specs = names.split(",").map((s) => s.trim()).filter(Boolean).map((local) => (local === lucide ? local : `${lucide} as ${local}`));
    return `import ${type ?? ""}{ ${specs.join(", ")} } from "lucide-react";`;
  });
  out = out
    .replace(/import\s+type\s+\{\s*IconProps\s*\}\s+from\s+['"]@\/app\/_icons\/IconBase['"];?/g, 'import type { LucideProps as IconProps } from "lucide-react";')
    .replace(/\sweight="bold"/g, " strokeWidth={2.5}")
    .replace(/\sweight="light"/g, " strokeWidth={1.5}")
    .replace(/\sweight="regular"/g, "");
  if (/@\/app\/_icons/.test(out)) throw new Error(`an AI Canvas icon import is left: ${out.match(/.*@\/app\/_icons.*/)[0]}`);
  return out;
}

/** framer-motion is motion's former name: the same API under motion/react. */
export const readMotion = (code) => code.replace(/(['"])framer-motion\1/g, '"motion/react"').replace(/^\/\/ npm install [^\n]*\n/m, "");

/**
 * Dark mode: AI Canvas sets a `dark` class on <html>, Dahomey sets data-theme="dark".
 * Script checks read both, and observers watch both attributes.
 */
export function readDarkTheme(code) {
  return code
    .replace(/\.classList\.contains\((['"])dark\1\)/g, `.matches('.dark, [data-theme="dark"]')`)
    .replace(/attributeFilter:\s*\[(['"])class\1/g, "attributeFilter: ['class', 'data-theme'")
    .replace(/attributeFilter:\s*\[(['"])data-card-theme\1,\s*(['"])class\2\]/g, "attributeFilter: ['data-card-theme', 'class', 'data-theme']");
}

/** The packages a file imports (not react, not local paths). */
export function packagesOf(code) {
  const out = new Set();
  for (const [, spec] of code.matchAll(/(?:from|import\()\s*['"]([^'"]+)['"]/g)) {
    if (spec.startsWith(".") || spec.startsWith("@/") || spec === "react" || spec === "react-dom") continue;
    const pkg = spec.startsWith("@") ? spec.split("/").slice(0, 2).join("/") : spec.split("/")[0];
    out.add(pkg === "motion" ? "motion" : pkg);
  }
  return [...out].sort();
}

// ------------------------------------------------------------------ forbidden effects

const COLOR = /#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\)|hsla?\([^)]*\)|\b(?:white|black|transparent)\b/g;

/** A colour's saturation and alpha (literal colours only). */
function colourInfo(c) {
  if (c === "transparent") return { alpha: 0, sat: 0 };
  if (c === "white" || c === "black") return { alpha: 1, sat: 0 };
  let r, g, b, a = 1;
  const hex = c.match(/^#([0-9a-fA-F]+)$/);
  if (hex) {
    let h = hex[1];
    if (h.length <= 4) h = [...h].map((x) => x + x).join("");
    [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
    if (h.length === 8) a = parseInt(h.slice(6), 16) / 255;
  } else {
    const n = c.match(/[\d.]+%?/g)?.map((x) => (x.endsWith("%") ? parseFloat(x) / 100 : parseFloat(x))) ?? [];
    if (c.startsWith("hsl")) return { alpha: n[3] ?? 1, sat: n[1] ?? 0 };
    [r, g, b] = n;
    a = n[3] ?? 1;
  }
  const max = Math.max(r, g, b) / 255;
  const min = Math.min(r, g, b) / 255;
  const sat = max === min ? 0 : (max - min) / (1 - Math.abs(max + min - 1));
  return { alpha: a, sat };
}

/** True when a CSS value draws with a saturated colour (a coloured shadow or glow). */
const coloured = (value) => (value.match(COLOR) ?? []).some((c) => { const i = colourInfo(c); return i.alpha > 0.05 && i.sat > 0.2; });
/** A `0 0 Npx` shadow is a halo around the box, whatever its colour. */
const halo = (value) => /(?:^|,)\s*(?:inset\s+)?0(?:px)?\s+0(?:px)?\s+[1-9]\d*(?:\.\d+)?px/.test(value);

/** A gradient that only fades (a stop is transparent): a mask or a soft edge, kept. */
const fades = (g) => (g.match(COLOR) ?? []).some((c) => colourInfo(c).alpha < 0.05);

/**
 * The house style's forbidden decorative effects, in plain string literals (no `${}`):
 * - a linear gradient fill becomes its first colour (masks and fades stay);
 * - a radial gradient that is a halo or a vignette goes; a dot pattern (stops in px) stays;
 * - coloured shadows and glows (box, text, drop-shadow) go; neutral depth shadows stay.
 */
export function flattenEffects(code, { glass = false } = {}) {
  const literal = /(['"])((?:(?!\1)[^\\\n]|\\.)*)\1/g;
  let out = code.replace(literal, (whole, q, body) => {
    let next = body;
    if (/^\s*linear-gradient\(/.test(next) && !fades(next)) {
      const first = next.match(COLOR)?.[0];
      if (first) next = first;
    } else if (/^\s*radial-gradient\(/.test(next) && !/\d(?:\.\d+)?px,\s*transparent/.test(next)) {
      next = fades(next) || (next.match(COLOR) ?? []).every((c) => colourInfo(c).alpha < 0.5) ? "none" : next.match(COLOR)?.[0] ?? next;
    }
    return next === body ? whole : `${q}${next}${q}`;
  });
  // Shadow properties in inline styles: boxShadow / textShadow / filter: 'drop-shadow(...)'.
  out = out.replace(/((?:boxShadow|textShadow)\s*:\s*)(['"])([^'"\n]*)\2/g, (whole, head, q, value) => (coloured(value) || (halo(value) && !/inset/.test(value) && !glass) ? `${head}${q}none${q}` : whole));
  out = out.replace(/(['"])((?:drop-shadow\([^)]*\)\s*)+)\1/g, (whole, q, value) => (coloured(value) || halo(value.replace(/drop-shadow\(/g, "")) ? `${q}none${q}` : whole));
  // Tailwind arbitrary shadows with a saturated colour.
  out = out.replace(/(?<![\w-])(?:[\w-]+:)*(?:shadow|drop-shadow)-\[[^\]\s]*\](?![\w-])/g, (cls) => (coloured(cls.replace(/_/g, " ")) ? "" : cls));
  // Gold: none in the house style (Kente's third colour aside).
  return out;
}
