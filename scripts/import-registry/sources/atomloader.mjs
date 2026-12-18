// AtomLoader: 590 CSS dot-matrix loaders, plus the universal loader that draws any of them.
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { fetchText } from "../lib/fetch.mjs";

const REPO = "https://raw.githubusercontent.com/HimanshuTamoli24/loader/ab59c3f08cfc3a70041c39baf1421bf45f0670d4";
const cache = join(dirname(fileURLToPath(import.meta.url)), "../.cache/atomloader");

// The registry ships the components without the stylesheet they draw with (it lives in the
// site's globals.css): take the loader rules from the repository, pinned to one commit.
const globals = await fetchText(`${REPO}/app/globals.css`, cache);
const start = globals.indexOf(".atom-loader,\n.dot-loader {");
const end = globals.indexOf("@theme inline");
if (start < 0 || end < 0) throw new Error("atomloader: loader rules not found in globals.css");
const css = globals
  .slice(start, end)
  // The site's own background dots, not part of a loader.
  .replace(/\.matrix-grid \{[\s\S]*?\n\}\n/, "")
  .replace(/\.matrix-dot \{[\s\S]*?\n\}\n/, "")
  .replace(/@keyframes matrix-pulse \{[\s\S]*?\n\}\n/, "")
  // Glows are not in the house style: `bloom` stays in the API and draws nothing.
  .replace(/\/\* Bloom \/ Subtle Glow Effect \*\/\n\.atom-loader\.has-bloom span\.active,\n\.dot-loader\.has-bloom span\.active \{[\s\S]*?\n\}\n/, "")
  .trim();
if (/drop-shadow/.test(css)) throw new Error("atomloader: the bloom glow is still in the stylesheet");

const FAMILIES = {
  dot: "points",
  grid: "grilles",
  matrix: "grilles",
  checker: "grilles",
  maze: "grilles",
  barcode: "grilles",
  square: "carres",
  diamond: "carres",
  cross: "carres",
  x: "carres",
  plus: "carres",
  circle: "cercles",
  ring: "cercles",
  orbit: "cercles",
  ripple: "cercles",
  lens: "cercles",
  target: "cercles",
  radar: "cercles",
  atom: "cercles",
  sun: "cercles",
  compass: "cercles",
  triangle: "polygones",
  hex: "polygones",
  pentagon: "polygones",
  pyramid: "polygones",
  prism: "polygones",
  star: "polygones",
  wave: "ondes",
  spiral: "ondes",
  vortex: "ondes",
  infinity: "ondes",
  tunnel: "ondes",
  dna: "ondes",
  chain: "ondes",
  chevron: "fleches",
  stair: "fleches",
  heart: "formes",
  flower: "formes",
  snowflake: "formes",
  gear: "formes",
  burst: "eclats",
  space: "eclats",
  abstract: "abstraits",
};

export default {
  id: "atomloader",
  prefix: "atom",
  name: "AtomLoader",
  homepage: "https://atomloader.roothq.tech",
  registryUrl: "https://atomloader.roothq.tech/r/registry.json",
  itemUrl: (name) => `https://atomloader.roothq.tech/r/${name}.json`,
  namespace: "@atomloader",
  sourceUrls: ["https://atomloader.roothq.tech/r/"],
  licence: {
    spdx: "MIT",
    copyright: "Copyright (c) Himanshu Tamoli",
    url: "https://github.com/HimanshuTamoli24/loader",
    thirdParty: [
      "- Source: https://atomloader.roothq.tech (https://github.com/HimanshuTamoli24/loader, commit ab59c3f).",
      "- Licence: MIT, as stated in the project README (« MIT © Himanshu Tamoli ») and in the site's metadata. The repository has no LICENSE file.",
      "- Used in: `registry/dahomey/atomloader/` (the loaders and their stylesheet), installed into `components/dahomey/atomloader/`.",
      "- Changes: Dahomey paths and colour tokens, the loader stylesheet shipped with each item, the bloom glow removed.",
      "",
      "MIT License. Copyright (c) Himanshu Tamoli. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the \"Software\"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED \"AS IS\", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.",
    ].join("\n"),
  },
  scheme: "light",
  page: {
    route: "chargements",
    title: "Chargements",
    section: "animations",
    icon: "dots",
    lead: "Des indicateurs de chargement en matrice de points, animés en CSS : un seul fichier par motif, sans dépendance. Ils prennent la couleur du texte qui les entoure et s'arrêtent avec le mouvement réduit.",
  },
  preview: { props: { dotSize: 6, gap: 4 }, detailProps: { dotSize: 12, gap: 7 }, className: "text-primary", size: "sm" },
  categories: {
    universel: "Universel",
    points: "Points",
    grilles: "Grilles",
    carres: "Carrés et croix",
    cercles: "Cercles et orbites",
    polygones: "Polygones",
    ondes: "Ondes et spirales",
    fleches: "Flèches",
    formes: "Formes",
    eclats: "Éclats",
    abstraits: "Abstraits",
  },
  category: (item) => (item.name === "atom-loader" ? "universel" : FAMILIES[item.name.split("-")[0]]),
  // The universal loader keeps its name; the others drop the « -loader » suffix in titles only.
  slug: (name) => name,
  title: (item) => item.title,
  // Every loader draws with the shared stylesheet: ship it with each item and import it.
  extraFiles: [{ rel: "atom-loader.css", title: "The loader stylesheet", content: `${css}\n`, addTo: () => true }],
  transformFile: (code, { rel }) => (/\.tsx$/.test(rel) && !code.includes('import "./atom-loader.css"') ? code.replace(/(import React[^\n]*\n)/, `$1import "./atom-loader.css";\n`) : code),
  acknowledged: { gradient: "opt-in `gradient` prop (several dot colours), off by default" },
  reportNotes: [
    "Every loader has an opt-in `gradient` prop (dots in several colours) and a `bloom` prop. Both are off by default. The gradient helper is kept as the source wrote it. The bloom glow was removed from the stylesheet, so `bloom` now draws nothing.",
    "The registry serves the components without their stylesheet, which lives in the site's globals.css. The loader rules were taken from the repository (commit ab59c3f) and ship as `atom-loader.css` with every item, imported by the component.",
    "The repository has no LICENSE file. The MIT licence is stated in its README and in the site's metadata.",
  ],
  exclude: {},
};
