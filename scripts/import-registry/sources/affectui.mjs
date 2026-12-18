// affectUI (https://www.affectui.com): React components, illustrations and motion for AI products. Every
// item is one .tsx file with its own stylesheet inside (no Tailwind, no animation library). Only the
// free items are read.
//
// - Licence: MIT, LICENSE of the public repository github.com/flohoeller/affectui (« MIT License
//   Copyright (c) 2026 Florian Höller (adfects) »), pinned below. The site's terms (section 4) state that
//   items marked free are open source under the MIT licence and published in that repository; the other
//   items are affectUI Pro (paid) and are not in it.
// - The 75 free items are the ones llms.txt marks « Free » (51 components, 2 blocks, 18 illustrations,
//   4 motion), listed in affectui.curation.json; each is read from the repository at the pinned commit.
//   No Pro item is listed, fetched or read. The « -clean » files of the repository are a second visual
//   style of the same free items: not imported.
// - Adaptation: each item's stylesheet keeps its structure; its literal colours map onto Dahomey's tokens
//   in their own scheme (the light rules and the `:where(.dark, [data-theme="dark"])` rules separately),
//   so items follow the page's mode and the ten themes; decorative gradients become flat, glows, coloured
//   shadows and blurred backdrops go, fonts are Geist, radii stop at 12px.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { fetchText } from "../lib/fetch.mjs";
import { mapFonts } from "../lib/theme.mjs";
import { mapLiterals, stripShadows, tokenValue } from "./reactframe-kit.mjs";
import { flattenSvgGradients } from "./beui.mjs";
import { parseHex, toHsl } from "../lib/theme.mjs";

export const SHA = "04c27aa1c154c1edee89858848521e48af9b89e8";
const REPO = "https://github.com/flohoeller/affectui";
const RAW = `https://raw.githubusercontent.com/flohoeller/affectui/${SHA}`;
const SITE = "https://www.affectui.com";
const here = dirname(fileURLToPath(import.meta.url));
const curation = JSON.parse(readFileSync(join(here, "affectui.curation.json"), "utf8"));
const cache = join(here, "../.cache/affectui");

const NEUTRAL = Object.entries(curation.neutral ?? {}).sort((a, b) => b[0].length - a[0].length);
const neutral = (code) => NEUTRAL.reduce((out, [from, to]) => out.split(from).join(to), code);

// Keyframes drawn for the dark mode (`@keyframes x-dark { 0% {…} 100% {…} }`).
const DARK_KEYFRAMES = /@keyframes [\w-]*dark[\w-]*\s*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g;
const DARK_RULE = /:where\(\.dark, \[data-theme="dark"\]\)[^{]*\{[^{}]*\}/g;

/** The index of a balanced closing parenthesis. */
function closeParen(s, open) {
  let depth = 0;
  for (let i = open; i < s.length; i++) {
    if (s[i] === "(") depth++;
    else if (s[i] === ")" && --depth === 0) return i;
  }
  return -1;
}

const COLOUR = /var\(--[\w-]+(?:,\s*[^()]*(?:\([^()]*\))?)?\)|color-mix\((?:[^()]|\([^()]*\))*\)|#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\)|\b(?:white|black)\b/;

/**
 * Decorative gradients of a stylesheet become flat: a linear gradient its first colour, a radial one
 * (a halo, a glow) nothing. Gradients in masks (fades at the edges) stay: they are not paint.
 */
export function flattenCssGradients(css) {
  let out = "";
  let i = 0;
  const re = /(repeating-)?(linear|radial|conic)-gradient\(/g;
  let m;
  while ((m = re.exec(css))) {
    const start = m.index;
    const end = closeParen(css, start + m[0].length - 1);
    if (end < 0) break;
    const before = css.slice(Math.max(0, css.lastIndexOf(";", start), css.lastIndexOf("{", start)), start);
    if (/mask/.test(before) || m[1]) continue;
    const body = css.slice(start + m[0].length, end);
    const first = body.match(COLOUR)?.[0];
    const replacement = m[2] === "linear" && first ? first : "transparent";
    out += css.slice(i, start) + replacement;
    i = end + 1;
    re.lastIndex = end + 1;
  }
  return out + css.slice(i);
}

/** Blurred backdrops (glass) and glows go; the tint underneath stays. */
function dropGlass(css) {
  return css
    .replace(/(-webkit-)?backdrop-filter\s*:[^;}]+/g, "$1backdrop-filter: none")
    .replace(/filter\s*:\s*drop-shadow\([^;}]*\)/g, "filter: none")
    .replace(/text-shadow\s*:[^;}]+/g, "text-shadow: none");
}

/**
 * Coloured glows: SVG shapes blurred by a `…-blur` filter (soft colour blobs, halos along a border) and
 * CSS shapes blurred by 6px or more are hidden; the drawing they lit stays.
 */
function dropGlowBlobs(code) {
  return code
    .replace(/filter=\{`url\(#\$\{\w+\}-blur\)`\}/g, 'display="none"')
    .replace(/filter\s*:\s*blur\((?:[6-9]|\d{2,})(?:\.\d+)?px\)/g, "display: none");
}

/** Radii above 12px stop at 12px (pills, 999px, stay). */
function capCssRadii(css) {
  return css.replace(/(border-radius\s*:\s*|--aui-radius(?:-lg)?,\s*|radius\s*:\s*)(\d+)px/g, (whole, head, px) => (Number(px) > 12 && Number(px) < 100 ? `${head}12px` : whole));
}

const HEX_ANY = /#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})(?![0-9a-zA-Z_-])/g;
const RGB_ANY = /\brgba?\(\s*(\d{1,3})[\s,]+(\d{1,3})[\s,]+(\d{1,3})\s*(?:[,/]\s*([\d.]+%?))?\s*\)/g;

const HUE = (h) => (h < 15 || h >= 335 ? "destructive" : h < 70 ? "primary" : h < 200 ? "brand-3" : h < 225 ? "primary" : "brand-2");

/**
 * A literal colour on Dahomey's tokens. A pale tint in light mode (or a deep one in dark mode) of a
 * hue is that hue's token at low opacity, so badges keep a soft fill and readable ink.
 */
function tokenFor(rgb, scheme) {
  const { h, s: sat, l } = toHsl(rgb);
  const chroma = (Math.max(rgb.r, rgb.g, rgb.b) - Math.min(rgb.r, rgb.g, rgb.b)) / 255;
  const hue = chroma >= 0.08 && sat >= 0.14;
  if (hue && ((scheme === "light" && l > 0.82) || (scheme === "dark" && l < 0.2))) {
    const a = Math.round(16 * (rgb.alpha ?? 1));
    return `color-mix(in srgb, var(--${HUE(h)}) ${a}%, transparent)`;
  }
  // Dark greys a few steps apart (a card and the bars on it) stay apart.
  const alpha = rgb.alpha ?? 1;
  if (!hue && scheme === "dark" && alpha >= 0.999 && l > 0.05 && l <= 0.32) {
    return `var(--${l <= 0.085 ? "surface-1" : l <= 0.115 ? "surface-2" : l <= 0.15 ? "surface-3" : "border"})`;
  }
  return tokenValue(rgb, scheme);
}

/** Every literal colour of a stylesheet, for one scheme (a stylesheet holds no copy). */
function mapCssColours(css, scheme) {
  return css
    .replace(HEX_ANY, (hex) => {
      const rgb = parseHex(hex);
      return rgb ? (tokenFor(rgb, scheme) ?? hex) : hex;
    })
    .replace(RGB_ANY, (whole, r, g, b, a) => {
      const alpha = a === undefined ? 1 : a.endsWith("%") ? parseFloat(a) / 100 : parseFloat(a);
      return tokenFor({ r: +r, g: +g, b: +b, alpha }, scheme) ?? whole;
    });
}

/** `var(--aui-shadow-x, <shadow>)`: the shadow itself, so its layers can be read. */
function unwrapShadowVars(code) {
  let out = code;
  for (let at = out.indexOf("var(--aui-shadow-"); at >= 0; at = out.indexOf("var(--aui-shadow-", at + 1)) {
    const end = closeParen(out, at + 3);
    const comma = out.indexOf(",", at);
    if (end < 0 || comma < 0 || comma > end) continue;
    out = out.slice(0, at) + out.slice(comma + 1, end).trim() + out.slice(end + 1);
  }
  return out;
}

/**
 * Literal colours on Dahomey's tokens. In the stylesheet each rule maps in the scheme it is drawn for
 * (the light rules, and the `:where(.dark, [data-theme="dark"])` rules); in the markup (SVG attributes),
 * colours map as light ones: the tokens then change with the mode by themselves.
 */
export function themeCss(code) {
  const sheets = [];
  const guarded = code.replace(/(const css = \/\* css \*\/ `)([\s\S]*?)(`;)/g, (whole, head, css, tail) => `${head}__SHEET_${sheets.push(css) - 1}__${tail}`);
  const markup = mapLiterals(guarded, "light");
  return markup.replace(/__SHEET_(\d+)__/g, (_, n) => {
    const darks = [];
    const css = sheets[Number(n)]
      .replace(DARK_KEYFRAMES, (rule) => `__DARK_${darks.push(rule) - 1}__`)
      .replace(DARK_RULE, (rule) => `__DARK_${darks.push(rule) - 1}__`);
    return mapCssColours(css, "light").replace(/__DARK_(\d+)__/g, (__, d) => mapCssColours(darks[Number(d)], "dark"));
  });
}

export function adapt(code) {
  // Shadows first: their layers are split on commas, before colours become color-mix().
  let out = stripShadows(unwrapShadowVars(neutral(code)));
  out = themeCss(out);
  out = flattenSvgGradients(flattenCssGradients(out));
  out = dropGlass(out);
  out = capCssRadii(out);
  out = dropGlowBlobs(out).replace(/floodColor="var\(--foreground\)"/g, 'floodColor="#000000"');
  return mapFonts(out);
}

const DIRS = { component: "components", block: "blocks", illustration: "illustrations", motion: "motion" };

export default {
  id: "affectui",
  prefix: "affectui",
  name: "affectUI",
  homepage: SITE,
  registryUrl: `${SITE}/r/registry.json`,
  updatedAt: "2026-12-07",
  licence: {
    spdx: "MIT",
    copyright: "Copyright (c) 2026 Florian Höller (adfects)",
    url: `${REPO}/blob/${SHA}/LICENSE`,
    thirdParty: [
      `- Source: ${SITE}/components (with its screens, blocks, illustrations and motion), the 75 free items only, read from the public repository ${REPO} at commit ${SHA}.`,
      `- Licence: MIT, LICENSE of the repository (« MIT License  Copyright (c) 2026 Florian Höller (adfects) »); the site's terms state that items marked free are MIT and published there. affectUI Pro items have a paid licence: none is used, fetched or read.`,
      "- Used in: `registry/dahomey/affectui/`, installed into `components/dahomey/affectui/`.",
      "- Changes: each item's stylesheet maps its colours onto Dahomey's tokens in light and dark (so it follows the ten themes), decorative gradients flattened, glows, shadows and blurred backdrops removed, Geist instead of Inter, radii up to 12px, sample names and brands made neutral.",
      "",
      'MIT License. Copyright (c) 2026 Florian Höller (adfects). Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.',
    ].join("\n"),
  },
  theme: false,
  page: {
    route: "affectui",
    title: "affectUI",
    section: "composants",
    icon: "affectui",
    lead: "composants pour produits d'IA et illustrations animées, chacun en un seul fichier avec sa propre feuille de styles. Chaque élément garde son contenu d'exemple et suit le mode clair ou sombre et les thèmes du site.",
  },
  preview: {
    size: "md",
    interactive: true,
    width: 560,
    categorySize: curation.categorySize ?? {},
    categoryWidth: curation.categoryWidth ?? {},
    categoryFrame: curation.categoryFrame ?? {},
    ...(curation.perItem ? { perItem: curation.perItem } : {}),
  },
  // The free items, read from the repository at the pinned commit (never the Pro registry).
  async loadIndex() {
    const items = [];
    for (const [name, kind] of Object.entries(curation.free)) {
      const path = `${DIRS[kind]}/${name}.tsx`;
      items.push({ name, kind, title: name, type: kind === "block" ? "registry:block" : "registry:ui", path });
    }
    return { items };
  },
  skip(entry) {
    if (!curation.free[entry.name]) return "not a free item";
    if (curation.category[entry.name]) return null;
    if (curation.duplicates[entry.name]) return `duplicate: ${curation.duplicates[entry.name]}`;
    return curation.exclude[entry.name] ? null : "not kept after review";
  },
  exclude: curation.exclude,
  async prepare(item) {
    item.description = curation.fr?.[item.name]?.[1] ?? "";
    const content = await fetchText(`${RAW}/${item.path}`, cache);
    item.files = [{ path: `${item.name}.tsx`, type: "registry:ui", content }];
    // Icons are swapped for lucide's (Dahomey's icon set).
    item.dependencies = JSON.stringify(curation.patches?.[item.name] ?? []).includes('lucide-react') ? ["lucide-react"] : [];
    return null;
  },
  categories: curation.categories,
  category: (item) => curation.category[item.name],
  title: (item) => curation.fr?.[item.name]?.[0] ?? item.name,
  describe: (d) => d,
  rel: (file) => file.path,
  transformFile(code, { item }) {
    if (!item) return code;
    let out = adapt(code);
    for (const [from, to] of curation.patches?.[item.name] ?? []) {
      if (!out.includes(from)) throw new Error(`patch for ${item.name} no longer applies: ${from.slice(0, 80)}`);
      out = out.split(from).join(to);
    }
    return out;
  },
  exportName: (item) => curation.exportName?.[item.name],
  // Items that need data show the usage example of their docs (scripts/import-registry/demos/affectui/).
  demo: async () => null,
  reportNotes: [
    `Read from ${REPO} at commit ${SHA}: the 75 items llms.txt marks « Free »; licence MIT (LICENSE of the repository, « Copyright (c) 2026 Florian Höller (adfects) »).`,
    "No affectUI Pro item was listed, fetched or read; the « -clean » style files of the repository are not imported.",
    "Each stylesheet's colours map onto Dahomey's tokens in their own scheme (light rules, and the :where(.dark, [data-theme=dark]) rules); gradients flattened, glows, shadows and backdrops removed.",
  ],
};
