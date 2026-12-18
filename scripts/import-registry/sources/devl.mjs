// devl (https://devl.dev): 277 hand-built items, each one folder in the repository
// (src/registry/items/<slug>/: meta.json, the component, and demo.tsx, the sample scene its
// preview renders). Kinds: components, blocks, screens, motion and illustrations.
//
// - devl's own code is MIT (LICENSE, « Copyright (c) 2026 Sean Brydon »), pinned below.
// - devl builds on coss ui (src/components/ui), which is AGPL-3.0 (NOTICE.md): none of it is
//   used. The primitives the items call (Button, Menu, Select…) are written for Dahomey on
//   Base UI, with the same names and props, in sources/devl-kit/, and travel with the items.
// - The Charts items showcase bklit's chart library (« source: bklit »): bklit's code, and it needs
//   @visx packages the site does not carry. Left out.
// - Each item ships with its demo (devl's sample scene, data and art) as a second file, and the
//   catalogue previews that demo: what makes the piece look composed on devl comes with it.
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { fetchText } from "../lib/fetch.mjs";
import { mapFonts, mapTheme, tidyClassStrings } from "../lib/theme.mjs";

const SHA = "4484fc08d1a461c08772b74612e1a2b5f725dcfd";
const REPO = "https://github.com/sean-brydon/devl.dev";
const RAW = `https://raw.githubusercontent.com/sean-brydon/devl.dev/${SHA}`;
const here = dirname(fileURLToPath(import.meta.url));
const cache = join(here, "../.cache/devl/repo");
const kitDir = join(here, "devl-kit");
const curation = JSON.parse(readFileSync(join(here, "devl.curation.json"), "utf8"));

// ------------------------------------------------------------------ the primitives kit

const KIT_HEADER = readFileSync(join(kitDir, "_header.txt"), "utf8");
/** Kit file name (without extension) → { rel, content, needs: other kit names it imports }. */
const KIT = Object.fromEntries(
  readdirSync(kitDir)
    .filter((f) => /\.(tsx|ts)$/.test(f))
    .map((f) => {
      const content = readFileSync(join(kitDir, f), "utf8");
      const needs = [...content.matchAll(/from\s+"\.\/([\w-]+)"/g)].map((m) => m[1]);
      const directive = content.match(/^"use client";\n\n/);
      const body = directive ? `"use client";\n\n${KIT_HEADER}\n${content.slice(directive[0].length)}` : `${KIT_HEADER}\n${content}`;
      return [f.replace(/\.(tsx|ts)$/, ""), { rel: `ui/${f}`, content: body, needs }];
    }),
);

/** The kit files an item needs: the ones it imports, and theirs. */
function kitFor(code) {
  const out = new Set();
  const visit = (name) => {
    if (out.has(name) || !KIT[name]) return;
    out.add(name);
    for (const n of KIT[name].needs) visit(n);
  };
  for (const [, name] of code.matchAll(/from\s+"@\/components\/ui\/([\w-]+)"/g)) visit(name);
  return out;
}

// ------------------------------------------------------------------ categories

const KIND_PREFIX = { block: "blocs", screen: "ecrans", motion: "motion", illustration: "illus" };
/** devl's category per kind → ours. Components keep their families; the other kinds group them. */
const CATEGORY = {
  component: {
    Commerce: "commerce",
    Conversation: "conversation",
    "Dev Tools": "outils-dev",
    "Empty & Error": "etats",
    Filters: "filtres",
    Forms: "formulaires",
    "Getting Started": "accueil",
    Liquid: "liquides",
    "Mission Control": "agents",
    Numbers: "chiffres",
    Status: "statuts",
    Together: "collaboration",
    "Trust & Control": "confiance",
    Workspace: "espace",
    Writing: "ecriture",
  },
  block: { Apps: "blocs-app", Dashboards: "blocs-app", Filters: "blocs-app", Marketing: "blocs-marketing", Heroes: "blocs-marketing", Content: "blocs-marketing", Auth: "blocs-auth", "Empty & Error": "blocs-etats" },
  screen: { Settings: "ecrans-reglages", Auth: "ecrans-auth" },
  motion: { Text: "motion-texte", Surfaces: "motion-surfaces", Liquid: "motion-liquide", Celebration: "motion-fete", Cursor: "motion-curseur", Loading: "motion-surfaces" },
  illustration: { "Empty States": "illus-etats", Characters: "illus-personnages", Objects: "illus-objets", Connections: "illus-connexions", Celebrations: "illus-fete" },
};
const categoryOf = (item) => curation.category?.[item.name] ?? CATEGORY[item.kind]?.[item.devlCategory] ?? `${KIND_PREFIX[item.kind] ?? "divers"}-app`;

// ------------------------------------------------------------------ code transforms

/** coss ui's status tokens, which Dahomey does not have, onto Dahomey's: success → brand-3, info → brand-2, warning → primary. */
const STATUS = { success: "brand-3", info: "brand-2", warning: "primary", error: "destructive" };
const UTIL = "bg|text|border(?:-[trblxyse])?|fill|stroke|ring|outline|divide|from|via|to|decoration|caret|accent|placeholder|shadow|inset-ring";
const ink = (token) => `[color-mix(in_srgb,var(--${token})_70%,var(--foreground))]`;

export function mapTokens(code) {
  let out = code;
  for (const [from, to] of Object.entries(STATUS)) {
    out = out
      // `text-success-foreground` is the status colour as readable text.
      .replace(new RegExp(`(?<![\\w-])((?:[\\w-]+:|\\[[^\\]\\s]+\\]:)*(?:${UTIL}))-${from}-foreground(?![\\w-])`, "g"), `$1-${ink(to)}`)
      .replace(new RegExp(`(?<![\\w-])((?:[\\w-]+:|\\[[^\\]\\s]+\\]:)*(?:${UTIL}))-${from}(?![\\w-])`, "g"), `$1-${to}`)
      .replace(new RegExp(`var\\(--(?:color-)?${from}-foreground\\)`, "g"), `color-mix(in srgb, var(--${to}) 70%, var(--foreground))`)
      .replace(new RegExp(`var\\(--(?:color-)?${from}\\)`, "g"), `var(--${to})`);
  }
  // `destructive-foreground` is coss's readable red; Dahomey's text on destructive is white.
  out = out
    .replace(new RegExp(`(?<![\\w-])((?:[\\w-]+:|\\[[^\\]\\s]+\\]:)*(?:${UTIL}))-destructive-foreground(?![\\w-])`, "g"), `$1-${ink("destructive")}`)
    .replace(/var\(--destructive-foreground\)/g, "color-mix(in srgb, var(--destructive) 70%, var(--foreground))");
  // Chart series: coss swaps their hues between themes; ours follow the brand.
  const CHART = { 1: "primary", 2: "brand-2", 3: "brand-3", 4: "muted-foreground", 5: "foreground" };
  out = out.replace(/(?<![\w-])((?:[\w-]+:)*(?:bg|text|fill|stroke|border|from|to|via))-chart-([1-5])(?![\w-])/g, (_, u, n) => `${u}-${CHART[n]}`).replace(/var\(--(?:color-)?chart-([1-5])\)/g, (_, n) => `var(--${CHART[n]})`);
  // coss's sidebar tokens: a surface by tint.
  out = out.replace(/(?<![\w-])((?:[\w-]+:)*bg)-sidebar(?![\w-])/g, "$1-surface-1").replace(/(?<![\w-])((?:[\w-]+:)*text)-sidebar-foreground(?![\w-])/g, "$1-foreground");
  return out;
}

/** House style: radii 6/8/12, no shadows, surfaces by tint (no outline around a filled card). */
export function mapShapes(code) {
  return code
    .replace(/(?<![\w-])((?:[\w-]+:)*rounded(?:-[trblse]{1,2})?)-(?:2xl|3xl)(?![\w-])/g, "$1-xl")
    .replace(/(?<![\w-])(?:[\w-]+:)*(?:inset-)?shadow-(?:2xs|xs|sm|md|lg|xl|2xl|inner)(?:\/\d+)?(?![\w/-])/g, "")
    .replace(/(?<![\w-])(?:[\w-]+:)*shadow-(?:black|primary|foreground|brand-2|brand-3|destructive)(?:\/\d+)?(?![\w-])/g, "")
    // Glows (a blurred shadow around the box) and glass (a blurred backdrop) go; hairline rings (0 0 0 Npx) stay.
    .replace(/(?<![\w-])(?:[\w-]+:)*shadow-\[0_0_(?!0_)[^\]\s]*\](?:\/\d+)?(?![\w-])/g, "")
    .replace(/(?<![\w-])(?:[\w-]+:)*backdrop-(?:blur|saturate|brightness)(?:-(?:\[[^\]\s]*\]|[\w]+))?(?![\w-])/g, "")
    // A blurred round blob behind something is a halo: it is not drawn.
    .replace(/(["'`])([^"'`\n]*\bblur-(?:2xl|3xl)\b[^"'`\n]*)\1/g, (whole, q, body) => (/\brounded-full\b/.test(body) ? `${q}hidden ${body}${q}` : whole))
    .replace(/(["'`])([^"'`\n]*)\1/g, (whole, q, body) => {
      // A bordered card or panel filled with a surface: the fill alone, Dahomey's way.
      if (!/(?<![\w-:])border(?![\w-])/.test(body) || !/(?<![\w-:])bg-(?:card|background|popover|muted)(?![\w-])/.test(body) || !/(?<![\w-:])rounded-/.test(body)) return whole;
      return `${q}${body.replace(/(?<![\w-:])border(?![\w-])/, "").replace(/ {2,}/g, " ").trim()}${q}`;
    });
}

/**
 * Gradient fills the house style forbids become a flat tint of their first colour:
 * `bg-linear-to-br from-violet-500 to-fuchsia-500` → `bg-violet-500`. Masks (fades) stay.
 */
export function flattenGradients(code) {
  return code.replace(/(["'`])([^"'`\n]*?(?:bg-(?:linear|gradient|radial|conic)-[\w-]+|(?<![\w-])(?:[\w-]+:)*from-[a-z]+-\d{2,3})[^"'`\n]*)\1/g, (whole, q, body) => {
    const tokens = body.split(/\s+/);
    const isStop = (t) => /^(?:[\w-]+:)*(?:from|via|to)-(?:[a-z]+-\d{2,3}|white|black|transparent|\[[^\]]+\]|primary|brand-[23]|foreground|background|card|muted|accent|destructive)(?:\/\d+)?$/.test(t);
    const kept = tokens.filter((t) => !/^(?:[\w-]+:)*bg-(?:linear|gradient|radial|conic)-[\w-]+$/.test(t) && !isStop(t));
    for (const t of tokens.filter((t) => /^(?:[\w-]+:)*from-/.test(t) && isStop(t))) kept.push(t.replace(/(^|:)from-/, "$1bg-"));
    return `${q}${kept.join(" ")}${q}`;
  });
}

/**
 * SVG gradients become one flat colour: every stop takes the first stop's colour and opacity.
 * Radial ones are glows and vignettes: they go (every stop transparent).
 */
export function flattenSvgGradients(code) {
  return code.replace(/<(linearGradient|radialGradient)\b[\s\S]*?<\/\1>/g, (block, kind) => {
    const stops = [...block.matchAll(/<stop\b[^>]*?\/>/g)].map((m) => m[0]);
    if (kind === "radialGradient") {
      let out = block;
      for (const stop of stops) out = out.replace(stop, /\bstopOpacity=/.test(stop) ? stop.replace(/\bstopOpacity=(\{[^}]*\}|"[^"]*")/, "stopOpacity={0}") : stop.replace(/\/>$/, " stopOpacity={0} />"));
      return out;
    }
    if (stops.length < 2) return block;
    const attr = (tag, name) => tag.match(new RegExp(`\\b${name}=(\\{[^}]*\\}|"[^"]*")`))?.[1];
    const color = attr(stops[0], "stopColor");
    const opacity = attr(stops[0], "stopOpacity");
    let out = block;
    for (const stop of stops.slice(1)) {
      let next = stop;
      if (color) next = attr(next, "stopColor") ? next.replace(/\bstopColor=(\{[^}]*\}|"[^"]*")/, `stopColor=${color}`) : next.replace(/\/>$/, ` stopColor=${color} />`);
      if (opacity) next = attr(next, "stopOpacity") ? next.replace(/\bstopOpacity=(\{[^}]*\}|"[^"]*")/, `stopOpacity=${opacity}`) : next.replace(/\/>$/, ` stopOpacity=${opacity} />`);
      else next = next.replace(/\s*\bstopOpacity=(\{[^}]*\}|"[^"]*")/, "");
      out = out.replace(stop, next);
    }
    return out;
  });
}

/** A Tailwind shade of a token: light shades mix towards white, dark ones towards black. */
function tokenShade(token, shade, cls) {
  const n = Number(shade);
  const sp = cls ? "_" : " ";
  if (n === 500) return `var(--${token})`;
  const mix = n < 500 ? [`${{ 50: 12, 100: 20, 200: 35, 300: 55, 400: 78 }[n] ?? 55}%`, "white"] : [`${{ 600: 15, 700: 30, 800: 45, 900: 60, 950: 70 }[n] ?? 30}%`, "black"];
  return n < 500 ? `color-mix(in${sp}oklab,var(--${token})${sp}${mix[0]},${mix[1]})` : `color-mix(in${sp}oklab,var(--${token}),${mix[1]}${sp}${mix[0]})`;
}

/**
 * devl's illustrations take a `hue` prop (sky, rose, violet…), the art's own recolouring. They gain
 * three more, Dahomey's theme colours (primary, brand-2, brand-3), built from the same shades.
 */
export function addThemeHues(code) {
  const type = code.match(/export type (\w+Hue) = ("sky"[^;]*);/);
  if (!type) return code;
  let out = code.replace(type[0], `export type ${type[1]} = ${type[2]} | "primary" | "brand-2" | "brand-3";`);
  const map = out.match(new RegExp(`Record<${type[1]}, string> = \\{([\\s\\S]*?)\\n\\};`));
  if (!map) return code;
  const sky = map[1].match(/\n  sky: (["'`])([^\n]*)\1,/);
  if (!sky) return code;
  const entries = ["primary", "brand-2", "brand-3"].map((token) => {
    const value = sky[2]
      .replace(/var\(--color-[a-z]+-(\d{2,3})\)/g, (_, n) => tokenShade(token, n, sky[2].includes("[--")))
      .replace(/(?<![\w-])((?:[\w-]+:)*(?:bg|fill|stroke|text|border|ring|from|via|to|outline|decoration|shadow))-[a-z]+-(\d{2,3})(?:\/(\d+))?(?![\w-])/g, (_, u, n, a) => `${u}-[${tokenShade(token, n, true)}]${a ? `/${a}` : ""}`);
    return `  ${JSON.stringify(token)}: ${sky[1]}${value}${sky[1]},`;
  });
  return out.replace(map[0], map[0].replace(/\n\};$/, `\n${entries.join("\n")}\n};`));
}

/** Dark mode: Dahomey sets data-theme="dark" on the root, devl a .dark class; script checks read both. */
function readDarkTheme(code) {
  return code
    .replace(/\.closest\((["'])\.dark\1\)/g, `.closest('.dark, [data-theme="dark"]')`)
    .replace(/attributeFilter: \["class"\]/g, 'attributeFilter: ["class", "data-theme"]');
}

/** Tokens and shapes, then Dahomey's theme mapping. Illustrations keep the colours they are drawn with. */
function themeFile(code, item, file) {
  let out = mapShapes(mapTokens(code));
  if (!curation.keepGradients?.includes(item.name)) out = flattenSvgGradients(flattenGradients(out));
  const keep = item.kind === "illustration" || curation.keepColours?.includes(item.name);
  // « PR #479 », « order #48213 » are copy, not colours: kept out of the colour mapping (black, #000, stays a colour).
  out = out.replace(/#(\d{3,8})(?![0-9a-zA-Z_-])/g, (whole, digits) => (/^0+$/.test(digits) ? whole : `HASHNUM${digits}HASHNUM`));
  out = keep ? tidyClassStrings(mapFonts(out)) : mapTheme(out, { scheme: "light", file });
  out = out.replace(/HASHNUM(\d+)HASHNUM/g, "#$1");
  // A brand colour as text reads at 4.5:1 only lifted towards the text colour (as Dahomey's own buttons do).
  if (!keep) out = out.replace(/(?<![\w-])((?:[\w-]+:)*)text-(primary|brand-2|brand-3|destructive)(?![\w-])(?:\/(\d+))?/g, (_, v, t, a) => `${v}text-[color-mix(in_srgb,var(--${t})_70%,var(--foreground))]${a ? `/${a}` : ""}`);
  // A screen or block sits inside the site's page: its own <main> becomes a section, the page keeps one main landmark.
  if (item.kind === "screen" || item.kind === "block") out = out.replace(/<main(?=[\s>])/g, "<section").replace(/<\/main>/g, "</section>");
  if (item.kind === "illustration") out = addThemeHues(out);
  out = readDarkTheme(out);
  for (const [from, to] of curation.patches?.[item.name] ?? []) out = out.split(from).join(to);
  return out;
}

// ------------------------------------------------------------------ the source

const titleWords = (name) => name.replace(/-/g, " ").replace(/^\w/, (c) => c.toUpperCase());

export default {
  id: "devl",
  prefix: "devl",
  name: "devl",
  homepage: "https://devl.dev",
  registryUrl: `${REPO}/tree/${SHA}/src/registry/items`,
  updatedAt: "2026-12-04",
  licence: {
    spdx: "MIT",
    copyright: "Copyright (c) 2026 Sean Brydon",
    url: `${REPO}/blob/${SHA}/LICENSE`,
    thirdParty: [
      `- Source: https://devl.dev (repository ${REPO}, commit ${SHA}).`,
      "- Licence: MIT, LICENSE file of the repository (« MIT License  Copyright (c) 2026 Sean Brydon »). It covers devl's own code: each item's component, its demo and its art (src/registry/items/).",
      "- Not used: coss ui (src/components/ui), which devl builds on and which is AGPL-3.0 (devl's NOTICE.md). The primitives the items call (Button, Menu, Select, Tabs…) are written for Dahomey on Base UI with the same names and props, in `registry/dahomey/devl/ui/`, MIT, Dahomey Design. The Charts items (bklit's chart library, credited to bklit, MIT, Copyright (c) 2026 uixmat) are not imported.",
      "- Used in: `registry/dahomey/devl/`, installed into `components/dahomey/devl/`; each item with its demo (`<item>/demo.tsx`), which is also the site's preview.",
      "- Changes: Dahomey paths and colour tokens, radii 6/8/12, no shadows, gradient fills made flat, the house's primitives in place of coss ui.",
      "",
      'MIT License. Copyright (c) 2026 Sean Brydon. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.',
    ].join("\n"),
  },
  theme: false,
  page: {
    route: "devl",
    title: "devl",
    section: "composants",
    icon: "devl",
    lead: "composants d'application faits main, blocs, écrans complets, animations et illustrations. Chaque élément arrive avec sa scène d'exemple (données, textes, illustrations) et s'installe avec elle.",
  },
  // Components, motion and art at their natural width; blocks laid out for a page; screens fill an app frame.
  preview: {
    size: "md",
    interactive: true,
    categorySize: {
      "blocs-app": "lg",
      "blocs-marketing": "lg",
      "blocs-auth": "lg",
      "blocs-etats": "lg",
      "ecrans-app": "lg",
      "ecrans-reglages": "lg",
      "ecrans-auth": "lg",
    },
    categoryWidth: { "blocs-app": 1100, "blocs-marketing": 1100, "blocs-auth": 1100, "blocs-etats": 1100 },
    categoryFrame: { "ecrans-app": [1280, 760], "ecrans-reglages": [1280, 760], "ecrans-auth": [1280, 760] },
  },
  categories: {
    agents: "Pilotage d'agents",
    conversation: "Conversation",
    collaboration: "Collaboration",
    espace: "Espace de travail",
    ecriture: "Écriture",
    "outils-dev": "Outils de développement",
    filtres: "Filtres et règles",
    formulaires: "Formulaires",
    chiffres: "Chiffres et indicateurs",
    statuts: "Statuts",
    confiance: "Confiance et contrôle",
    commerce: "Commerce",
    accueil: "Premiers pas",
    etats: "États vides et erreurs",
    liquides: "Contrôles liquides",
    "motion-texte": "Animations de texte",
    "motion-surfaces": "Surfaces animées",
    "motion-liquide": "Animations liquides",
    "motion-fete": "Célébrations",
    "motion-curseur": "Effets de curseur",
    "illus-etats": "Illustrations d'états vides",
    "illus-personnages": "Personnages",
    "illus-objets": "Objets illustrés",
    "illus-connexions": "Illustrations de connexions",
    "illus-fete": "Illustrations de célébration",
    "blocs-app": "Blocs d'application",
    "blocs-marketing": "Blocs marketing",
    "blocs-auth": "Blocs de connexion",
    "blocs-etats": "Blocs d'états vides",
    "ecrans-app": "Écrans d'application",
    "ecrans-reglages": "Écrans de réglages",
    "ecrans-auth": "Écrans de connexion",
  },
  category: categoryOf,
  rel: (file) => file.path.replace(/^src\/registry\/items\//, ""),
  title: (item) => curation.fr?.[item.name]?.[0] ?? item.title ?? titleWords(item.name),
  describe: (d) => d,

  async loadIndex({ fetcher }) {
    const tree = await fetcher.getJson(`https://api.github.com/repos/sean-brydon/devl.dev/git/trees/${SHA}?recursive=1`);
    const slugs = tree.tree.map((t) => t.path.match(/^src\/registry\/items\/([^/]+)\/meta\.json$/)?.[1]).filter(Boolean);
    const items = await Promise.all(
      slugs.map(async (slug) => {
        const base = `src/registry/items/${slug}`;
        const meta = await fetcher.getJson(`${RAW}/${base}/meta.json`);
        const [code, demo] = await Promise.all([fetchText(`${RAW}/${base}/${slug}.tsx`, cache), fetchText(`${RAW}/${base}/demo.tsx`, cache)]);
        const both = `${code}\n${demo}`;
        const kit = kitFor(both);
        if (curation.portalInPreview?.includes(slug)) kit.add("portal-container");
        const packages = new Set([...both.matchAll(/from\s+"((?:@[\w-]+\/)?[\w-]+)[^"]*"/g)].map((m) => m[1]).filter((p) => !p.startsWith("@/") && p !== "react"));
        if (kit.size) for (const p of ["@base-ui/react", "class-variance-authority", "lucide-react"]) packages.add(p);
        return {
          name: slug,
          title: meta.name,
          description: curation.fr?.[slug]?.[1] ?? meta.description,
          kind: meta.kind,
          devlCategory: meta.category,
          credit: meta.source,
          poweredBy: meta.poweredBy,
          type: meta.kind === "block" || meta.kind === "screen" ? "registry:block" : "registry:ui",
          dependencies: [...packages].sort(),
          kit: [...kit],
          files: [
            { path: `${base}/${slug}.tsx`, type: "registry:component", content: code },
            { path: `${base}/demo.tsx`, type: "registry:component", content: demo },
          ],
        };
      }),
    );
    return { items };
  },

  skip(entry) {
    if (entry.credit === "bklit") return "bklit's chart library (credited to bklit), and it needs @visx packages the site does not carry";
    return null;
  },
  exclude: curation.exclude ?? {},

  // The kit's files, each added to the items that import it.
  extraFiles: Object.values(KIT).map((k) => ({ rel: k.rel, content: k.content, title: "devl primitives (Dahomey)", addTo: (item) => item.kit?.includes(k.rel.replace(/^ui\/|\.(tsx|ts)$/g, "")) })),

  transformSource(code) {
    // The kit lives in ui/ next to the items; code samples shown as text keep their imports.
    return code.replace(/(["'])@\/components\/ui\/([\w-]+)\1/g, "$1@/ui/$2$1").replace(/(["'])@\/registry\/items\//g, "$1@/src/registry/items/");
  },
  externals: { "@/lib/db": "@/lib/db", "@/lib/ratelimit": "@/lib/ratelimit", "@relay/node": "@relay/node", vitest: "vitest" },
  transformFile: (code, { item, rel }) => (item ? themeFile(code, item, rel) : code),

  // The preview is the item's own demo: devl's sample scene, data and art.
  // A scene that fills its container (w-full, max-w-…) is laid out at the width devl's own preview gives it.
  async demo(item) {
    const spec = `@/src/registry/items/${item.name}/demo`;
    // Blocks and screens fill the page width their category lays them out at (their sections are @containers).
    const width = item.kind === "block" || item.kind === "screen" ? '"100%"' : curation.previewWidth?.[item.name];
    // A popup the scene shows open at rest renders inside the preview's own box, not over the page.
    if (curation.portalInPreview?.includes(item.name)) {
      const size = width ? `width: ${width}, maxWidth: "100%"` : "";
      return `import { useState } from "react";\nimport { PortalContainer } from "@/ui/portal-container";\nimport Demo from "${spec}";\n\nexport default function Preview() {\n  const [box, setBox] = useState<HTMLDivElement | null>(null);\n  return (\n    <div ref={setBox} className="relative isolate" style={{ ${size} }}>\n      <PortalContainer.Provider value={box}>\n        <Demo />\n      </PortalContainer.Provider>\n    </div>\n  );\n}\n`;
    }
    if (!width) return `import Demo from "${spec}";\n\nexport default Demo;\n`;
    return `import Demo from "${spec}";\n\nexport default function Preview() {\n  return (\n    <div style={{ width: ${width}, maxWidth: "100%" }}>\n      <Demo />\n    </div>\n  );\n}\n`;
  },
  transformDemo: (code) => code,

  reportNotes: [
    `Read from the repository at commit ${SHA}: every item folder (meta.json, the component, demo.tsx).`,
    "coss ui (AGPL-3.0, devl's NOTICE.md) is not used: the primitives are Dahomey's own, on Base UI, in registry/dahomey/devl/ui/.",
    "Each item installs with its demo (`<item>/demo.tsx`): the sample scene devl shows, which is also the site's preview.",
    "Gradient fills become flat tints, shadows go, radii 16/24 become 12; colours map onto Dahomey's tokens (illustrations keep the colours they are drawn with).",
  ],
};
