// Chamaac (https://chamaac.com): an MIT library of animated React components (Tailwind v4, Motion), served as
// a shadcn registry from its repository.
//
// - Licence: MIT, LICENSE of github.com/amarnathdhumal/chamaac (« Copyright (c) 2026 Amarnath »), pinned below.
//   Everything is read from the repository at that commit (registry.json, the files it lists, the site's demos
//   in app/components/**/<name>-demo.tsx).
// - Strict filtering: the WebGL shaders (three / @react-three/fiber: lightning, nebulas, liquid chrome, caustics,
//   glowing grids) are glows and decorative gradients the house style forbids, and would add three's React
//   renderer; the shimmer and glowing-border buttons too. GSAP is not used by any kept item (it stays reserved).
// - Kept: the animated icon set (drawn on Motion, lucide-style 24-px strokes, currentColor), and the few buttons
//   and sections Dahomey has no equivalent for. Tabler icons become lucide-react; stock photos become Dahomey's.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { fetchText } from "../lib/fetch.mjs";
import { extractPreview } from "../lib/preview-extract.mjs";

export const SHA = "1ad2c5a108c49d35f8a9524d64473c6f30ab3056";
const REPO = "https://github.com/amarnathdhumal/chamaac";
const RAW = `https://raw.githubusercontent.com/amarnathdhumal/chamaac/${SHA}`;
const here = dirname(fileURLToPath(import.meta.url));
const get = (path) => fetchText(`${RAW}/${path}`, join(here, "../.cache/chamaac/text"));
const curation = JSON.parse(readFileSync(join(here, "chamaac.curation.json"), "utf8"));
const LISTED = curation.listed;
const NEUTRAL = Object.entries(curation.neutral ?? {}).sort((a, b) => b[0].length - a[0].length);
const neutral = (code) => NEUTRAL.reduce((out, [from, to]) => out.split(from).join(to), code);

function patch(code, list, where) {
  let out = code;
  for (const [from, to] of list ?? []) {
    if (!out.includes(from)) throw new Error(`chamaac ${where}: patch no longer applies (${from.slice(0, 60)}…)`);
    out = out.split(from).join(to);
  }
  return out;
}

export default {
  id: "chamaac",
  prefix: "chamaac",
  name: "Chamaac",
  homepage: "https://chamaac.com",
  registryUrl: `${RAW}/registry.json`,
  sourceUrls: ["https://chamaac.com/r/"],
  updatedAt: "2026-12-08",
  scheme: "light",
  licence: {
    spdx: "MIT",
    copyright: "Copyright (c) 2026 Amarnath",
    url: `${REPO}/blob/${SHA}/LICENSE`,
    thirdParty: [
      `- Source: https://chamaac.com, Chamaac by Amarnath (shadcn registry; repository ${REPO}, commit ${SHA}).`,
      "- Licence: MIT, LICENSE file of the repository (« MIT License  Copyright (c) 2026 Amarnath »).",
      "- Used in: `registry/dahomey/chamaac/`, installed into `components/dahomey/chamaac/`: the animated icons and the kept buttons and sections.",
      "- Icon drawings: the animated icons trace Tabler Icons outlines (MIT, Copyright (c) 2020-2026 Paweł Kuna, https://github.com/tabler/tabler-icons), animated by Chamaac.",
      "- Changes: Dahomey paths and colour tokens; demo photos replaced by Dahomey's own; Tabler icons swapped for lucide-react. The WebGL shaders and glowing or shimmering items are not included.",
      "",
      'MIT License. Copyright (c) 2026 Amarnath. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.',
    ].join("\n"),
  },
  page: {
    route: "chamaac",
    title: "Chamaac",
    section: "animations",
    icon: "chamaac",
    lead: "des icônes animées au trait (cloche qui sonne, cœur qui bat, enveloppe qui s'ouvre…), quelques boutons et des sections d'étapes, animés avec Motion. Les shaders lumineux de la bibliothèque ne sont pas repris.",
  },
  preview: { size: "sm", interactive: true, categoryWidth: curation.categoryWidth, categorySize: curation.categorySize, perItem: curation.previewProps },
  categories: curation.categories,
  category: (item) => LISTED[item.name],
  title: (item) => curation.fr?.[item.name]?.[0] ?? item.title ?? item.name,
  rel: (file) => file.path.replace(/^registry\/chamaac\//, ""),
  describe: (d) => d,

  async loadIndex() {
    const registry = JSON.parse(await get("registry.json"));
    const items = [];
    for (const entry of registry.items) {
      if (!LISTED[entry.name]) {
        items.push({ name: entry.name, files: [] });
        continue;
      }
      const files = [];
      for (const f of entry.files ?? []) files.push({ path: f.path, type: "registry:ui", content: await get(f.path) });
      items.push({
        name: entry.name,
        title: entry.title ?? entry.name,
        description: curation.fr?.[entry.name]?.[1] ?? entry.description ?? "",
        type: "registry:ui",
        dependencies: (entry.dependencies ?? []).filter((d) => !/^@tabler\//.test(d)).concat((entry.dependencies ?? []).some((d) => /^@tabler\//.test(d)) ? ["lucide-react"] : []),
        registryDependencies: (entry.registryDependencies ?? []).filter((d) => d !== "utils"),
        files,
      });
    }
    return { items };
  },
  skip(entry) {
    if (LISTED[entry.name]) return null;
    const why = curation.exclude?.[entry.name];
    return why ? `${curation.excludeReasons[why[0]]}${why[1] ? `: ${why[1]}` : ""}` : "not listed";
  },
  externals: { "@/lib/utils": "@/lib/utils" },

  transformSource: (code) => neutral(code),
  transformFile: (code, { rel }) => patch(code, curation.filePatches?.[rel], rel),

  async demo(item) {
    const path = curation.demoPaths?.[item.name];
    if (!path) return null;
    const src = patch(await get(path), curation.demoSourcePatches?.[item.name], `demo ${item.name}`);
    const entry = src.match(/export default function (\w+)/)?.[1] ?? src.match(/export default (\w+);/)?.[1];
    // The demo sits next to its component on the site: `./<name>` is the item's own file.
    const own = (s) => s.replace(/^\.\/([\w-]+)$/, "@/registry/chamaac/$1/$1");
    const r = extractPreview(neutral(src).replace(/\nexport default \w+;\s*$/, "\n"), { entry, dropModules: (s) => /^@\/(?!registry\/chamaac\/)|^\.\.\//.test(s), mapModule: own });
    if (!r?.code) throw new Error(`no preview (${r?.missing?.join(", ") ?? "entry not found"})`);
    return { code: r.code, origin: "registry/chamaac/__demo__/x.tsx" };
  },

  reportNotes: [`Read at commit ${SHA} of ${REPO} (registry.json, its files, app/components/**/<name>-demo.tsx).`],
};
