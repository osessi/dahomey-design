// Klar (https://klar.run): 145 React charts drawn by hand in plain SVG (no chart library), and
// 12 example dashboards. Read from its shadcn registry (https://klar.run/r/registry.json and
// https://klar.run/r/<name>.json, built from the repository at the commit pinned below; the files
// match the repository's at that commit, imports aside) and, for the sample scenes the site shows
// each chart in (src/pages/charts/advanced and src/pages/charts/specimens), from the repository.
//
// - Licence: MIT, LICENSE of github.com/klar-run/klar (« Copyright (c) 2026 The Klar authors »).
// - Listed: every chart Dahomey does not already have (klar.curation.json `duplicates`: the same
//   chart type with the same function in Chartory, Evil Charts or Dahomey's own charts), each in
//   the scene klar.run draws it in, and the 12 dashboards. The chart kit (scales, axes, readouts,
//   export) installs with them.
// - Klar draws with its own tokens (`text-fg-3`, `bg-surface-2`, `var(--blue)`…), scoped to `.klar`:
//   they become Dahomey's (foreground, surfaces, primary, brand-2/3, destructive), so every chart
//   follows the mode and the ten themes. Klar's theme stylesheet (npm `klar-charts/theme.css`) is not
//   used; its few utilities (hatch, dot grid, tabular numbers, grow animations) travel as the
//   `klar-theme` item's css, prefixed `klar-`. Shadows, glows and gradient fills go; Inter becomes Geist.
// - Brand marks (GitHub, Slack) become lucide icons; sample tickers and companies that echo real
//   ones, crypto assets and platform names are made neutral.
import { readFileSync } from "node:fs";
import { dirname, join, posix } from "node:path";
import { fileURLToPath } from "node:url";
import { fetchText } from "../lib/fetch.mjs";
import { noticeLines } from "../lib/header.mjs";
import { mapFonts, mapTheme, tidyClassStrings } from "../lib/theme.mjs";
import { flattenGradients, flattenSvgGradients, keepNeutrals } from "./beui.mjs";

const SHA = "dff08d840daea53565561d2e24064b7cbd1498f4";
const REPO = "https://github.com/klar-run/klar";
const RAW = `https://raw.githubusercontent.com/klar-run/klar/${SHA}`;
const HOME = "https://klar.run";
const SITE = `${HOME}/r`;
const here = dirname(fileURLToPath(import.meta.url));
const cache = join(here, "../.cache/klar/text");
const curation = JSON.parse(readFileSync(join(here, "klar.curation.json"), "utf8"));

// ------------------------------------------------------------------ tokens

const mix = (a, pa, b) => `color-mix(in srgb, var(--${a}) ${pa}%, ${b === "transparent" ? "transparent" : `var(--${b})`})`;
/** Klar token → a Dahomey value. Plain tokens become token classes; the others arbitrary values. */
export const KLAR_TOKENS = {
  outer: "var(--background)",
  frame: "var(--background)",
  panel: "var(--surface-1)",
  "surface-4": "var(--surface-3)",
  "surface-3": "var(--surface-3)",
  "surface-2": "var(--surface-2)",
  surface: "var(--surface-1)",
  "border-strong": "var(--input)",
  border: "var(--border)",
  "fg-4": mix("muted-foreground", 60, "transparent"),
  "fg-3": "var(--muted-foreground)",
  "fg-2": mix("foreground", 78, "transparent"),
  fg: "var(--foreground)",
  "invert-fg": "var(--background)",
  invert: "var(--foreground)",
  "accent-fg": "var(--primary-foreground)",
  accent: "var(--primary)",
  blue: "var(--primary)",
  violet: "var(--brand-2)",
  teal: "var(--brand-3)",
  green: "var(--brand-3)",
  red: "var(--destructive)",
  orange: mix("primary", 55, "foreground"),
  amber: mix("primary", 45, "brand-3"),
  lime: mix("brand-3", 60, "foreground"),
  pink: mix("brand-2", 55, "destructive"),
  sky: mix("brand-2", 50, "brand-3"),
  hatch: mix("foreground", 8, "transparent"),
  dots: mix("foreground", 10, "transparent"),
};
const CLASS_OF = (value) => {
  const plain = value.match(/^var\(--([\w-]+)\)$/);
  if (plain) return plain[1];
  const fade = value.match(/^color-mix\(in srgb, var\(--([\w-]+)\) (\d+)%, transparent\)$/);
  if (fade) return `${fade[1]}/${fade[2]}`;
  return `[${value.replace(/ /g, "_")}]`;
};
const UTIL = "bg|text|border(?:-[trblxyse])?|fill|stroke|ring|ring-offset|outline|divide|from|via|to|decoration|caret|accent|placeholder";
const NAMES = Object.keys(KLAR_TOKENS).filter((k) => k !== "hatch" && k !== "dots").sort((a, b) => b.length - a.length).join("|");
const CLASS_RE = new RegExp(`(?<![\\w-])((?:[\\w-]+:|\\[[^\\]\\s]+\\]:)*)(!?)(${UTIL})-(${NAMES})(?:\\/(\\d{1,3}|\\[[^\\]\\s]+\\]))?(?![\\w-])`, "g");

function withAlpha(cls, alpha) {
  if (!alpha) return cls;
  if (cls.startsWith("[")) return `${cls}/${alpha}`;
  const [name, own] = cls.split("/");
  if (!own) return `${name}/${alpha}`;
  return `${name}/${Math.max(1, Math.round((Number(own) * Number(alpha)) / 100))}`;
}

export function mapKlarTokens(code) {
  let out = code;
  out = out.replace(CLASS_RE, (whole, variants, bang, util, name, alpha) => `${variants}${bang}${util}-${withAlpha(CLASS_OF(KLAR_TOKENS[name]), alpha)}`);
  out = out.replace(/var\(--([\w-]+)\)/g, (whole, name, at, all) => {
    const value = KLAR_TOKENS[name];
    if (!value) return whole;
    const before = all.slice(Math.max(0, at - 120), at);
    return /\[[^\s"'`\]]*$/.test(before) ? value.replace(/ /g, "_") : value;
  });
  // `color-mix(in oklab, …)` of Klar keeps working on the mapped values.
  return out
    // Elevation: Dahomey separates surfaces by tint. Popovers keep a hairline.
    .replace(/(?<![\w-])(?:[\w-]+:)*shadow-(?:card|btn)(?![\w-])/g, "")
    .replace(/(?<![\w-])((?:[\w-]+:)*)shadow-pop(?![\w-])/g, "$1ring-1 $1ring-border")
    // Drop shadows written as values go too (hairline rings, 0 0 0 Npx, stay).
    .replace(/(?<![\w-])(?:[\w-]+:)*shadow-\[(?!0_0_0_)(?!inset_[\d.]+px_0_0_)[^\]\s]*\](?![\w-])/g, "")
    .replace(/var\(--shadow-(?:card|btn)\)/g, "none")
    .replace(/var\(--shadow-pop\)/g, "0 0 0 1px var(--border)")
    // Klar's stylesheet utilities, prefixed (they travel with klar-theme): only in class lists
    // (a string of several classes), never a lone word (`color: 'hatch'` is a value) or an identifier.
    .replace(/(["'`])([^"'`\n]*)\1/g, (whole, q, body) => {
      if (!/\s/.test(body.trim()) || !/(?<![\w-])(?:hatch|dot-grid|num|scrollbar-none|scroll-thin)(?![\w-])/.test(body)) return whole;
      if (!/(?<![\w-])(?:flex|grid|inline|block|absolute|relative|text-|bg-|rounded|p[xytrbl]?-|m[xytrbl]?-|h-|w-|size-|font-|items-|gap-|border|tabular|leading-|tracking-|overflow|shrink|truncate|fill-|stroke-|opacity-|transition)/.test(body)) return whole;
      return `${q}${body.replace(/(?<![\w-])((?:[\w-]+:)*)(hatch|dot-grid|num|scrollbar-none|scroll-thin)(?![\w-])/g, "$1klar-$2")}${q}`;
    })
    .replace(/(className=\{?\s*["'`]|cn\(\s*["'`])((?:[\w-]+:)*)(num|hatch|dot-grid|scroll-thin|scrollbar-none)(?=[\s"'`])/g, "$1$2klar-$3")
    .replace(/(&&\s*)(["'`])(hatch|dot-grid|num)\2/g, "$1$2klar-$3$2")
    .replace(/(?<![\w-])anim-(grow-y|grow-x|fade)(?![\w-])/g, "klar-$1")
    .replace(/animate-\[(rise|grow-y|grow-x|fade)_/g, "animate-[klar-$1_")
    // A live dot pulses in opacity (no expanding halo).
    .replace(/animate-\[pulse-dot_[^\]\s]*\]/g, "animate-pulse")
    .replace(/(['"`])pulse-dot (\d)/g, "$1klar-pulse $2")
    // House style: no glass behind tooltips and legends, no glow or tinted halo around a dot.
    .replace(/(?<![\w-])(?:[\w-]+:)*backdrop-(?:blur|saturate)(?:-(?:\[[^\]\s]*\]|[\w]+))?(?![\w-])/g, "")
    .replace(/(\bbackdropFilter\s*:\s*)(["'`])[^"'`]*\2/g, '$1"none"')
    .replace(/(?<![\w-])(?:[\w-]+:)*shadow-\[0_0_(?!0_)[^\]\s]*\]/g, "")
    .replace(/(?<![\w-])(?:[\w-]+:)*shadow-\[0_0_0_[\d.]+px_color-mix\([^\]\s]*transparent\)\]/g, "")
    .replace(/(\bboxShadow\s*:\s*`)0 0 0 [\d.]+px color-mix\([^`]*transparent\)`/g, "$1none`");
}

/** Klar's stylesheet utilities and keyframes, on Dahomey's tokens (the `klar-theme` item's css and styles/klar.css). */
export const KLAR_CSS = {
  "@utility klar-hatch": { "background-image": `repeating-linear-gradient(-45deg, ${KLAR_TOKENS.hatch} 0 1.5px, transparent 1.5px 7px)` },
  "@utility klar-dot-grid": { "background-image": `radial-gradient(${KLAR_TOKENS.dots} 1px, transparent 1.2px)`, "background-size": "6px 6px" },
  "@utility klar-num": { "font-variant-numeric": "tabular-nums", "letter-spacing": "-0.02em" },
  "@utility klar-scrollbar-none": { "scrollbar-width": "none", "&::-webkit-scrollbar": { display: "none" } },
  "@utility klar-scroll-thin": { "scrollbar-width": "thin", "scrollbar-color": "var(--input) transparent" },
  "@keyframes klar-rise": { from: { opacity: "0", transform: "translateY(6px)" }, to: { opacity: "1", transform: "none" } },
  "@keyframes klar-grow-y": { from: { transform: "scaleY(0)" }, to: { transform: "scaleY(1)" } },
  "@keyframes klar-grow-x": { from: { transform: "scaleX(0)" }, to: { transform: "scaleX(1)" } },
  "@keyframes klar-fade": { from: { opacity: "0" }, to: { opacity: "1" } },
  "@keyframes klar-pulse": { "0%, 100%": { opacity: "1" }, "50%": { opacity: "0.45" } },
  "@utility klar-grow-y": { "transform-origin": "bottom", animation: "klar-grow-y 700ms cubic-bezier(0.2, 0.8, 0.2, 1) both" },
  "@utility klar-grow-x": { "transform-origin": "left", animation: "klar-grow-x 800ms cubic-bezier(0.2, 0.8, 0.2, 1) both" },
  "@utility klar-fade": { animation: "klar-fade 400ms ease-out both" },
};

/** The same rules as a stylesheet, for the site (styles/klar.css). */
export function klarStylesheet() {
  const decl = (obj, pad) => Object.entries(obj).map(([k, v]) => (typeof v === "object" ? `${pad}${k} {\n${decl(v, `${pad}  `)}${pad}}\n` : `${pad}${k}: ${v};\n`)).join("");
  const body = Object.entries(KLAR_CSS).map(([k, v]) => `${k} {\n${decl(v, "  ")}}\n`).join("\n");
  return `/*\n * Klar's chart utilities and motion, on Dahomey's tokens (each klar-* item installs them with klar-theme), from Klar (https://klar.run).\n * Copyright (c) 2026 The Klar authors. MIT licence. Generated by scripts/import-registry/sources/klar.mjs. See THIRD_PARTY.md.\n */\n${body}\n@media (prefers-reduced-motion: reduce) {\n  .klar-grow-y,\n  .klar-grow-x,\n  .klar-fade {\n    animation: none;\n  }\n}\n`;
}


/** Klar's canvas charts read colours by token name (`'--blue'`): Dahomey resolves them to its own. */
const TOKEN_COLOR = (tokens) => `/* Resolves the colour names Klar's canvas charts ask for ('--blue', '--surface'…) to Dahomey's
   tokens, as the browser computes them inside the chart (any mode or theme), as an rgba() string. */
const TOKENS: Record<string, string> = ${JSON.stringify(Object.fromEntries(Object.entries(tokens).map(([k, v]) => [`--${k}`, v])), null, 2)}

let ctx: CanvasRenderingContext2D | null = null

export function tokenColor(el: Element, name: string): string {
  const probe = document.createElement('span')
  probe.style.color = TOKENS[name] ?? \`var(\${name})\`
  el.appendChild(probe)
  const css = getComputedStyle(probe).color
  probe.remove()
  if (!ctx) {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 1
    ctx = canvas.getContext('2d', { willReadFrequently: true })
  }
  if (!ctx) return css
  ctx.clearRect(0, 0, 1, 1)
  ctx.fillStyle = css
  ctx.fillRect(0, 0, 1, 1)
  const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data
  return \`rgba(\${r}, \${g}, \${b}, \${(a / 255).toFixed(3)})\`
}
`;

// ------------------------------------------------------------------ sample content

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const PLACES = ["Abomey", "Allada", "Bohicon", "Comè", "Dassa", "Djougou", "Ganvié", "Kandi", "Kétou", "Lokossa", "Natitingou", "Ouidah", "Parakou", "Pobè", "Savalou", "Savè", "Tanguiéta", "Malanville", "Aplahoué", "Covè"];
const TRADES = ["Semi", "Systèmes", "Logiciels", "Réseaux", "Médias", "Mobilité", "Santé", "Banque", "Assurance", "Industries", "Énergie", "Eau", "Immobilier", "Matériaux", "Distribution", "Transports"];
/** The market map's index (names that echo real listed companies) becomes a neutral, fictional one. */
function neutralIndex(code) {
  let n = 0;
  const used = new Set();
  const swap = new Map();
  const out = code.replace(/(const SECTORS[\s\S]*?\n\]\n)/, (block) =>
    block.replace(/\['([A-Z]{3,5})', '([^']+)', ([\d.e]+)\]/g, (whole, ticker, name, cap) => {
      const place = PLACES[n % PLACES.length];
      const trade = TRADES[(Math.floor(n / PLACES.length) * 7 + (n % 3)) % TRADES.length];
      n++;
      let t = (place.normalize("NFD").replace(/[^A-Za-z]/g, "").slice(0, 3) + trade.normalize("NFD").replace(/[^A-Za-z]/g, "")[0]).toUpperCase();
      while (used.has(t)) t = t.slice(0, 3) + String.fromCharCode(t.charCodeAt(3) + 1);
      used.add(t);
      swap.set(ticker, t);
      return `['${t}', '${place} ${trade}', ${cap}]`;
    }),
  );
  return out.replace(/ticker === '([A-Z]{3,5})'/g, (whole, t) => (swap.has(t) ? `ticker === '${swap.get(t)}'` : whole));
}

/** Sample people get neutral names: each « First Last » pair, then first names on their own (axis labels, avatars). */
function neutralPeople(code) {
  const { first, last, pairs } = curation.people ?? { first: {}, last: {}, pairs: [] };
  let out = code;
  for (const pair of pairs) {
    const [f, l] = pair.split(" ");
    out = out.replace(new RegExp(`(?<![\\w-])${escape(pair)}(?![\\w-])`, "g"), `${first[f]} ${last[l]}`);
  }
  for (const [f, to] of Object.entries(first)) out = out.replace(new RegExp(`(?<=["'\`>\\s(])${escape(f)}(?=["'\`<\\s,.·)])`, "g"), to);
  return out.replace(/\bDr\. Okafor\b/g, "Dr. Adjovi").replace(/\bOkafor's\b/g, "Adjovi's");
}

function neutral(code, rel) {
  let out = neutralPeople(code);
  if (/specimens\/advanced\/finance-data\.ts$/.test(rel)) out = neutralIndex(out);
  for (const [from, to] of curation.raw ?? []) out = out.split(from).join(to);
  for (const [from, to] of curation.names ?? []) out = out.replace(new RegExp(`(?<![\\w@/.-])${escape(from)}(?![\\w-])`, "g"), to);
  for (const [from, to] of curation.filePatches?.[rel] ?? []) {
    if (!out.includes(from)) throw new Error(`${rel}: patch no longer applies (${from.slice(0, 60)}…)`);
    out = out.split(from).join(to);
  }
  return out;
}

/** An area that fades out under its line becomes one flat tint (stops written as attributes or styles). */
const flatStops = (code) =>
  code.replace(/<linearGradient\b[\s\S]*?<\/linearGradient>/g, (block) => {
    const first = block.match(/stopOpacity(?:=\{|: |=")([\d.]+)/)?.[1];
    if (!first) return block;
    const flat = Math.min(Number(first), 0.18);
    return block.replace(/stopOpacity=\{[\d.]+\}/g, `stopOpacity={${flat}}`).replace(/stopOpacity: [\d.]+/g, `stopOpacity: ${flat}`).replace(/stopOpacity="[\d.]+"/g, `stopOpacity="${flat}"`);
  });

/** Klar's brand marks (GitHub, Slack) are not shipped: neutral lucide icons stand in, under neutral names. */
const BRANDS = `import { GitBranch, MessagesSquare } from 'lucide-react'

/* Klar drew two brand marks here; Dahomey ships neutral lucide icons in their place. */
export const RepoMark = GitBranch
export const ChatMark = MessagesSquare
`;

/**
 * House style: no glow. Shapes drawn through a blur filter (a lit petal, a halo under a radar blob, a
 * soft shadow) are not drawn; blurred round blobs behind a card go; a fill that fades from a tint to
 * its colour is the colour.
 */
/** A CSS linear or radial gradient used as a fill becomes its first colour (masks and repeating hatches stay). */
function flatCssGradients(code) {
  let out = "";
  let i = 0;
  const re = /(?<!repeating-)(linear|radial)-gradient\(/g;
  let m;
  while ((m = re.exec(code))) {
    const start = m.index;
    if (/mask[\w-]*\s*[:=]\s*[^,;]{0,12}$/i.test(code.slice(Math.max(0, start - 40), start))) continue;
    let depth = 0;
    let end = start + m[0].length - 1;
    for (; end < code.length; end++) {
      if (code[end] === "(") depth++;
      else if (code[end] === ")" && --depth === 0) break;
    }
    const inner = code.slice(start + m[0].length, end);
    const parts = [];
    let d = 0;
    let cur = "";
    for (const ch of inner) {
      if (ch === "(") d++;
      if (ch === ")") d--;
      if (ch === "," && d === 0) {
        parts.push(cur.trim());
        cur = "";
      } else cur += ch;
    }
    parts.push(cur.trim());
    const stops = parts.filter((p) => !/^(?:to |-?[\d.]+(?:deg|turn)|\$\{[^}]*\}deg|circle|ellipse|closest|farthest|[\d.]+% [\d.]+% at|at )/.test(p));
    const first = stops[0]?.replace(/\s+-?[\d.]+(?:%|px)(?:\s+-?[\d.]+(?:%|px))?$/, "");
    if (!first || first === "transparent") continue;
    out += code.slice(i, start) + first;
    i = end + 1;
    re.lastIndex = end + 1;
  }
  return out + code.slice(i);
}

function noGlow(code) {
  let out = flatCssGradients(code).replace(/<(path|circle|ellipse|rect)\b[^>]*?filter=\{`url\(#\$\{\w+\}-(?:blur|soft|glow)\)`\}[^>]*?\/>/g, (el, tag, at, all) => {
    const before = all.slice(0, at).trimEnd();
    return /(?:&&|\?|:)$/.test(before) ? "null" : "";
  });
  out = out.replace(/\n\s*<div className="pointer-events-none absolute [^"]*rounded-full [^"]*blur-(?:2xl|3xl)[^"]*" \/>/g, "");
  // Inline shadows: a hairline ring stays; a drop shadow, a gloss highlight or a tinted halo goes.
  out = out.replace(/(\bboxShadow:\s*(?:[^'"`,}]*\?\s*)?)(['"`])([^'"`]*)\2/g, (whole, head, q, value) => {
    const ring = /^(?:inset )?(?:0 0 0|[\d.]+px 0 0) [\d.]+px (?!color-mix\([^)]*transparent)/.test(value) && !value.includes(",");
    return ring ? whole : `${head}${q}none${q}`;
  });
  out = out.replace(/'linear-gradient\(90deg, color-mix\(in oklab, var\(--[\w-]+\) \d+%, (?:var\(--[\w-]+\)|transparent)\), (var\(--[\w-]+\))\)'/g, "'$1'");
  return out;
}

function themeFile(code, rel) {
  if (rel === "ui/brands.tsx") code = BRANDS;
  if (rel !== "charts/export.ts" && code.includes("getComputedStyle(el).getPropertyValue(name)")) {
    code = code.split("getComputedStyle(el).getPropertyValue(name)").join("tokenColor(el, name)");
    // The import is written relative: this runs after the importer has rewritten the file's imports.
    let spec = posix.relative(posix.dirname(rel), "lib/token-color");
    if (!spec.startsWith(".")) spec = `./${spec}`;
    code = code.replace(/^(import [^\n]+\n)/m, `import { tokenColor } from '${spec}'\n$1`);
  }
  let out = mapKlarTokens(code);
  if (!curation.keepGradients?.includes(rel)) out = flatStops(flattenSvgGradients(flattenGradients(out)));
  out = out.replace(/#(\d{3,8})(?![0-9a-zA-Z_-])/g, (whole, digits) => (/^0+$/.test(digits) ? whole : `HASHNUM${digits}HASHNUM`));
  out = keepNeutrals(out, (c) => mapTheme(c, { scheme: "light", file: rel }));
  out = out.replace(/HASHNUM(\d+)HASHNUM/g, "#$1");
  out = tidyClassStrings(mapFonts(out));
  out = neutral(out, rel);
  out = noGlow(out);
  out = out.replace(/\binterface (\w+)(<[^>{]*>)?\s+extends\s+([^{]+?)\s*\{\s*\}/g, (_, name, params, base) => `type ${name}${params ?? ""} = ${base.split(/,(?![^<]*>)/).map((b) => b.trim()).join(" & ")};`);
  out = out.replace(/<main(?=[\s>])/g, "<section").replace(/<\/main>/g, "</section>");
  return out;
}

// ------------------------------------------------------------------ the scenes (specimens)

/** Names a module exports (functions, consts, classes, types), and what it re-exports. */
function exportsOf(code) {
  const names = new Set();
  for (const m of code.matchAll(/^export\s+(?:default\s+)?(?:async\s+)?(?:function\*?|const|let|class|type|interface|enum)\s+([A-Za-z_$][\w$]*)/gm)) names.add(m[1]);
  for (const m of code.matchAll(/^export\s+(?:type\s+)?\{([^}]*)\}(?!\s*from)/gm)) for (const n of m[1].split(",")) if (n.trim()) names.add(n.trim().split(/\s+as\s+/).pop().replace(/^type\s+/, ""));
  const stars = [...code.matchAll(/^export\s+\*\s+from\s+['"]([^'"]+)['"]/gm)].map((m) => m[1]);
  const named = [...code.matchAll(/^export\s+(?:type\s+)?\{([^}]*)\}\s*from\s+['"]([^'"]+)['"]/gm)].map((m) => ({ list: m[1], from: m[2] }));
  return { names, stars, named };
}

const SPECIMEN_DIRS = ["src/pages/charts/advanced", "src/pages/charts/specimens"];

export default {
  id: "klar",
  prefix: "klar",
  name: "Klar",
  homepage: HOME,
  registryUrl: `${SITE}/registry.json`,
  sourceUrls: [`${SITE}/`],
  updatedAt: "2026-12-07",
  licence: {
    spdx: "MIT",
    copyright: "Copyright (c) 2026 The Klar authors",
    url: `${REPO}/blob/${SHA}/LICENSE`,
    thirdParty: [
      `- Source: ${HOME}, Klar's charts and example dashboards (registry ${SITE}/registry.json, built from ${REPO} at commit ${SHA}; the scenes each chart is shown in, src/pages/charts/advanced and src/pages/charts/specimens, read from the repository at that commit).`,
      "- Licence: MIT, LICENSE file of the repository.",
      "- Used in: `registry/dahomey/klar/`, installed into `components/dahomey/klar/`: charts, the chart kit they share, the 12 example dashboards, and the sample scenes the site previews them in (`specimens/`).",
      "- Changes: Dahomey paths and colour tokens (Klar's token classes and its theme stylesheet are not used; its chart utilities are prefixed `klar-`), no shadows, glows or gradient fills, Geist instead of Inter, brand marks replaced by lucide icons, neutral sample names, tickers and companies.",
      "",
      "```",
      "MIT License",
      "",
      "Copyright (c) 2026 The Klar authors",
      "",
      'Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:',
      "",
      "The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.",
      "",
      'THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.',
      "```",
    ].join("\n"),
  },
  theme: false,
  page: {
    route: "klar",
    title: "Klar",
    section: "graphiques",
    icon: "klar",
    lead: "les graphiques de Klar, dessinés à la main en SVG sans bibliothèque de graphiques : marchés, sciences, pilotage, ingénierie et les douze tableaux de bord d'exemple. Chaque graphique arrive dans la scène où Klar le présente, avec ses données d'exemple, et s'installe avec le kit qu'il partage.",
  },
  preview: {
    size: "lg",
    interactive: true,
    width: 720,
    categoryWidth: curation.categoryWidth,
    categoryFrame: curation.categoryFrame,
    categorySize: curation.categorySize,
  },
  categories: curation.categories,
  category: (item) => item.category,
  listed: (item) => item.listed,
  rel: (file) => file.rel,
  title: (item) => curation.fr?.[item.name]?.[0] ?? item.title ?? item.name,
  describe: (d) => d,
  exportName: () => "default",

  skip(entry) {
    if (entry.name === "charts") return "bundle of every chart, each installable on its own";
    if (curation.excluded?.[entry.name]) return curation.excluded[entry.name];
    return null;
  },

  async loadIndex({ fetcher }) {
    const registry = await fetcher.getJson(`${SITE}/registry.json`);
    const tree = await fetcher.getJson(`https://api.github.com/repos/klar-run/klar/git/trees/${SHA}?recursive=1`);
    const inRepo = tree.tree.filter((t) => t.type === "blob").map((t) => t.path);
    const raw = (path) => fetchText(`${RAW}/${path}`, cache);

    // Barrels of the app (`@/components/ui`, `@/components/charts/finance`…): name → defining module.
    const barrelCache = new Map();
    const resolveFile = (base) => [base, `${base}.tsx`, `${base}.ts`, `${base}/index.ts`, `${base}/index.tsx`].find((p) => inRepo.includes(p));
    async function definer(modulePath, name, seen = new Set()) {
      if (seen.has(modulePath)) return null;
      seen.add(modulePath);
      if (!barrelCache.has(modulePath)) barrelCache.set(modulePath, exportsOf(await raw(modulePath)));
      const ex = barrelCache.get(modulePath);
      if (ex.names.has(name)) return modulePath;
      for (const n of ex.named) {
        const names = n.list.split(",").map((s) => s.trim().replace(/^type\s+/, "").split(/\s+as\s+/));
        if (names.some((p) => (p[1] ?? p[0]) === name)) return resolveFile(posix.join(posix.dirname(modulePath), n.from));
      }
      for (const star of ex.stars) {
        const hit = await definer(resolveFile(posix.join(posix.dirname(modulePath), star)), name, seen);
        if (hit) return hit;
      }
      return null;
    }
    /** `@/…` path in the repo → where the registry installs it (`@/components/klar/…`). */
    const registryAlias = (repoPath) => {
      const p = repoPath.replace(/^src\//, "").replace(/\.(tsx|ts)$/, "").replace(/\/index$/, "");
      return `@/components/klar/${p.replace(/^components\//, "")}`;
    };
    async function rewriteSpecimen(code, path) {
      const IMPORT = /^import\s+(type\s+)?([^'";]*?)\s*from\s*['"]([^'"]+)['"];?/gm;
      const out = [];
      let last = 0;
      for (const m of code.matchAll(IMPORT)) {
        out.push(code.slice(last, m.index));
        last = m.index + m[0].length;
        const [stmt, typeKw = "", clause, spec] = m;
        if (!spec.startsWith("@/")) {
          out.push(spec === "../meta" ? stmt.replace("'../meta'", "'../meta'") : stmt);
          continue;
        }
        const target = resolveFile(`src/${spec.slice(2)}`);
        if (!target) throw new Error(`${path}: cannot resolve ${spec}`);
        const named = clause.match(/^\{([^}]*)\}$/);
        const targetExports = exportsOf(await raw(target));
        const isBarrel = /\/index\.tsx?$/.test(target) || targetExports.stars.length > 0 || targetExports.named.length > 0;
        if (!named || !isBarrel) {
          out.push(`import ${typeKw}${clause} from '${registryAlias(target)}'`);
          continue;
        }
        const groups = new Map();
        for (const part of named[1].split(",").map((s) => s.trim()).filter(Boolean)) {
          const [imported] = part.replace(/^type\s+/, "").split(/\s+as\s+/);
          const home = await definer(target, imported.trim());
          if (!home) throw new Error(`${path}: cannot find where ${imported} (from ${spec}) is defined`);
          if (!groups.has(home)) groups.set(home, []);
          groups.get(home).push(part);
        }
        out.push([...groups].map(([home, parts]) => `import ${typeKw}{ ${parts.join(", ")} } from '${registryAlias(home)}'`).join("\n"));
      }
      out.push(code.slice(last));
      return out.join("");
    }

    // The registry's items: charts, dashboards and the theme.
    const items = [];
    const byName = new Map();
    for (const entry of registry.items) {
      if (entry.name === "charts") {
        items.push({ name: entry.name, title: entry.title, type: entry.type, files: [] });
        continue;
      }
      const item = await fetcher.getJson(`${SITE}/${entry.name}.json`);
      const files = item.files.map((f) => ({ path: f.path, rel: f.target.replace(/^@components\/klar\//, ""), target: f.target, type: "registry:component", content: f.content }));
      if (entry.name === "theme") files.push({ path: "registry/klar/lib/token-color.ts", rel: "lib/token-color.ts", target: "@components/klar/lib/token-color.ts", type: "registry:lib", content: TOKEN_COLOR(KLAR_TOKENS) });
      const isTheme = entry.name === "theme";
      const listed = !isTheme && !curation.duplicates?.[entry.name] && !curation.excluded?.[entry.name];
      const out = {
        name: entry.name,
        title: entry.title,
        description: curation.fr?.[entry.name]?.[1] ?? item.description,
        type: isTheme ? "registry:lib" : entry.type,
        dependencies: (item.dependencies ?? []).filter((d) => d !== "klar-charts"),
        registryDependencies: (item.registryDependencies ?? []).filter((d) => !d.endsWith("/charts.json")),
        files,
        listed,
        category: curation.category?.[entry.name] ?? (entry.name.startsWith("dashboard-") ? "tableaux" : curation.kinds[item.meta?.kind] ?? null),
        klarMeta: item.meta,
        ...(isTheme ? { css: KLAR_CSS, docs: "Klar's chart utilities (klar-hatch, klar-num, klar-grow-x…) are added to your stylesheet by this item." } : {}),
      };
      if (listed && !out.category) throw new Error(`${entry.name}: no category (kind ${item.meta?.kind})`);
      items.push(out);
      byName.set(entry.name, out);
    }

    // The scenes: every specimen module the listed charts are drawn in, with what they import.
    const specimenFiles = inRepo.filter((p) => SPECIMEN_DIRS.some((d) => p.startsWith(`${d}/`)) && /\.(tsx|ts)$/.test(p));
    const sceneOf = new Map(); // chart id → { module, exportName }
    const scenes = [];
    for (const path of specimenFiles) {
      const code = await raw(path);
      for (const block of code.matchAll(/export const (\w*[Rr]enders\w*): Record<string, \(\) => ReactNode> = \{([\s\S]*?)\n\}/g)) {
        for (const k of block[2].matchAll(/'([\w-]+)':\s*(\w+)/g)) sceneOf.set(k[1], { module: path, exportName: block[1] });
      }
      scenes.push(path);
    }
    const specimenRel = (path) => `specimens/${path.replace(/^src\/pages\/charts\//, "").replace(/^specimens\//, "scenes/")}`;
    const sceneFiles = [];
    for (const path of scenes) {
      if (/\.meta\.ts$/.test(path) && !/basic\.meta\.ts$/.test(path)) {
        // Chart metadata the scene modules join to their specimens: kept (data only).
      }
      let code = await rewriteSpecimen(await raw(path), path);
      sceneFiles.push({ path, rel: specimenRel(path), target: `@components/klar/${specimenRel(path)}`, type: "registry:component", content: code });
    }
    // The atlas's metadata module pulls the whole site in; the scenes only need its types.
    sceneFiles.push({
      path: "src/pages/charts/meta.ts",
      rel: "specimens/meta.ts",
      target: "@components/klar/specimens/meta.ts",
      type: "registry:lib",
      content: `import type { ReactNode } from 'react'\nimport type { DataTableColumn } from '@/components/klar/charts/a11y'\n\n/* The types of Klar's chart atlas (src/pages/charts/meta.ts) the scenes use. */\nexport type ChartTable = () => { columns: DataTableColumn[]; rows: Record<string, unknown>[] }\nexport type ChartMeta = { id: string; [key: string]: unknown }\nexport type ChartEntry = ChartMeta & { render: () => ReactNode; table?: ChartTable }\n`,
    });
    sceneFiles.push({
      path: "src/pages/charts/scope.tsx",
      rel: "specimens/scope.tsx",
      target: "@components/klar/specimens/scope.tsx",
      type: "registry:component",
      content: `"use client";\n\nimport { useSyncExternalStore, type ReactNode } from 'react'\nimport { ThemeScope } from '@/components/klar/ThemeScope'\n\nconst subscribe = (cb: () => void) => {\n  const o = new MutationObserver(cb)\n  o.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] })\n  return () => o.disconnect()\n}\nconst read = () => (document.documentElement.dataset.theme === 'dark' || document.documentElement.classList.contains('dark') ? 'dark' : 'light')\n\n/** A Klar scene in Dahomey's mode: Klar's light/dark context follows the page. */\nexport function KlarScope({ children }: { children: ReactNode }) {\n  const theme = useSyncExternalStore(subscribe, read, () => 'light' as const)\n  return <ThemeScope theme={theme} className="h-full w-full text-left">{children}</ThemeScope>\n}\n`,
    });
    items.push({
      name: "specimens",
      title: "Klar scenes",
      description: "The sample scenes klar.run shows each chart in (its data, header and controls). Dahomey's previews use them.",
      type: "registry:lib",
      dependencies: ["lucide-react"],
      registryDependencies: [`${SITE}/theme.json`, ...items.filter((i) => i.listed).map((i) => `${SITE}/${i.name}.json`)],
      files: sceneFiles,
      listed: false,
      category: "primitives",
    });
    this._sceneOf = sceneOf;
    return { items };
  },

  transformSource: (code) => code,
  // The licence notice is written here for files without a directive: Klar's files open with long doc
  // comments, which the shared header helper's directive search reads very slowly.
  transformFile: (code, { rel }) => {
    const out = themeFile(code, rel);
    if (/^\s*["']use (client|server|strict)["']/.test(out)) return out;
    const lines = noticeLines({ title: `Klar, ${rel}`, source: { name: "Klar", homepage: HOME }, licence: { copyright: "Copyright (c) 2026 The Klar authors", spdx: "MIT" } });
    return `/**\n${lines.map((l) => ` * ${l}`).join("\n")}\n */\n\n${out.replace(/^\n+/, "")}`;
  },

  async demo(item) {
    if (!item.listed) return null;
    if (item.name.startsWith("dashboard-")) {
      const slug = item.name.replace(/^dashboard-/, "");
      // The dashboard fills a desktop-sized screen (the preview frame), as on klar.run/dashboards.
      const [, h] = curation.categoryFrame.tableaux;
      return `import Dashboard from "@/components/klar/dashboards/${slug}";\nimport { KlarScope } from "@/components/klar/specimens/scope";\n\nexport default function Preview() {\n  return (\n    <div style={{ height: ${h} }} className="w-full">\n      <KlarScope>\n        <Dashboard />\n      </KlarScope>\n    </div>\n  );\n}\n`;
    }
    const scene = this._sceneOf.get(item.name);
    if (!scene) throw new Error(`${item.name}: no scene on klar.run`);
    const spec = `@/components/klar/specimens/${scene.module.replace(/^src\/pages\/charts\//, "").replace(/^specimens\//, "scenes/").replace(/\.tsx?$/, "")}`;
    return `import { ${scene.exportName} } from "${spec}";\nimport { KlarScope } from "@/components/klar/specimens/scope";\n\nconst Scene = ${scene.exportName}[${JSON.stringify(item.name)}];\n\nexport default function Preview() {\n  return (\n    <KlarScope>\n      <Scene />\n    </KlarScope>\n  );\n}\n`;
  },
  demoOnly: true,

  reportNotes: [
    `Read from the registry ${SITE}/registry.json (built from ${REPO} at commit ${SHA}) and, for the scenes, the repository at that commit.`,
    "Listed: every chart that is not a duplicate of a Chartory, Evil Charts or Dahomey chart with the same function, and the 12 dashboards. The kit and the scenes install with them, unlisted.",
    "Tokens: fg → foreground, fg-2 → foreground/78, fg-3 → muted-foreground, surfaces → surface-1/2/3, border-strong → input, accent/blue → primary, violet → brand-2, green/teal → brand-3, red → destructive, orange/amber/lime/pink/sky → mixes of those.",
  ],
};
