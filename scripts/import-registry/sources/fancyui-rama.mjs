// Fancy UI by RamaHerbin (https://fancy-ui.rama.app): animated components for Svelte 5, React and Vue 3.
// Not the same library as Fancy Components (fancycomponents.dev, source `fancy`).
//
// - Licence: MIT, LICENSE of github.com/RamaHerbin/fancy-ui (« Copyright (c) 2025 RamaHerbin »), pinned below.
//   The library has no paid tier.
// - Read: the React edition (react/src, the `fancy-ui-react` package), one folder per component, with the
//   internal hooks and the opt-in sound module the kept components import. The site's registry serves the
//   Svelte and Vue editions only, so the index is built from the folder.
// - Kept: the components Dahomey lists nothing like (fancyui-rama.curation.json `listed`); every other one
//   has a reason (`duplicates`, `excluded`): primitives and AI pieces Dahomey already has, glows, gradients,
//   glass outside the glass section, a new dependency for one item.
// - Previews: the docs' basic example of each component (examples/parity-react, or the Svelte example when
//   there is no React scenario), in French, on Dahomey surfaces and photos (scripts/import-registry/demos/).
import { readFileSync } from "node:fs";
import { dirname, join, posix } from "node:path";
import { fileURLToPath } from "node:url";
import { fetchText } from "../lib/fetch.mjs";

export const SHA = "665c6b1b1fd17a70622f3ee416a335332db11868";
const REPO = "https://github.com/RamaHerbin/fancy-ui";
const RAW = `https://raw.githubusercontent.com/RamaHerbin/fancy-ui/${SHA}`;
const HOME = "https://fancy-ui.rama.app";
const here = dirname(fileURLToPath(import.meta.url));
const cache = join(here, "../.cache/fancyui-rama/text");
const get = (path) => fetchText(`${RAW}/${path}`, cache);
const curation = JSON.parse(readFileSync(join(here, "fancyui-rama.curation.json"), "utf8"));
const LISTED = curation.listed;

/** Path inside the Dahomey source folder: react/src/components/x/… → x/…, internals and sound as they are. */
const relOf = (path) => path.replace(/^react\/src\//, "").replace(/^components\//, "");

function importsOf(code) {
  return [...code.matchAll(/(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)(["'])([^"']+)\1/g)].map((m) => m[2]);
}

function applyList(code, list, where) {
  let out = code;
  for (const [from, to] of list ?? []) {
    if (!out.includes(from)) throw new Error(`fancyui-rama: patch for ${where} no longer applies: ${from.slice(0, 80)}`);
    out = out.split(from).join(to);
  }
  return out;
}

export default {
  id: "fancyui-rama",
  prefix: "rama",
  name: "Fancy UI",
  homepage: HOME,
  registryUrl: `${REPO}/tree/${SHA}/react/src/components`,
  updatedAt: "2026-12-08",
  licence: {
    spdx: "MIT",
    copyright: "Copyright (c) 2025 RamaHerbin",
    url: `${REPO}/blob/${SHA}/LICENSE`,
    thirdParty: [
      `- Source: ${HOME}, Fancy UI by RamaHerbin, React edition (repository ${REPO}, commit ${SHA}: react/src). Not the same library as Fancy Components (fancycomponents.dev). The library has no paid tier.`,
      "- Licence: MIT, LICENSE file of the repository (« Copyright (c) 2025 RamaHerbin »).",
      "- Used in: `registry/dahomey/fancyui-rama/`, installed into `components/dahomey/fancyui-rama/`: the kept components with the internal hooks and the opt-in sound module they import.",
      "- Changes: Dahomey paths (no `.js` import suffixes), a `use client` directive on each component; the gift box's light burst and the sun's halo are off by default, the ribbon draws in the theme's primary; previews in French on Dahomey surfaces and photos.",
      "",
      "```",
      "MIT License",
      "",
      "Copyright (c) 2025 RamaHerbin",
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
    route: "fancyui-rama",
    title: "Fancy UI",
    section: "animations",
    icon: "fancyui-rama",
    lead: "des pièces animées qui ont du caractère : transition de page en datamosh, boule de verre qui se balance, paquet cadeau qui s'ouvre, guirlande d'ampoules, paysage en pixels vu à la loupe, neige en profondeur, récit qui défile de côté, interrupteur soleil, traînée de photos au curseur, vitre qui givre et verre dépoli.",
  },
  preview: { size: "lg", interactive: true, frame: [720, 480] },
  categories: curation.categories,
  category: (item) => LISTED[item.name].category,
  rel: (file) => relOf(file.path),
  title: (item) => LISTED[item.name]?.fr[0] ?? item.name,
  describe: (d) => d,
  exportName: (item) => LISTED[item.name]?.export,

  skip(entry) {
    if (LISTED[entry.name]) return null;
    return curation.duplicates[entry.name] ?? curation.excluded[entry.name] ?? "not curated";
  },

  async loadIndex() {
    const tree = JSON.parse(await fetchText(`https://api.github.com/repos/RamaHerbin/fancy-ui/git/trees/${SHA}?recursive=1`, cache));
    const inRepo = new Set(tree.tree.filter((t) => t.type === "blob" && t.path.startsWith("react/src/")).map((t) => t.path));
    const names = [...new Set([...inRepo].map((p) => p.match(/^react\/src\/components\/([\w-]+)\//)?.[1]).filter(Boolean))].sort();
    const resolve = (spec, from) => {
      if (!spec.startsWith(".")) return null;
      const base = posix.normalize(posix.join(posix.dirname(from), spec)).replace(/\.js$/, "");
      return [base, `${base}.ts`, `${base}.tsx`, `${base}/index.ts`].find((p) => inRepo.has(p) && !/\.js$/.test(p)) ?? null;
    };
    const items = [];
    for (const name of names) {
      const spec = LISTED[name];
      if (!spec) {
        items.push({ name, title: name, type: "registry:ui", files: [] });
        continue;
      }
      const queue = spec.entry.map((f) => `react/src/components/${name}/${f}`);
      const seen = new Set();
      const files = [];
      const packages = new Set();
      while (queue.length) {
        const p = queue.shift();
        if (seen.has(p)) continue;
        seen.add(p);
        if (!inRepo.has(p)) throw new Error(`fancyui-rama: ${p} not in the repository`);
        let content = await get(p);
        const rel = relOf(p);
        for (const s of importsOf(content)) {
          const hit = resolve(s, p);
          if (hit) queue.push(hit);
          else if (!s.startsWith(".") && s !== "react" && s !== "react-dom" && !s.startsWith("react-dom/")) packages.add(s.startsWith("@") ? s.split("/").slice(0, 2).join("/") : s.split("/")[0]);
          else if (s.startsWith(".") && !hit) throw new Error(`fancyui-rama: ${s} from ${p} not found`);
        }
        content = applyList(content, curation.filePatches?.[rel], rel);
        files.push({ path: p, type: /\.css$/.test(p) ? "registry:file" : "registry:ui", content });
      }
      items.push({
        name,
        title: spec.fr[0],
        description: spec.fr[1],
        type: "registry:ui",
        dependencies: [...packages].sort(),
        files,
      });
    }
    return { items };
  },

  // `.js` suffixes (the package is published as ES modules) go: the site and shadcn projects resolve the
  // TypeScript files by name. Components get the client directive (they use hooks and the DOM).
  transformSource: (code, { file }) => {
    const out = code.replace(/((?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)(["'])\.{1,2}\/[^"']+?)\.js\2/g, "$1$2");
    return /\/[A-Z]\w*\.tsx$/.test(file.path) && !/^\s*["']use client["']/.test(out) ? `"use client";\n\n${out}` : out;
  },

  // Every preview is a demo written from the docs' basic example (demos/fancyui-rama/<slug>.tsx).
  async demo() {
    return null;
  },

  reportNotes: [
    `Read from the repository ${REPO} at commit ${SHA}: react/src (the React edition), one folder per component, with the internal hooks and sound module the kept components import.`,
    "Not a shadcn registry for React: the index is built from the components folder. Components Dahomey already lists elsewhere are left out as duplicates (see fancyui-rama.curation.json).",
  ],
};
