// GetUrUI (https://geturui.com): animated React components, blocks, examples and charts. Only its
// free library is read, from the public shadcn registry of the `@geturui` namespace
// (https://geturui.com/r/registry.json and https://geturui.com/r/<name>.json). The Pro library
// (`@geturui-pro`, another registry behind a licence key) is never requested.
//
// - Licence: the free library is MIT (https://geturui.com/legal/license, « MIT License
//   Copyright (c) 2026 geturui.com »; every free item also ships that text as LICENSE-geturui.md).
//   The repository is private: provenance is the registry itself, each JSON hashed in
//   geturui.provenance.json on the day it was read.
// - Listed: the blocks, the composed examples (cards) and the charts Dahomey does not already have
//   (geturui.curation.json, `include`). GetUrUI's primitives (button, field, switch, popover…) are
//   twins of Dahomey's: they install with the items that import them, unlisted.
// - GetUrUI draws with its own token classes (`bg-surface`, `text-ink`, `bg-volt`…): they become
//   Dahomey's (surfaces, foreground, primary, brand-2/3), so every item follows the mode and the ten
//   themes. Its theme item (app/geturui.css) is not installed. Shadows, glows, glass and gradient
//   fills go (house style); radii top out at 12px; Bricolage display type becomes Geist.
// - Sample names, companies and products are made neutral (curation `names`).
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { mapTheme, tidyClassStrings, mapFonts } from "../lib/theme.mjs";
import { flattenGradients, flattenSvgGradients, keepNeutrals, mapShapes } from "./beui.mjs";

const HOME = "https://geturui.com";
const SITE = `${HOME}/r`;
const LICENCE_URL = `${HOME}/legal/license`;
const here = dirname(fileURLToPath(import.meta.url));
const curation = JSON.parse(readFileSync(join(here, "geturui.curation.json"), "utf8"));
const included = new Set(Object.keys(curation.include));

// ------------------------------------------------------------------ tokens

// GetUrUI's easing curves, written out (a class cannot read a variable the project does not define).
const SPRING = "linear(0,.009,.035_2.1%,.141,.281_6.7%,.723_12.9%,.938_16.7%,1.017,1.077,1.121,1.149_24.3%,1.159,1.163,1.161,1.154_29.9%,1.129_32.8%,1.051_39.6%,1.017_43.1%,.991,.977_51%,.974_53.8%,.975_57.1%,.997_69.8%,1.003_76.9%,1.004_83.8%,1)";
const SPRING_SOFT = "linear(0,.06,.22_8%,.6_20%,.86_31%,1.01_43%,1.04_52%,1.02_64%,1)";
const EASE_OUT = "cubic-bezier(.22,1,.36,1)";
const FOCUS = "0_0_0_2px_var(--background),0_0_0_4px_var(--ring)";

/** GetUrUI token → Dahomey token (class suffix). Soft tints are the colour at 12%. */
const TOKENS = {
  "surface-raised": "surface-2",
  "surface-sunken": "background",
  "surface-hover": "foreground/5",
  surface: "surface-1",
  "border-strong": "foreground/30",
  border: "border",
  "ink-muted": "muted-foreground",
  "ink-subtle": "muted-foreground",
  ink: "foreground",
  "on-volt": "primary-foreground",
  "volt-soft": "primary/12",
  "volt-ink": "primary",
  volt: "primary",
  "on-ember": "primary-foreground",
  "ember-soft": "brand-2/12",
  "ember-ink": "brand-2",
  ember: "brand-2",
  "success-soft": "brand-3/12",
  success: "brand-3",
  "warning-soft": "primary/12",
  warning: "primary",
  "danger-soft": "destructive/12",
  danger: "destructive",
  "info-soft": "brand-2/12",
  info: "brand-2",
  glass: "surface-2",
  scrim: "background/70",
  bg: "background",
};
/** CSS variables of the same tokens, for inline styles and SVG attributes. */
const VARS = {
  "surface-raised": "var(--surface-2)",
  "surface-sunken": "var(--background)",
  "surface-hover": "color-mix(in srgb, var(--foreground) 5%, transparent)",
  surface: "var(--surface-1)",
  "border-strong": "color-mix(in srgb, var(--foreground) 30%, transparent)",
  border: "var(--border)",
  "ink-muted": "var(--muted-foreground)",
  "ink-subtle": "var(--muted-foreground)",
  ink: "var(--foreground)",
  "on-volt": "var(--primary-foreground)",
  "volt-soft": "color-mix(in srgb, var(--primary) 12%, transparent)",
  "volt-ink": "var(--primary)",
  volt: "var(--primary)",
  "on-ember": "var(--primary-foreground)",
  "ember-soft": "color-mix(in srgb, var(--brand-2) 12%, transparent)",
  "ember-ink": "var(--brand-2)",
  ember: "var(--brand-2)",
  "success-soft": "color-mix(in srgb, var(--brand-3) 12%, transparent)",
  success: "var(--brand-3)",
  "warning-soft": "color-mix(in srgb, var(--primary) 12%, transparent)",
  warning: "var(--primary)",
  "danger-soft": "color-mix(in srgb, var(--destructive) 12%, transparent)",
  danger: "var(--destructive)",
  "info-soft": "color-mix(in srgb, var(--brand-2) 12%, transparent)",
  info: "var(--brand-2)",
  glass: "var(--surface-2)",
  scrim: "color-mix(in srgb, var(--background) 70%, transparent)",
  bg: "var(--background)",
};
const UTIL = "bg|text|border(?:-[trblxyse])?|fill|stroke|ring|ring-offset|outline|divide|from|via|to|decoration|caret|accent|placeholder";
const NAMES = Object.keys(TOKENS).sort((a, b) => b.length - a.length).join("|");
const CLASS_RE = new RegExp(`(?<![\\w-])((?:[\\w-]+:|\\[[^\\]\\s]+\\]:)*)(!?)(${UTIL})-(${NAMES})(?:\\/(\\d{1,3}|\\[[^\\]\\s]+\\]))?(?![\\w-])`, "g");

/** Joins the token's own opacity (12% tints) with the class's. */
function withAlpha(token, alpha) {
  if (!alpha) return token;
  const [name, own] = token.split("/");
  if (!own) return `${name}/${alpha}`;
  const a = (Number(own) * Number(alpha)) / 100;
  return Number.isFinite(a) ? `${name}/${Math.max(1, Math.round(a))}` : token;
}

export function mapGeturuiTokens(code) {
  let out = code;
  // Focus ring: Dahomey's ring colour, offset from the element.
  // As an outline (it never collides with the item's own rings or shadows).
  out = out.replace(/(?<![\w-])((?:[\w-]+:)*)shadow-\[var\(--focus-ring\)\]/g, (_, v) => `${v}outline-solid ${v}outline-2 ${v}outline-offset-2 ${v}outline-ring`);
  out = out.replace(/var\(--focus-ring\)/g, FOCUS.replace(/_/g, " "));
  out = out.replace(CLASS_RE, (whole, variants, bang, util, name, alpha) => `${variants}${bang}${util}-${withAlpha(TOKENS[name], alpha)}`);
  // Inside a class's arbitrary value (`shadow-[0_0_0_3px_var(--volt-soft)]`) spaces are underscores.
  out = out.replace(/var\(--(?:color-)?([\w-]+)\)/g, (whole, name, at, all) => {
    const value = VARS[name];
    if (!value) return whole;
    const before = all.slice(Math.max(0, at - 120), at);
    const inClass = /\[[^\s"'`\]]*$/.test(before);
    return inClass ? value.replace(/ /g, "_") : value;
  });
  // Bare tokens (`shades = ["bg-ink", …]` are classes too, handled above); colour names in a palette string.
  out = out
    // Motion: GetUrUI's easings and keyframes.
    .replace(/(?<![\w-])((?:[\w-]+:)*)ease-spring-soft(?![\w-])/g, `$1ease-[${SPRING_SOFT}]`)
    .replace(/(?<![\w-])((?:[\w-]+:)*)ease-spring(?![\w-])/g, `$1ease-[${SPRING}]`)
    .replace(/(?<![\w-])((?:[\w-]+:)*)ease-out-expo(?![\w-])/g, `$1ease-[${EASE_OUT}]`)
    .replace(/var\(--ease-spring-soft\)/g, SPRING_SOFT.replace(/_/g, " "))
    .replace(/var\(--ease-spring\)/g, SPRING.replace(/_/g, " "))
    .replace(/var\(--ease-out\)/g, EASE_OUT)
    .replace(/(?<![\w-])((?:[\w-]+:)*)animate-spin-slow(?![\w-])/g, "$1animate-[spin_2.4s_linear_infinite]")
    // A live dot pulses (no expanding halo).
    .replace(/(?<![\w-])((?:[\w-]+:)*)animate-pulse-dot(?![\w-])/g, "$1animate-pulse")
    .replace(/(?<![\w-])((?:[\w-]+:)*)animate-marquee(?![\w-])/g, "$1animate-[gu-marquee_var(--marquee-duration,40s)_linear_infinite]")
    // Shapes: GetUrUI's radii (6/10/14/20/28) onto Dahomey's (6/8/12).
    .replace(/(?<![\w-])((?:[\w-]+:)*rounded(?:-[trblse]{1,2})?)-xs(?![\w-])/g, "$1-sm")
    .replace(/(?<![\w-])((?:[\w-]+:)*rounded(?:-[trblse]{1,2})?)-pill(?![\w-])/g, "$1-full")
    // Neutral elevation: a hairline ring (GetUrUI's own shadows carry one); the drop shadow and glow go.
    .replace(/(?<![\w-])((?:[\w-]+:)*)shadow-(?:md|lg)(?![\w/-])/g, "$1ring-1 $1ring-border")
    .replace(/(?<![\w-])(?:[\w-]+:)*shadow-glow(?![\w-])/g, "")
    // Display type (Bricolage Grotesque) is Geist, the page's font.
    .replace(/(?<![\w-])((?:[\w-]+:)*)font-display(?![\w-])/g, "$1font-sans")
    // Utilities of GetUrUI's stylesheet: glass is a raised surface, the stage a flat surface, fade-x a mask.
    .replace(/(["'`])([^"'`\n]*)\1/g, (whole, q, body) => {
      if (!/(?<![\w-])(?:glass|stage|dot-grid|fade-x|shimmer-text)(?![\w-])/.test(body) || !/(?<![\w-])(?:flex|grid|absolute|relative|inline|rounded|p[xy]?-\d|h-|w-|text-|bg-|inset|overflow|items-)/.test(body)) return whole;
      const next = body
        .replace(/(?<![\w-])glass(?![\w-])/g, "bg-surface-2")
        .replace(/(?<![\w-])(?:stage|dot-grid)(?![\w-])/g, "bg-surface-1")
        .replace(/(?<![\w-])fade-x(?![\w-])/g, "[mask-image:linear-gradient(90deg,transparent,#000_10%,#000_90%,transparent)]")
        .replace(/(?<![\w-])shimmer-text(?![\w-])/g, "text-muted-foreground animate-pulse");
      return `${q}${next}${q}`;
    });
  return out;
}

// ------------------------------------------------------------------ sample content

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** Neutral names, companies and products in visible copy (curation `names`, whole words). */
function neutralNames(code) {
  let out = code;
  for (const [from, to] of curation.rawNames ?? []) out = out.split(from).join(to);
  for (const [from, to] of curation.names ?? []) out = out.replace(new RegExp(`(?<![\\w@/.-])${escape(from)}(?![\\w-])`, "g"), to);
  return out;
}

/** An area that fades out under its line (stops written as styles) becomes one flat tint. */
const flatStops = (code) => code.replace(/<linearGradient\b[\s\S]*?<\/linearGradient>/g, (block) => block.replace(/stopOpacity: [\d.]+/g, "stopOpacity: 0.14"));

/** Tokens, shapes and gradients, then Dahomey's theme mapping (as beUI). Copy such as « #842 » is not a colour. */
function themeFile(code, item, rel) {
  let out = mapShapes(mapGeturuiTokens(code));
  if (!curation.keepGradients?.includes(item?.name)) out = flatStops(flattenSvgGradients(flattenGradients(out)));
  out = out.replace(/#(\d{3,8})(?![0-9a-zA-Z_-])/g, (whole, digits) => (/^0+$/.test(digits) ? whole : `HASHNUM${digits}HASHNUM`));
  out = keepNeutrals(out, (c) => mapTheme(c, { scheme: "dark", file: rel }));
  out = out.replace(/HASHNUM(\d+)HASHNUM/g, "#$1");
  // A brand colour as text reads at 4.5:1 only lifted towards the text colour (as Dahomey's own buttons do).
  out = out.replace(/(?<![\w-])((?:[\w-]+:)*)text-(primary|brand-2|brand-3|destructive)(?![\w-])(?:\/(\d+))?/g, (_, v, t, a) => `${v}text-[color-mix(in_srgb,var(--${t})_70%,var(--foreground))]${a ? `/${a}` : ""}`);
  out = tidyClassStrings(mapFonts(out));
  out = neutralNames(out);
  out = out.replace(/\binterface (\w+)(<[^>{]*>)?\s+extends\s+([^{]+?)\s*\{\s*\}/g, (_, name, params, base) => `type ${name}${params ?? ""} = ${base.split(/,(?![^<]*>)/).map((b) => b.trim()).join(" & ")};`);
  out = out.replace(/<main(?=[\s>])/g, "<section").replace(/<\/main>/g, "</section>");
  for (const [from, to] of curation.filePatches?.[rel] ?? []) {
    if (!out.includes(from)) throw new Error(`${rel}: patch no longer applies (${from.slice(0, 60)}…)`);
    out = out.split(from).join(to);
  }
  return out;
}

// ------------------------------------------------------------------ the source

/** Every item a listed item installs, through GetUrUI's registry dependencies. */
function neededBy(index) {
  const byName = new Map(index.items.map((i) => [i.name, i]));
  const needed = new Set();
  const queue = [...included];
  while (queue.length) {
    const name = queue.shift();
    if (needed.has(name)) continue;
    const entry = byName.get(name);
    if (!entry) throw new Error(`${name}: not in GetUrUI's free registry`);
    needed.add(name);
    for (const dep of entry.registryDependencies ?? []) queue.push(dep.replace(/^@geturui\//, ""));
  }
  return needed;
}

const LICENCE_TEXT = [
  "MIT License",
  "",
  "Copyright (c) 2026 geturui.com",
  "",
  'Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:',
  "",
  "The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.",
  "",
  'THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.',
];

export default {
  id: "geturui",
  prefix: "geturui",
  name: "GetUrUI",
  homepage: HOME,
  registryUrl: `${SITE}/registry.json`,
  itemUrl: (name) => `${SITE}/${name}.json`,
  namespace: "@geturui",
  sourceUrls: [`${SITE}/`],
  updatedAt: "2026-12-07",
  licence: {
    spdx: "MIT",
    copyright: "Copyright (c) 2026 geturui.com",
    url: LICENCE_URL,
    thirdParty: [
      `- Source: ${HOME}, the free GetUrUI library, read from its public shadcn registry (namespace \`@geturui\`, ${SITE}/registry.json and ${SITE}/<name>.json) on 7 December 2026; the SHA-256 of every JSON read is kept in \`scripts/import-registry/sources/geturui.provenance.json\`. The Pro library (\`@geturui-pro\`) was not read.`,
      `- Licence: MIT for the free library (${LICENCE_URL}, « Free items: MIT »; each free item ships the same text as LICENSE-geturui.md).`,
      "- Used in: `registry/dahomey/geturui/`, installed into `components/dahomey/geturui/`: page blocks, composed examples (cards, menus, settings) and charts, with the GetUrUI primitives they import.",
      "- Changes: Dahomey paths and colour tokens (GetUrUI's token classes and its theme stylesheet are not used), radii 6/8/12, no drop shadows, glows, glass or gradient fills, Geist instead of Bricolage Grotesque, neutral sample names and content.",
      "",
      "```",
      ...LICENCE_TEXT,
      "```",
    ].join("\n"),
  },
  theme: false,
  page: {
    route: "geturui",
    title: "GetUrUI",
    section: "composants",
    icon: "geturui",
    lead: "la bibliothèque libre de GetUrUI : blocs de page, cartes d'application composées (articles, avis, messagerie, réglages, tableaux de bord) et graphiques, tous animés au ressort. Chaque élément arrive avec son contenu d'exemple et s'installe avec les primitives qu'il utilise.",
  },
  preview: {
    size: "md",
    interactive: true,
    categorySize: curation.categorySize,
    categoryWidth: curation.categoryWidth,
    categoryFrame: curation.categoryFrame,
  },
  categories: curation.categories,
  category: (item) => curation.include[item.name] ?? "primitives",
  listed: (item) => included.has(item.name),
  rel: (file) => (file.target ?? file.path).replace(/^components\//, ""),
  title: (item) => curation.fr?.[item.name]?.[0] ?? item.title ?? item.name,
  describe: (d) => d,
  exportName: (item) => curation.exports?.[item.name],

  onIndex(index) {
    this._needed = neededBy(index);
  },

  skip(entry) {
    if (entry.name === "theme") return "GetUrUI's token stylesheet: its tokens are rewritten onto Dahomey's in each file";
    if (included.has(entry.name) || this._needed?.has(entry.name)) return null;
    if (curation.excluded?.[entry.name]) return curation.excluded[entry.name];
    if (curation.duplicates?.[entry.name]) return `duplicate: ${curation.duplicates[entry.name]}`;
    throw new Error(`${entry.name}: no decision in geturui.curation.json`);
  },

  // The licence file each item ships goes (the notice is in every file's header and in THIRD_PARTY.md).
  prepare(item) {
    if (item.meta?.tier && item.meta.tier !== "free") return `not a free item (tier ${item.meta.tier})`;
    item.files = item.files.filter((f) => !/LICENSE[^/]*\.md$/.test(f.path));
    if (curation.fr?.[item.name]?.[1]) item.description = curation.fr[item.name][1];
    // The marquee's keyframes, which GetUrUI's stylesheet defines, travel with it.
    if (item.name === "marquee") item.css = { "@keyframes gu-marquee": { to: { transform: "translateX(calc(-50% - 0.5rem))" } } };
    return null;
  },

  transformSource: (code) => code,
  transformFile: (code, { item, rel }) => themeFile(code, item, rel),

  async demo(item) {
    if (!included.has(item.name)) return null;
    const own = curation.demos?.[item.name];
    if (own) return own.join("\n");
    return null;
  },

  reportNotes: [
    `Read from GetUrUI's free registry ${SITE}/registry.json and ${SITE}/<name>.json (namespace @geturui); hashes in geturui.provenance.json. Nothing of @geturui-pro was requested.`,
    "Listed: blocks, composed examples and charts Dahomey does not already have. GetUrUI's primitives install with them, unlisted: Dahomey already ships each of them.",
    "Tokens: surface → surface-1, surface-raised → surface-2, surface-sunken → background, ink → foreground, ink-muted/subtle → muted-foreground, volt → primary, ember → brand-2, success → brand-3, warning → primary, danger → destructive, info → brand-2, soft tints at 12%.",
  ],
};
