// ReactFrame (https://reactframe.com): animated React components and blocks (TypeScript, Tailwind,
// Motion), served as a public shadcn registry. Only the free items are read.
//
// - Licence: MIT, LICENSE of the repository github.com/AhmetLoca/reactframe-public
//   (« MIT License  Copyright (c) 2026 ReactFrame »), pinned below. The site states that its free
//   components and blocks are MIT; its premium items (All-Access) have a paid licence.
// - The index is https://reactframe.com/r/registry.json: the site's public registry mirror, which
//   holds the free items only (the premium ones have no r/<slug>.json). Each item is read from
//   r/<slug>.json. No premium item is listed, fetched or read.
// - Each component carries its own sample content (DEFAULT_* data in the file): the preview is the
//   component itself, as the site shows it.
// - Adaptation: sources/reactframe-kit.mjs (theme follows the page's mode, both palettes on
//   Dahomey's tokens, demo photographs swapped for Dahomey's own pictures, radii, shadows).
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { flattenSvgGradients, mapShapes } from "./beui.mjs";
import { ROSETTE_KIT, rosettes } from "../lib/rosette.mjs";
import { capRadii, stripShadows, demoVideo, followMode, mapSourceTokens, swapDemoPictures, themeFile, USE_MODE_KIT } from "./reactframe-kit.mjs";
import { drawsOnCanvas } from "../lib/theme.mjs";

const SHA = "6c64ef60fe035543ef53d64aa580c790dc2e5f26";
const REPO = "https://github.com/AhmetLoca/reactframe-public";
const SITE = "https://reactframe.com";
const here = dirname(fileURLToPath(import.meta.url));
const curation = JSON.parse(readFileSync(join(here, "reactframe.curation.json"), "utf8"));

/** Sample people, brands and places in the demo copy, made neutral. */
const NEUTRAL = Object.entries(curation.neutral ?? {}).sort((a, b) => b[0].length - a[0].length);
const neutral = (code) => NEUTRAL.reduce((out, [from, to]) => out.split(from).join(to), code);

export default {
  id: "reactframe",
  prefix: "reactframe",
  name: "ReactFrame",
  homepage: SITE,
  registryUrl: `${SITE}/r/registry.json`,
  itemUrl: (name) => `${SITE}/r/${name}.json`,
  sourceUrls: [`${SITE}/r/`],
  updatedAt: "2026-12-07",
  licence: {
    spdx: "MIT",
    copyright: "Copyright (c) 2026 ReactFrame",
    url: `${REPO}/blob/${SHA}/LICENSE`,
    thirdParty: [
      `- Source: ${SITE}/components and ${SITE}/blocks, free items only (public registry ${SITE}/r/registry.json; repository ${REPO}, commit ${SHA}).`,
      "- Licence: MIT, LICENSE file of the repository (« MIT License  Copyright (c) 2026 ReactFrame »). Premium items (All-Access) have a paid licence: none is used, fetched or read.",
      "- Used in: `registry/dahomey/reactframe/`, installed into `components/dahomey/reactframe/`.",
      "- Changes: the `theme` prop follows the page's mode, both palettes mapped onto Dahomey's colour tokens, radii 6/8/12, no drop shadows or glows, demo photographs replaced by Dahomey's own pictures, sample names made neutral, a check mark is Dahomey's rosette.",
      "",
      'MIT License. Copyright (c) 2026 ReactFrame. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.',
    ].join("\n"),
  },
  theme: false,
  page: {
    route: "reactframe",
    title: "ReactFrame",
    section: "composants",
    icon: "reactframe",
    lead: "composants et blocs animés : écrans d'application, boutique en ligne, pilotage d'agents IA, graphiques et effets. Chaque élément garde son contenu d'exemple et suit le mode clair ou sombre du site.",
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
  // Screens and blocks taller than their card are shown from the top, cut at a page-like height,
  // instead of shrinking to a sliver. The demo is only the site's preview; the item installs as is.
  async demo(item) {
    const cat = curation.category?.[item.name] ?? curation.group[item.name];
    const cap = curation.cropHeight?.[cat];
    if (!cap) return null;
    const code = item.files[0].content;
    const pascal = item.name.replace(/(^|-)(\w)/g, (_, __, c) => c.toUpperCase());
    const names = [...code.matchAll(/export\s+function\s+([A-Z]\w*)/g)].map((m) => m[1]);
    const name = names.includes(pascal) ? pascal : names[0];
    if (!name) return null;
    return {
      code: `import { ${name} } from "@/registry/new-york/${item.name}/${item.name}";\n\nexport default function Demo() {\n  return (\n    <div className="w-full overflow-hidden" style={{ maxHeight: ${cap} }}>\n      <${name} />\n    </div>\n  );\n}\n`,
      origin: undefined,
    };
  },
  categories: curation.categories,
  category: (item) => curation.category?.[item.name] ?? curation.group[item.name] ?? "elements",
  title: (item) => curation.fr?.[item.name]?.[0] ?? item.title ?? item.name,
  describe: (d) => d,
  skip(entry) {
    if (!(entry.name in curation.group)) return "not in the free catalogue snapshot";
    if (curation.duplicates?.[entry.name]) return `duplicate: ${curation.duplicates[entry.name]}`;
    if (curation.keep && !curation.keep.includes(entry.name) && !curation.exclude?.[entry.name]) return "not kept after review";
    return null;
  },
  exclude: curation.exclude ?? {},
  prepare(item) {
    item.description = curation.fr?.[item.name]?.[1] ?? item.description ?? "";
    const code = item.files.map((f) => f.content).join("\n");
    if (demoVideo(code)) return "plays stock video footage from the source's demo set";
    return null;
  },
  transformSource(code) {
    let out = neutral(swapDemoPictures(code));
    out = followMode(out).code;
    return rosettes(out).code;
  },
  extraFiles: [
    { rel: "kit/use-mode.ts", title: "Mode (Dahomey)", content: USE_MODE_KIT, addTo: (item) => item.files.some((f) => /\btheme\s*=\s*["'](?:dark|light)["']/.test(f.content ?? "")) },
    { rel: "kit/rosette.tsx", title: "Rosette (Dahomey)", content: ROSETTE_KIT, addTo: (item) => item.files.some((f) => rosettes(f.content ?? "").used) },
  ],
  transformFile(code, { item }) {
    if (!item) return code;
    let out = mapSourceTokens(code);
    out = drawsOnCanvas(out) ? out : themeFile(out);
    out = stripShadows(flattenSvgGradients(capRadii(mapShapes(out))));
    for (const [from, to] of curation.patches?.[item.name] ?? []) out = out.split(from).join(to);
    // Decorative gradients and glows the house style forbids, flattened (regular expressions, all must match).
    for (const [from, to] of curation.flatten?.[item.name] ?? []) {
      const re = new RegExp(from, "g");
      if (!re.test(out)) throw new Error(`flatten for ${item.name} no longer matches: ${from}`);
      out = out.replace(new RegExp(from, "g"), to);
    }
    return out;
  },
  reportNotes: [
    `Index: ${SITE}/r/registry.json, the site's public registry, which lists the free items only; licence read at commit ${SHA} of ${REPO}.`,
    "No premium (All-Access) item was listed, fetched or read.",
    "`theme` follows the page's mode (kit/use-mode.ts); both palettes are mapped onto Dahomey tokens in their own scheme. Canvas palettes stay as drawn (flagged « canvas colours »).",
    "Demo photographs (reactframe.com/demo/…) are replaced: products by Dahomey's product renders, people by bot avatars, other pictures by Dahomey's photographs. Items that play demo videos are excluded.",
  ],
};
