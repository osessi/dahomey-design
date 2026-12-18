// uiception (https://uiception.com/blocks): page blocks for Next.js by Jeffery Pippitt, from the shadcn
// registry of the repository github.com/jefferypippitt/uiception (public/r), pinned below.
// Licence: MIT (« Copyright (c) 2026 Jeffery Pippitt »). The library has no paid tier.
//
// - Only the blocks Dahomey does not already list, that show no third-party brand and need no new
//   package, are taken (uiception.curation.json: `include`); every other block has a reason.
// - The blocks that load their pictures from uiception.com (block-media) are left out: the pictures
//   are not in the licence's scope as far as the repository says.
// - Each block's `page.tsx` only renders its section with no props: the section is the preview.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { fetchText } from "../lib/fetch.mjs";

const SHA = "13d4b24d3513df2befebe3c8b9ecb42647a5bf9b";
const REPO = "https://github.com/jefferypippitt/uiception";
const RAW = `https://raw.githubusercontent.com/jefferypippitt/uiception/${SHA}`;
const HOME = "https://uiception.com";
const here = dirname(fileURLToPath(import.meta.url));
const cache = join(here, "../.cache/uiception/text");
const curation = JSON.parse(readFileSync(join(here, "uiception.curation.json"), "utf8"));
const wanted = new Set([...Object.keys(curation.include), ...curation.parts]);

/** Source fixes, per file (rel path): [search, replace]; a stale one stops the import. */
const PATCHES = JSON.parse(readFileSync(join(here, "uiception.patches.json"), "utf8"));

const BRANDS = /brands-section|partners-section|comparison-section|cursor-terminal|google-chrome|macbook|iphone|mac-studio|spreadsheet/;

function reasonFor(entry) {
  const reasons = curation.reasons ?? {};
  if (reasons[entry.name]) return reasons[entry.name];
  if (BRANDS.test(entry.name)) return "marques de tiers (logos, produits ou sociétés réels)";
  if ((entry.registryDependencies ?? []).some((d) => /block-media/.test(d))) return "images servies par uiception.com (block-media) : licence des images non précisée";
  const heavy = (entry.dependencies ?? []).filter((d) => /^(gsap|@paper-design|vgpu|@vgpu|three|@clerk|recharts|next-mdx-remote|katex|@tabler)/.test(d));
  if (heavy.length) return `ajouterait ${heavy.map((d) => d.replace(/@\^?[\d.]+$/, "")).join(", ")}`;
  return null;
}

export default {
  id: "uiception",
  prefix: "uiception",
  name: "uiception",
  homepage: HOME,
  registryUrl: `${RAW}/registry.json`,
  updatedAt: "2026-12-07",
  licence: {
    spdx: "MIT",
    copyright: "Copyright (c) 2026 Jeffery Pippitt",
    url: `${REPO}/blob/${SHA}/LICENSE`,
    thirdParty: [
      `- Source: ${HOME}/blocks, the uiception block library (repository ${REPO}, commit ${SHA}: the shadcn registry in public/r). The library has no paid tier.`,
      "- Licence: MIT, LICENSE file of the repository (« Copyright (c) 2026 Jeffery Pippitt »).",
      "- Used in: `registry/dahomey/uiception/`, installed into `components/dahomey/uiception/`; each block with the parts it imports (its config, styles and hooks).",
      "- Changes: Dahomey paths and colour tokens, the page fonts (Geist, Geist Mono) instead of `geist` and Google fonts, no drop shadows or decorative gradients, neutral sample names.",
      "",
      "```",
      "MIT License",
      "",
      "Copyright (c) 2026 Jeffery Pippitt",
      "",
      'Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:',
      "",
      "The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.",
      "",
      'THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.',
      "```",
    ].join("\n"),
  },
  scheme: "light",
  page: {
    route: "uiception",
    title: "uiception",
    section: "blocs",
    icon: "uiception",
    lead: "des sections de page : héros vivants, fonctionnalités illustrées, chiffres en gaufres, tarifs comparés, questions fréquentes, nouveautés et appel à l'action tramé.",
  },
  preview: {
    size: "lg",
    interactive: true,
    frame: [1280, 800],
  },
  categories: curation.categories,
  category: (item) => curation.include[item.name]?.category ?? "heros",
  listed: (item) => Boolean(curation.include[item.name]),
  rel: (file) => file.path.replace(/^registry\/new-york\/(?:blocks|templates)\//, ""),
  title: (item) => curation.include[item.name]?.fr[0] ?? item.title ?? item.name,
  describe: (d) => d,
  sourceUrls: [`${HOME}/r/`],

  skip(entry) {
    if (wanted.has(entry.name)) return null;
    return reasonFor(entry) ?? curation.duplicates?.[entry.name] ?? "not curated";
  },

  async loadIndex() {
    const registry = JSON.parse(await fetchText(`${RAW}/registry.json`, cache));
    const items = [];
    for (const entry of registry.items) {
      if (!wanted.has(entry.name)) {
        items.push({ ...entry, files: [] });
        continue;
      }
      const item = JSON.parse(await fetchText(`${RAW}/public/r/${entry.name}.json`, cache));
      const files = item.files
        .filter((f) => !f.path.endsWith("/page.tsx") && !f.path.endsWith("/layout.tsx") && !f.path.endsWith(".env.example"))
        .map((f) => {
          const rel = f.path.replace(/^registry\/new-york\/(?:blocks|templates)\//, "");
          let content = f.content;
          for (const [from, to] of PATCHES[rel] ?? []) {
            if (!content.includes(from)) throw new Error(`uiception: patch for ${rel} no longer applies: ${from.slice(0, 80)}`);
            content = content.split(from).join(to);
          }
          return { path: f.path, type: f.type === "registry:page" ? "registry:component" : f.type, content };
        });
      const spec = curation.include[entry.name];
      items.push({
        name: entry.name,
        title: spec?.fr[0] ?? item.title,
        description: spec?.fr[1] ?? item.description,
        type: "registry:block",
        dependencies: (item.dependencies ?? []).filter((d) => !/^geist(@|$)/.test(d)).map((d) => (d === "radix-ui" ? "@radix-ui/react-accordion" : d)),
        registryDependencies: item.registryDependencies ?? [],
        files,
      });
    }
    return { items };
  },

  transformSource: (code, { file }) =>
    (/\.css$/.test(file.path) ? code.replace(/(^|[\s,(])\.dark(?=[\s,{.:)])/gm, '$1:is(.dark, [data-theme="dark"])') : code)
      // The page's fonts: `geist` and Google fonts are not loaded.
      .replace(/^import \{[^}]*\} from "geist\/font\/[\w-]+"\n/gm, "")
      .replace(/\$\{Geist(?:Mono|Pixel\w*)\.className\}/g, "font-mono")
      .replace(/\$\{GeistSans\.className\}/g, "font-sans")
      .replace(/(?<![\w-])shadow-(?:xs|sm|md|lg|xl|2xl)(?![\w-])/g, "shadow-none"),

  reportNotes: [
    `Read from the repository ${REPO} at commit ${SHA}: registry.json and each curated block's public/r/<name>.json.`,
    "Blocks that load pictures from uiception.com, show third-party brands or need a package the site does not have are left out with their reason; the others are compared with the blocks Dahomey already lists.",
  ],
};
