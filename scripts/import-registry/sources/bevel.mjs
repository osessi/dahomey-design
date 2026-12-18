// Bevel (https://bevel-ui.vercel.app): tactile, skeuomorphic React components on Base UI, each one a real
// object (a ledger, a ticket sheet, a library slip…), MIT. No paid tier.
//
// - Licence: MIT, LICENSE of the repository github.com/hiteshbandhu/bevel (« MIT License  Copyright (c)
//   2026 the Bevel authors »), pinned below. The registry the site serves (/r/<name>.json) is built from
//   that repository by scripts/build-registry.mts, which only rewrites the `@workspace/ui` aliases: its
//   files are read from the site and match the pinned commit.
// - Each item's preview is its `<name>-demo` example from the same registry (apps/web/components/demos).
// - Bevel's look comes from one foundation (light from above: highlights, shades, cast shadows, metal,
//   plastic, glass, leather, LEDs, brass) plus a CSS block per item. Dahomey forbids those effects, so
//   only the paper and ink objects are kept, and the foundation is flattened: no highlight, shade, cast
//   shadow, glow or glass sheen; the paper, its fibre, rules and inks stay. Everything lands in one
//   stylesheet (styles/bevel.css), imported once.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { mapTheme } from "../lib/theme.mjs";
import { ROSETTE_KIT, rosettes } from "../lib/rosette.mjs";
import { flattenGradients, flattenSvgGradients, mapShapes } from "./beui.mjs";

export const SHA = "dc3ffb7c11365d1a7cd303931d9711a44aa679c0";
const REPO = "https://github.com/hiteshbandhu/bevel";
const SITE = "https://bevel-ui.vercel.app/r";
const here = dirname(fileURLToPath(import.meta.url));
const curation = JSON.parse(readFileSync(join(here, "bevel.curation.json"), "utf8"));
const LISTED = curation.listed;
const PARTS = new Set(curation.parts ?? []);
const KEEP = (name) => Boolean(LISTED[name]) || PARTS.has(name);

// ------------------------------------------------------------------ the stylesheet

/** shadcn's `css` object as CSS text. */
function cssText(obj, depth = 0) {
  const pad = "  ".repeat(depth);
  return Object.entries(obj)
    .map(([key, value]) => (typeof value === "string" ? `${pad}${key}: ${value};` : `${pad}${key} {\n${cssText(value, depth + 1)}\n${pad}}`))
    .join("\n");
}

/** Bevel's light, flattened for Dahomey: no highlight, shade, cast shadow, glow or sheen. */
function flatten(css) {
  return css
    .replace(/(^|\n)(\s*)\.dark(?![\w-])/g, '$1$2[data-theme="dark"]')
    .replace(/\.dark :is\(/g, '[data-theme="dark"] :is(')
    .replace(/(--bevel-(?:highlight|highlight-strong|shade|shade-strong|cast)):[^;]+;/g, "$1: transparent;")
    .replace(/(--bevel-deboss):[^;]+;/g, "$1: none;")
    .replace(/(--bevel-material):\s*oklch[^;]+;/g, "$1: var(--surface-3);")
    .replace(/(--bevel-material-edge):\s*oklch[^;]+;/g, "$1: var(--border);")
    .replace(/(--bevel-material-recess):\s*oklch[^;]+;/g, "$1: var(--surface-1);")
    .replace(/(--bevel-brass(?:-edge)?):\s*oklch[^;]+;/g, "$1: var(--muted-foreground);")
    .replace(/(@utility bevel-(?:led|fill) \{[^}]*?)box-shadow:[^;]+;/g, "$1")
    .replace(/(@utility bevel-(?:led|fill) \{[^}]*?)background-image:[^;]+;/g, "$1")
    .replace(/(@utility bevel-glass \{[^}]*?)background-image:[^;]+;/g, "$1background-image: none;")
    .replace(/(@utility bevel-stitch \{[^}]*?)filter:[^;]+;/g, "$1")
    .replace(/text-shadow:[^;]+;/g, "text-shadow: none;")
    // The ochre ticket reads as gold: a pale manila card instead.
    .replace(/(--ticket-ochre):[^;]+;/g, "$1: oklch(0.88 0.035 85);");
}


// ------------------------------------------------------------------ house style

/** Copy such as « #842 » is not a colour. */
const hold = (code) => code.replace(/#(\d{3,8})(?![0-9a-zA-Z_-])/g, (w, d) => (/^0+$/.test(d) ? w : `HASHNUM${d}HASHNUM`));
const release = (code) => code.replace(/HASHNUM(\d+)HASHNUM/g, "#$1");
const neutral = (code) => Object.entries(curation.people ?? {}).reduce((out, [from, to]) => out.split(from).join(to), code);

function themeFile(code, rel) {
  let out = mapShapes(code);
  out = flattenSvgGradients(flattenGradients(out));
  out = release(mapTheme(hold(out), { scheme: "light", file: rel }));
  for (const [from, to] of curation.filePatches?.[rel] ?? []) {
    if (!out.includes(from)) throw new Error(`bevel ${rel}: patch no longer applies (${from.slice(0, 60)}…)`);
    out = out.split(from).join(to);
  }
  return out;
}

const STYLE_NOTE =
  'Bevel parts read their tokens and utilities from one stylesheet: import it once in your global CSS, after Tailwind (path relative to app/globals.css): @import "../components/dahomey/bevel/styles/bevel.css";';

const SOURCE = {
  id: "bevel",
  prefix: "bevel",
  name: "Bevel",
  homepage: "https://bevel-ui.vercel.app",
  registryUrl: `${SITE}/registry.json`,
  itemUrl: (name) => `${SITE}/${name}.json`,
  sourceUrls: ["https://bevel-ui.vercel.app/r/"],
  updatedAt: "2026-12-08",
  licence: {
    spdx: "MIT",
    copyright: "Copyright (c) 2026 the Bevel authors",
    url: `${REPO}/blob/${SHA}/LICENSE`,
    thirdParty: [
      `- Source: https://bevel-ui.vercel.app, Bevel (registry https://bevel-ui.vercel.app/r/registry.json, built from repository ${REPO}, commit ${SHA}).`,
      "- Licence: MIT, LICENSE file of the repository (« MIT License  Copyright (c) 2026 the Bevel authors »). Bevel has no paid tier.",
      "- Used in: `registry/dahomey/bevel/`, installed into `components/dahomey/bevel/`: the paper and ink objects, with the parts they use (amount, stamp, name tag, feedback) and `styles/bevel.css` (Bevel's foundation and each item's CSS). The site's previews are each item's example from the registry.",
      "- Changes: Bevel's light is flattened (no highlights, shades, cast shadows, glows, glass sheen or brass), materials set from Dahomey's surfaces, radii 6/8/12, `.dark` read as Dahomey's dark mode, sample names made neutral.",
      "",
      'MIT License. Copyright (c) 2026 the Bevel authors. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.',
    ].join("\n"),
  },
  theme: false,
  page: {
    route: "bevel",
    title: "Bevel",
    section: "composants",
    icon: "bevel",
    lead: "objets de papier et d'encre qui font un vrai travail : grand livre, carnet de tickets, fiche de prêt, carte de pointage, plan sur bloc-notes, planche contact. Chacun s'installe avec l'exemple de sa documentation.",
  },
  preview: { size: "md", interactive: true, categoryWidth: curation.categoryWidth, categorySize: curation.categorySize },
  categories: curation.categories,
  category: (item) => LISTED[item.name] ?? "papiers",
  title: (item) => curation.fr?.[item.name]?.[0] ?? item.title ?? item.name,
  describe: (d) => d,
  rel: (file) => file.path.replace(/^registry\/bevel\/(?:ui\/)?/, ""),
  externals: { cn: "@/lib/utils" },

  setFetcher(fetcher) {
    this.fetcher = fetcher;
  },
  skip(entry) {
    if (KEEP(entry.name)) return null;
    const why = curation.exclude?.[entry.name];
    if (why) return `${curation.excludeReasons[why[0]] ?? why[0]}${why[1] ? `: ${why[1]}` : ""}`;
    if (/-demo(?:-|$)/.test(entry.name)) return "an example (the preview of its component)";
    return "not listed";
  },
  async prepare(item) {
    this.foundation ??= (await this.fetcher.getJson(`${SITE}/bevel.json`)).css;
    item.description = curation.fr?.[item.name]?.[1] ?? item.description ?? "";
    item.registryDependencies = (item.registryDependencies ?? []).filter((d) => !/\/(?:bevel|themes)\.json$/.test(d));
    item.dependencies = (item.dependencies ?? []).filter((d) => d !== "cn");
    item.docs = STYLE_NOTE;
    if (item.css) {
      this.blocks ??= new Map();
      this.blocks.set(item.name, item.css);
      delete item.css;
    }
    return null;
  },
  listed: (item) => Boolean(LISTED[item.name]),

  transformSource: (code) => rosettes(neutral(code)).code,
  extraFiles: [
    { rel: "kit/rosette.tsx", title: "Rosette (Dahomey)", content: ROSETTE_KIT, addTo: (item) => item.files.some((f) => rosettes(f.content ?? "").used) },
    {
      rel: "styles/bevel.css",
      title: "Bevel foundation and item styles (Dahomey)",
      get content() {
        // The foundation, then each kept item's own block.
        const self = SOURCE;
        const parts = [cssText(self.foundation ?? {})];
        for (const [name, css] of self.blocks ?? []) parts.push(`/* ${name} */\n${cssText(css)}`);
        return `/* Bevel's foundation and item styles, flattened for Dahomey: paper, fibre, rules and inks; no highlight, shade, cast shadow, glow or sheen. */\n${flatten(parts.join("\n\n"))}\n`;
      },
      addTo: () => true,
    },
  ],
  transformFile: (code, { item, rel }) => (item ? themeFile(code, rel) : code),

  // The site's preview: the item's own example from the registry.
  async demo(item, { fetcher }) {
    const example = await fetcher.getJson(`${SITE}/${curation.demo?.[item.name] ?? `${item.name}-demo`}.json`);
    const file = example?.files?.[0];
    if (!file) return null;
    let code = neutral(file.content);
    for (const [from, to] of curation.demoPatches?.[item.name] ?? []) {
      if (!code.includes(from)) throw new Error(`bevel demo ${item.name}: patch no longer applies (${from.slice(0, 60)}…)`);
      code = code.split(from).join(to);
    }
    return code;
  },
  transformDemo: (code) => release(mapTheme(hold(mapShapes(code)), { scheme: "light", file: "demo.tsx" })),

  reportNotes: [
    `Registry read from ${SITE} (built from ${REPO} at ${SHA}; the listed files match that commit apart from the @workspace alias).`,
    "Only paper and ink objects are kept; Bevel's light (highlights, shades, cast shadows, LEDs, glass, metal, brass) is flattened in styles/bevel.css.",
  ],
};

export default SOURCE;
