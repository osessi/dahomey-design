// fibo (https://fibo.toribryan.com): an achromatic design system on shadcn/ui and Base UI, with a few
// « special components » of its own (chapter scrubber, sticker avatar, pixel snail, voice memo…).
//
// - Licence: MIT, LICENSE of github.com/toribryan/fibo (« MIT License  Copyright (c) 2026 Tori Bryan »),
//   commit pinned below. No paid tier.
// - Items and files: the shadcn registry the docs serve (https://fibo.toribryan.com/r/<name>.json, built
//   from packages/ui at that commit); the SHA-256 of every JSON used is in fibo.provenance.json.
// - Listed: only fibo's own components and blocks that Dahomey does not have. Its primitives (button,
//   dialog, select, calendar, data table, command menu…) install with them, unlisted. Its three themes
//   are not used (Dahomey has its own).
// - Previews: the first demo of each docs page (apps/docs/components/demos/<name>.tsx in the repository),
//   else the component with the args of its Storybook story (demos/fibo/).
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { fetchText } from "../lib/fetch.mjs";
import { ROSETTE_KIT, rosettes } from "../lib/rosette.mjs";

export const SHA = "46cf883deff8a459b5ffe90c5043e38621b32f16";
const REPO = "https://github.com/toribryan/fibo";
const RAW = `https://raw.githubusercontent.com/toribryan/fibo/${SHA}`;
const SITE = "https://fibo.toribryan.com";
const here = dirname(fileURLToPath(import.meta.url));
const cache = join(here, "../.cache/fibo/text");
const curation = JSON.parse(readFileSync(join(here, "fibo.curation.json"), "utf8"));
const LISTED = curation.listed;
const provenanceFile = join(here, "fibo.provenance.json");

const patch = (code, list, where) => {
  let out = code;
  for (const [from, to] of list ?? []) {
    if (!out.includes(from)) throw new Error(`fibo ${where}: patch no longer applies (${from.slice(0, 60)}…)`);
    out = out.split(from).join(to);
  }
  return out;
};
const neutral = (code) => Object.entries(curation.people ?? {}).reduce((out, [from, to]) => out.split(from).join(to), code);
/** Radii above 12 px come down to Dahomey's 12. */
const radii = (code) => code.replace(/\brounded-(?:2xl|3xl|4xl)\b/g, "rounded-xl").replace(/rounded-\[(?:14|16|18|20|22|24|28|32)px\]/g, "rounded-[12px]");

async function demoOf(name) {
  const file = curation.demos?.[name];
  if (!file) return null;
  const code = await fetchText(`${RAW}/apps/docs/components/demos/${file.path}`, cache);
  // Only the demo the docs page leads with is kept as the default export.
  const out = code.replace(/@workspace\/ui\/components\//g, "@/components/ui/").replace(/@workspace\/ui\/lib\//g, "@/lib/").replace(/@workspace\/ui\/hooks\//g, "@/hooks/");
  return `${out}\nexport default ${file.export};\n`;
}

export default {
  id: "fibo",
  prefix: "fibo",
  name: "fibo",
  homepage: SITE,
  registryUrl: `${SITE}/r/registry.json`,
  sourceUrls: [`${SITE}/r/`],
  updatedAt: "2026-12-08",
  licence: {
    spdx: "MIT",
    copyright: "Copyright (c) 2026 Tori Bryan",
    url: `${REPO}/blob/${SHA}/LICENSE`,
    thirdParty: [
      `- Source: ${SITE}, fibo (repository ${REPO}, commit ${SHA}; items read from the registry the docs serve, ${SITE}/r/<name>.json, SHA-256 of each JSON in scripts/import-registry/sources/fibo.provenance.json).`,
      "- Licence: MIT, LICENSE file of the repository (« MIT License  Copyright (c) 2026 Tori Bryan »). No paid tier.",
      "- Used in: `registry/dahomey/fibo/`, installed into `components/dahomey/fibo/`: fibo's own components and blocks Dahomey did not have (chapter scrubber, sticker avatar, pixel snail, jump bar, floating nav, token flow, integration visual, sitemap…), with the primitives they use. The site's previews are the demos of fibo's docs.",
      "- Changes: fibo's tokens drawn from Dahomey's, radii down to 12 px, the check mark drawn as Dahomey's rosette. fibo's themes and its brand (name, rabbit) are not used.",
      "",
      'MIT License. Copyright (c) 2026 Tori Bryan. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.',
    ].join("\n"),
  },
  scheme: "light",
  cssVars: curation.cssVars,
  page: {
    route: "fibo",
    title: "fibo",
    section: "composants",
    icon: "fibo",
    lead: "les composants propres au système fibo : une réglette de chapitres qui gonfle sous le pointeur, un avatar découpé comme un autocollant, un escargot en pixels qui patiente, une barre pour sauter aux messages non lus, une navigation flottante de téléphone, un plan du site lisible. Ses primitives, que Dahomey a déjà, s'installent avec eux.",
  },
  preview: { size: "md", interactive: true, categoryWidth: curation.categoryWidth, categoryFrame: curation.categoryFrame, categorySize: curation.categorySize },
  categories: curation.categories,
  category: (item) => LISTED[item.name] ?? "visuels",
  title: (item) => curation.fr?.[item.name]?.[0] ?? item.title ?? item.name,
  describe: (d) => d,
  externals: {},
  rel: (file) => file.path.replace(/^registry\//, ""),
  // shadcn's own utils: Dahomey's lib/utils.
  equivalents: { utils: null },

  async loadIndex({ fetcher }) {
    const registry = await fetcher.getJson(`${SITE}/r/registry.json`);
    const items = [];
    const provenance = { repository: REPO, commit: SHA, fetched: "2026-12-08", files: {} };
    for (const entry of registry.items) {
      const keep = LISTED[entry.name] || curation.parts.includes(entry.name);
      let full = entry;
      if (keep) {
        full = await fetcher.getJson(`${SITE}/r/${entry.name}.json`);
        provenance.files[`${entry.name}.json`] = createHash("sha256").update(JSON.stringify(full)).digest("hex");
      }
      items.push({
        name: entry.name,
        title: entry.title ?? entry.name,
        description: curation.fr?.[entry.name]?.[1] ?? entry.description ?? "",
        type: entry.type === "registry:block" ? "registry:block" : "registry:ui",
        dependencies: full.dependencies ?? [],
        registryDependencies: (full.registryDependencies ?? []).filter((d) => d !== "utils"),
        files: keep ? full.files.map((f) => ({ path: f.path, type: f.type === "registry:lib" ? "registry:lib" : f.type === "registry:hook" ? "registry:hook" : "registry:ui", content: f.content })) : [],
      });
    }
    writeFileSync(provenanceFile, `${JSON.stringify(provenance, null, 1)}\n`);
    return { items };
  },

  skip(entry) {
    if (LISTED[entry.name] || curation.parts.includes(entry.name)) return null;
    const why = curation.exclude?.[entry.name];
    if (why) return why;
    return "not listed";
  },
  listed: (item) => Boolean(LISTED[item.name]),

  transformSource: (code) => radii(rosettes(neutral(code)).code),
  extraFiles: [{ rel: "kit/rosette.tsx", title: "Rosette (Dahomey)", content: ROSETTE_KIT, addTo: (item) => item.files.some((f) => rosettes(f.content ?? "").used) }],
  transformFile: (code, { rel }) => patch(code, curation.filePatches?.[rel], rel),

  async demo(item) {
    const code = await demoOf(item.name);
    if (!code) return null;
    return radii(rosettes(patch(neutral(code), curation.demoPatches?.[item.name], `demo ${item.name}`)).code);
  },

  reportNotes: [
    `Registry ${SITE}/r/ (built from ${REPO} at ${SHA}); SHA-256 of each JSON in sources/fibo.provenance.json.`,
    "Only fibo's own components and blocks Dahomey did not have are listed; its primitives install with them.",
    ...Object.entries(curation.duplicates ?? {}).map(([name, twin]) => `Installable, not listed (duplicate): ${name}, twin of ${twin}.`),
  ],
};
