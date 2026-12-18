// Crucible (https://crucibleui.com): animated React components (Tailwind v4, Motion, Canvas), served as
// a public shadcn registry. Only the free items are read.
//
// - Licence: the site's licence page (https://crucibleui.com/license) states that « all 114 free
//   components, as installed from crucibleui.com/r/<name>.json, are released under the MIT License »
//   (« MIT License  Copyright (c) 2026 Crucible (crucibleui.com) »); Pro components are a paid
//   single-seat licence. There is no public repository: no commit to pin. The licence page was read on
//   2026-12-07 and the SHA-256 of every item JSON used is recorded in crucible.provenance.json.
// - The index is https://crucibleui.com/r/registry.json, which lists the free items only (118 = 114
//   components + 3 hooks + 1 shader harness, every entry `meta.tier: "free"`). Pro items have no public
//   JSON; none is listed, fetched or read.
// - The preview of each item is the usage example of its docs page (`<page>.md`, free items only).
// - Adaptation: Dahomey tokens (Crucible is dark-first: its whites are the ink), radii 6/8/12, no glows,
//   coloured shadows, decorative gradients or glass; canvas colours read Dahomey's tokens at run time.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { fetchText } from "../lib/fetch.mjs";
import { flattenSvgGradients } from "./beui.mjs";
import { capRadii } from "./reactframe-kit.mjs";
import { drawsOnCanvas } from "../lib/theme.mjs";
import { flattenEffects } from "./aicanvas-shared.mjs";
import { CANVAS_TOKENS_KIT } from "./crucible-kit.mjs";

const SITE = "https://crucibleui.com";
const here = dirname(fileURLToPath(import.meta.url));
const curation = JSON.parse(readFileSync(join(here, "crucible.curation.json"), "utf8"));
const cache = join(here, "../.cache/crucible");
const support = new Set(curation.support);

/** Sample brands and people in the demo copy, made neutral. */
const NEUTRAL = Object.entries(curation.neutral ?? {}).sort((a, b) => b[0].length - a[0].length);
const neutral = (code) => NEUTRAL.reduce((out, [from, to]) => out.split(from).join(to), code);

/** Glass the house style forbids outside its own section: blurred backdrops go, the tint stays. */
function dropGlass(code) {
  return code
    .replace(/(?<![\w-])(?:[\w-]+:)*backdrop-(?:blur|saturate|brightness|contrast)(?:-[\w.[\]()/%-]+)?(?![\w-])/g, "")
    .replace(/(\bbackdropFilter\s*:\s*)(["'`])[^"'`]*\2/g, '$1"none"')
    .replace(/(\bWebkitBackdropFilter\s*:\s*)(["'`])[^"'`]*\2/g, '$1"none"');
}

/** Coloured glows in Tailwind classes: `shadow-[0_0_24px_rgba(…)]`, `drop-shadow-[…]`. */
function dropGlowClasses(code) {
  return code.replace(/(?<![\w-])(?:[\w-]+:)*(?:shadow|drop-shadow)-\[[^\]\s]*\](?![\w-])/g, (cls) => (/0_0_|rgba?\(|#/.test(cls) ? "" : cls));
}


/** `rgba(255,255,255,a)` / `rgb(255 255 255 / a)`: the page's ink at that opacity. */
function whiteInk(code) {
  const ink = (a) => `color-mix(in srgb, var(--foreground) ${Math.round(parseFloat(a) * (a.endsWith("%") ? 1 : 100))}%, transparent)`;
  return code
    .replace(/rgba\(\s*255\s*,\s*255\s*,\s*255\s*,\s*([\d.]+%?)\s*\)/g, (_, a) => ink(a))
    .replace(/rgb\(\s*255 255 255\s*\/\s*([\d.]+%?)\s*\)/g, (_, a) => ink(a));
}

/** Top-level comma split (commas inside color-mix(), var() or rgba() stay). */
function layers(value) {
  const out = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < value.length; i++) {
    const c = value[i];
    if (c === "(" ) depth++;
    else if (c === ")") depth--;
    else if (c === "," && depth === 0) {
      out.push(value.slice(start, i));
      start = i + 1;
    }
  }
  out.push(value.slice(start));
  return out;
}

/** A shadow keeps its sharp layers (rings, 1px edges); blurred layers (glows, halos, drop shadows) go. */
function sharpShadow(value) {
  const kept = layers(value).filter((layer) => {
    const lengths = [...layer.replace(/\([^()]*(?:\([^()]*\))*[^()]*\)/g, "()").matchAll(/(-?\d*\.?\d+)(px|rem|em)?\b/g)].map((m) => Number(m[1]));
    return (lengths[2] ?? 0) < 4;
  });
  return kept.length ? kept.map((l) => l.trim()).join(", ") : "none";
}

function dropBlurredShadows(code) {
  return code
    .replace(/(\bboxShadow\s*:\s*)(["'`])((?:(?!\2)[^\\]|\\.)*)\2/g, (whole, head, q, value) => (/\$\{[^}]*,/.test(value) ? whole : `${head}${q}${sharpShadow(value)}${q}`))
    .replace(/(box-shadow\s*:\s*)([^;{}"'`]+)(?=;)/g, (whole, head, value) => `${head}${sharpShadow(value)}`);
}

export default {
  id: "crucible",
  prefix: "crucible",
  name: "Crucible",
  homepage: SITE,
  registryUrl: `${SITE}/r/registry.json`,
  itemUrl: (name) => `${SITE}/r/${name}.json`,
  sourceUrls: [`${SITE}/r/`],
  folder: "crucible",
  scheme: "dark",
  updatedAt: "2026-12-07",
  licence: {
    spdx: "MIT",
    copyright: "Copyright (c) 2026 Crucible (crucibleui.com)",
    url: `${SITE}/license`,
    thirdParty: [
      `- Source: ${SITE}/components (with its Backgrounds), free items only, read from the public registry ${SITE}/r/registry.json on 2026-12-07. No public repository: the SHA-256 of each item JSON used is in scripts/import-registry/sources/crucible.provenance.json.`,
      `- Licence: MIT, licence page ${SITE}/license (« All 114 free components, as installed from crucibleui.com/r/<name>.json, are released under the MIT License »). Crucible Pro components have a paid single-seat licence: none is used, fetched or read.`,
      "- Used in: `registry/dahomey/crucible/`, installed into `components/dahomey/crucible/`.",
      "- Changes: Dahomey tokens in light and dark (Crucible is dark-first), canvas colours read Dahomey's tokens at run time, radii 6/8/12, glows, coloured shadows, decorative gradients and blurred backdrops removed, sample names made neutral.",
      "",
      'MIT License. Copyright (c) 2026 Crucible (crucibleui.com). Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.',
    ].join("\n"),
  },
  page: {
    route: "crucible",
    title: "Crucible",
    section: "composants",
    icon: "crucible",
    lead: "composants animés en mouvement réel : sections de site, boutons, navigation, effets de défilement, textes et arrière-plans sur canevas. Chaque élément garde sa scène d'exemple et suit le mode clair ou sombre et les thèmes du site.",
  },
  preview: {
    size: "md",
    interactive: true,
    width: 640,
    categorySize: curation.categorySize ?? {},
    categoryWidth: curation.categoryWidth ?? {},
    categoryFrame: curation.categoryFrame ?? {},
    ...(curation.perItem ? { perItem: curation.perItem } : {}),
  },
  categories: curation.categories,
  category: (item) => curation.category[item.name] ?? "pieces",
  title: (item) => curation.fr?.[item.name]?.[0] ?? item.title ?? item.name,
  describe: (d) => d,
  listed: (item) => !support.has(item.name),
  skip(entry) {
    if (entry.meta?.tier !== "free") return "not a free item";
    if (support.has(entry.name) || curation.category[entry.name]) return null;
    if (curation.duplicates[entry.name]) return `duplicate: ${curation.duplicates[entry.name]}`;
    return curation.exclude[entry.name] ? null : "not kept after review";
  },
  exclude: curation.exclude,
  prepare(item) {
    item.description = curation.fr?.[item.name]?.[1] ?? item.description ?? "";
    return null;
  },
  // Shadows before colours: their layers are split on commas, which color-mix() values would carry.
  transformSource: (code) => dropBlurredShadows(neutral(code)),
  transformFile(code, { item }) {
    if (!item) return code;
    let out = dropGlowClasses(dropGlass(flattenSvgGradients(capRadii(code))));
    out = flattenEffects(out);
    for (const [from, to] of curation.patches?.[item.name] ?? []) {
      if (!out.includes(from)) throw new Error(`patch for ${item.name} no longer applies: ${from.slice(0, 80)}`);
      out = out.split(from).join(to);
    }
    for (const [from, to] of curation.flatten?.[item.name] ?? []) {
      const re = new RegExp(from, "g");
      if (!re.test(out)) throw new Error(`flatten for ${item.name} no longer matches: ${from}`);
      out = out.replace(new RegExp(from, "g"), to);
    }
    // Crucible is dark-first: translucent white is its ink (canvas code and photo overlays aside).
    if (!drawsOnCanvas(out) && !(curation.keepWhite ?? []).includes(item.name)) out = whiteInk(out);
    return out;
  },
  extraFiles: [
    { rel: "kit/canvas-tokens.ts", title: "Canvas tokens (Dahomey)", content: CANVAS_TOKENS_KIT, addTo: (item) => item.files.some((f) => /kit\/canvas-tokens/.test(f.content ?? "") || (curation.canvasTokens ?? []).includes(item.name)) },
  ],
  // The usage example of the item's docs page (free items only), without its decorative backdrop.
  async demo(item) {
    if (support.has(item.name)) return null;
    const cat = item.categories?.[0];
    if (!cat) return null;
    const md = await fetchText(`${SITE}/components/${cat}/${item.name}.md`, cache);
    if (!/^- Tier: free/m.test(md)) throw new Error(`${item.name}: docs page is not a free item`);
    let usage = md.match(/## Usage example\s+(?:(?!```)[\s\S])*?```tsx\n([\s\S]*?)\n```/)?.[1];
    if (!usage) return null;
    // `DemoScene` is the site's own preview harness (« replace it with your own layout »): the
    // background fills a plain frame, its headline and subhead sit on top.
    if (usage.includes("@/components/registry/demo-scene")) {
      usage = usage
        .replace(/import \{ DemoScene \} from "@\/components\/registry\/demo-scene";\n/, "")
        .replace(/<DemoScene\s+background=\{([\s\S]*?)\}\s+headline="([^"]*)"\s+subhead="([^"]*)"\s*\/>/, (_, bg, head, sub) =>
          `<div className="relative isolate flex h-[420px] w-full items-center justify-center overflow-hidden rounded-xl bg-background">\n      ${bg}\n      <div className="pointer-events-none relative z-10 flex max-w-md flex-col items-center gap-2 px-6 text-center">\n        <p className="text-2xl font-semibold tracking-tight text-foreground">${head}</p>\n        <p className="text-sm text-muted-foreground">${sub}</p>\n      </div>\n    </div>`);
      if (usage.includes("DemoScene")) return null;
    }
    return { code: `${usage}\n`, origin: `components/crucible/${item.name}.demo.tsx` };
  },
  transformDemo(code, { item }) {
    let out = neutral(code)
      // The soft radial light behind each scene.
      .replace(/\s*<div\s+aria-hidden\s+className="pointer-events-none absolute[^"]*radial-gradient[^"]*"\s*\/>/g, "")
      .replace(/\s*<div\s+aria-hidden\s+className="pointer-events-none absolute[^"]*"\s+style=\{\{\s*background:\s*"radial-gradient[^"]*"\s*\}\}\s*\/>/g, "");
    out = dropGlowClasses(dropGlass(dropBlurredShadows(capRadii(out))));
    out = flattenEffects(out);
    for (const [from, to] of curation.demoPatches?.[item.name] ?? []) {
      if (!out.includes(from)) throw new Error(`demo patch for ${item.name} no longer applies: ${from.slice(0, 80)}`);
      out = out.split(from).join(to);
    }
    return out;
  },
  reportNotes: [
    `Index: ${SITE}/r/registry.json, which lists the free items only (meta.tier « free »); licence from ${SITE}/license, read on 2026-12-07; SHA-256 of each item JSON in sources/crucible.provenance.json.`,
    "No Pro item was listed, fetched or read; previews come from the usage example of each free item's docs page (<page>.md).",
    "Crucible is dark-first: its white ink maps to --foreground, its near-blacks to the surfaces; canvas colours read Dahomey's tokens at run time (kit/canvas-tokens.ts).",
  ],
};
