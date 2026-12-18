// soonish (https://soonish.rushikeshmahajan.com): an MIT set of 91 loading animations, each on a 5×5 grid of
// dots, drawn in plain CSS by one engine (<Loader name="…" />), with one named wrapper per loader.
//
// - Licence: MIT, LICENSE of github.com/rushikeshmahajann/soonish (« Copyright (c) 2026 Rushikesh
//   Mahajan »), pinned below. The repository's registry is generated (scripts/build-registry.ts): the same
//   items are built here from the package at that commit — the engine (`soonish`, its CORE_FILES) and one
//   wrapper per loader, written with the script's own template (wrapperSource).
// - Colour: the site draws every loader in its accent (color="var(--brand)"); here the default colour is the
//   theme's --primary instead of the package's per-loader pastels (unreadable on a light page).
// - Left out: the loaders the repository says are ported from the dot-matrix reference (dotmatrix.zzzzshawn,
//   whose licence forbids republishing them), the two whose effect is a glow halo, and the dot-grid loaders
//   Dahomey already has from Atom Loader.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { fetchText } from "../lib/fetch.mjs";

export const SHA = "20da97a944d5954467d014a0dcaa5b8f58daad0d";
const REPO = "https://github.com/rushikeshmahajann/soonish";
const RAW = `https://raw.githubusercontent.com/rushikeshmahajann/soonish/${SHA}`;
const here = dirname(fileURLToPath(import.meta.url));
const get = (path) => fetchText(`${RAW}/${path}`, join(here, "../.cache/soonish/text"));
const curation = JSON.parse(readFileSync(join(here, "soonish.curation.json"), "utf8"));

const SRC = "packages/soonish/src";
// scripts/build-registry.ts, CORE_FILES: the runtime import graph of <Loader />.
const CORE_FILES = ["index.ts", "Loader.tsx", "types.ts", "layout.ts", "data/loaders.ts", "engine/generated.ts", "engine/compile.ts", "engine/field.ts", "styles/base.css", "styles/fields.generated.css"];
const pascal = (slug) => slug.replace(/(^|-)([a-z0-9])/g, (_, __, c) => c.toUpperCase());
// scripts/build-registry.ts, wrapperSource.
const wrapperSource = (slug) => `import { Loader, type LoaderProps } from "..";

export type ${pascal(slug)}LoaderProps = Omit<LoaderProps, "name">;

/** The "${slug}" loader from soonish. Accepts every <Loader /> prop except \`name\`. */
export function ${pascal(slug)}Loader(props: ${pascal(slug)}LoaderProps) {
  return <Loader name="${slug}" {...props} />;
}
`;

/** House style: the theme's primary as the default colour, and no glow layer. */
function adapt(code, rel) {
  let out = code;
  if (rel === "Loader.tsx") {
    out = out.replace(/const DEFAULT_ANIMATION_COLORS: Record<string, string> = \{[\s\S]*?\n\};\n\n/, "");
    out = out.replace(/color \?\? DEFAULT_ANIMATION_COLORS\[def\.animName\] \?\? 'oklch\([^)]*\)'/, "color ?? 'var(--primary)'");
    out = out.replace(/color \?\? 'oklch\([^)]*\)'/g, "color ?? 'var(--primary)'");
    if (/oklch\(/.test(out)) throw new Error("soonish Loader.tsx: a literal colour is left");
  }
  if (rel.endsWith(".css")) {
    out = out.replace(/var\(--loader-color, oklch\([^)]*\)\)/g, "var(--loader-color, var(--primary))");
    // The glow channel is a blurred radial halo behind each dot (forbidden): the layer is not drawn.
    out = out.replace(/\.hl-matrix \.hl-px::after \{[\s\S]*?\n\}\n/, "");
  }
  return out;
}

export default {
  id: "soonish",
  prefix: "soonish",
  name: "soonish",
  homepage: "https://soonish.rushikeshmahajan.com",
  registryUrl: `${REPO} (${SRC})`,
  updatedAt: "2026-12-08",
  licence: {
    spdx: "MIT",
    copyright: "Copyright (c) 2026 Rushikesh Mahajan",
    url: `${REPO}/blob/${SHA}/LICENSE`,
    thirdParty: [
      `- Source: https://soonish.rushikeshmahajan.com, soonish by Rushikesh Mahajan (repository ${REPO}, commit ${SHA}).`,
      "- Licence: MIT, LICENSE file of the repository (« MIT License  Copyright (c) 2026 Rushikesh Mahajan »).",
      "- Used in: `registry/dahomey/soonish/`, installed into `components/dahomey/soonish/`: the loader engine (`soonish-soonish`, the package's runtime files and stylesheets) and one named wrapper per loader (`loaders/<name>.tsx`, the repository's registry template).",
      "- Changes: Dahomey paths; the default colour is the theme's --primary (the site draws them in its accent) instead of per-loader pastels; the glow layer of the compiled fields is not drawn. Loaders the repository marks as ported from the dot-matrix reference are not included.",
      "",
      'MIT License. Copyright (c) 2026 Rushikesh Mahajan. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.',
    ].join("\n"),
  },
  theme: false,
  page: {
    route: "soonish",
    title: "soonish",
    section: "animations",
    icon: "soonish",
    lead: "des indicateurs de chargement sur une grille de 5 × 5 points, en CSS pur, sans crochet ni JavaScript à l'image : ondes, états d'agent, mandalas, rebonds. Ils prennent la couleur primaire du thème et s'arrêtent avec le mouvement réduit.",
  },
  preview: { size: "sm", props: { size: 44, dotSize: 6, speed: 0.65 }, detailProps: { size: 96, dotSize: 14, speed: 0.65 } },
  categories: curation.categories,
  category: (item) => curation.listed[item.name],
  title: (item) => curation.fr?.[item.name]?.[0] ?? item.name,
  rel: (file) => file.path,

  async loadIndex() {
    const types = await get(`${SRC}/types.ts`);
    const union = types.match(/export type LoaderName =([\s\S]*?);/)[1];
    const names = [...union.matchAll(/'([a-z0-9-]+)'/g)].map((m) => m[1]);
    const core = [];
    for (const f of CORE_FILES) core.push({ path: f, type: "registry:lib", content: adapt(await get(`${SRC}/${f}`), f) });
    const items = [{ name: "soonish", title: "soonish", description: "Le moteur des chargements soonish : <Loader name=\"…\" />, ses données et ses feuilles de style.", type: "registry:lib", files: core, dependencies: [], registryDependencies: [] }];
    for (const n of names) {
      items.push({
        name: n,
        title: n,
        description: curation.fr?.[n]?.[1] ?? "",
        type: "registry:ui",
        files: [{ path: `loaders/${n}.tsx`, type: "registry:ui", content: wrapperSource(n) }],
        dependencies: [],
        registryDependencies: ["soonish"],
      });
    }
    return { items };
  },
  skip(entry) {
    if (entry.name === "soonish" || curation.listed[entry.name]) return null;
    const why = curation.exclude?.[entry.name];
    return why ? `${curation.excludeReasons[why[0]]}${why[1] ? `: ${why[1]}` : ""}` : "not listed";
  },
  listed: (item) => Boolean(curation.listed[item.name]),
  exportName: (item) => (item.name === "soonish" ? "Loader" : `${pascal(item.name)}Loader`),

  reportNotes: [
    `Built from ${SRC} at commit ${SHA} of ${REPO}, as scripts/build-registry.ts builds the registry (engine + one wrapper per loader).`,
    "Default colour: the theme's --primary (the site uses its accent); the glow layer of the compiled fields is not drawn.",
  ],
};
