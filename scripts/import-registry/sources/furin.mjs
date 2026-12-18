// Furin (https://furin.dev): animated React components, each a TypeScript file and its own plain CSS file.
// Only the 92 free components are read.
//
// - Licence: https://furin.dev/docs/licenses/ (read 2026-12-08): « The 92 free components and the furin-ui
//   package use the MIT license, © 2026 Marcelo Treviño Velázquez »; the 136 Pro components are under a
//   commercial licence. The free set is the public shadcn registry https://furin.dev/r/registry.json (92
//   entries, the same 92 as the npm package furin-ui@0.2.0, whose LICENSE reads « MIT License  Copyright (c)
//   2026 Marcelo Treviño Velázquez »). Pro items are served only by a private, licence-gated registry: none is
//   listed, fetched or read. No public repository: the SHA-256 of every item JSON used is in
//   furin.provenance.json.
// - Kept: the few free items that are neither an effect Dahomey forbids (aurora, chrome, gold foil, holographic
//   foils, glows, sheens, mesh gradients…), nor a canvas drawn in fixed colours, nor a duplicate. Their
//   literal colours become Dahomey tokens; the two real liquid-glass pieces go to « Verre et liquid glass ».
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const SITE = "https://furin.dev";
const here = dirname(fileURLToPath(import.meta.url));
const curation = JSON.parse(readFileSync(join(here, "furin.curation.json"), "utf8"));
const provenance = JSON.parse(readFileSync(join(here, "furin.provenance.json"), "utf8"));
const NEUTRAL = Object.entries(curation.neutral ?? {}).sort((a, b) => b[0].length - a[0].length);
const neutral = (code) => NEUTRAL.reduce((out, [from, to]) => out.split(from).join(to), code);

export const sha256 = (text) => createHash("sha256").update(text).digest("hex");

export default {
  id: "furin",
  prefix: "furin",
  name: "Furin",
  homepage: SITE,
  registryUrl: `${SITE}/r/registry.json`,
  itemUrl: (name) => `${SITE}/r/${name}.json`,
  sourceUrls: [`${SITE}/r/`],
  scheme: "dark",
  updatedAt: "2026-12-08",
  licence: {
    spdx: "MIT",
    copyright: "Copyright (c) 2026 Marcelo Treviño Velázquez",
    url: `${SITE}/docs/licenses/`,
    thirdParty: [
      `- Source: ${SITE}, Furin, free components only, read from the public registry ${SITE}/r/registry.json on 2026-12-08 (the same 92 items as the npm package furin-ui@0.2.0). No public repository: the SHA-256 of each item JSON used is in scripts/import-registry/sources/furin.provenance.json.`,
      `- Licence: MIT for the 92 free components (${SITE}/docs/licenses/: « The 92 free components and the furin-ui package use the MIT license, © 2026 Marcelo Treviño Velázquez »). Furin Pro (commercial licence) is not used, fetched or read.`,
      "- Used in: `registry/dahomey/furin/`, installed into `components/dahomey/furin/`: each kept item's .tsx and .css.",
      "- Changes: Dahomey paths; literal colours mapped onto Dahomey's tokens (primary, brand-2/3, surfaces, ink), so the items follow the ten themes in light and dark.",
      "",
      'MIT License. Copyright (c) 2026 Marcelo Treviño Velázquez. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.',
    ].join("\n"),
  },
  page: {
    route: "furin",
    title: "Furin",
    section: "composants",
    icon: "furin",
    lead: "composants animés en React et CSS simple, sans dépendance : texte emporté par le vent, mot sur tambour à ressort, infobulle suspendue au curseur, carillon de verre qui tinte, fiole qui se remplit, et deux pièces en vrai verre liquide. Les composants gratuits seulement.",
  },
  preview: { size: "md", interactive: true, categoryWidth: curation.categoryWidth, categorySize: curation.categorySize, perItem: curation.previewProps },
  categories: curation.categories,
  category: (item) => curation.listed[item.name],
  title: (item) => curation.fr?.[item.name]?.[0] ?? item.title,
  describe: (d) => d,
  rel: (file) => file.path.replace(/^registry\//, ""),

  skip(entry) {
    if (curation.listed[entry.name]) return null;
    const why = curation.exclude?.[entry.name];
    return why ? `${curation.excludeReasons[why[0]]}${why[1] ? `: ${why[1]}` : ""}` : "not listed";
  },
  async prepare(item) {
    // Provenance: the JSON read must be the one recorded.
    // Hash of the files as served (path and content of each), recorded the first time they are read.
    const got = sha256(JSON.stringify(item.files.map((f) => [f.path, f.content])));
    const recorded = provenance.items[item.name];
    if (recorded && recorded !== got) throw new Error(`furin ${item.name}: item files changed since they were recorded (${got})`);
    if (!recorded) {
      provenance.items[item.name] = got;
      writeFileSync(join(here, "furin.provenance.json"), `${JSON.stringify(provenance, null, 1)}\n`);
    }
    item.description = curation.fr?.[item.name]?.[1] ?? item.description;
    return null;
  },
  // Previews: the components themselves, except the two glass pieces, shown over a Dahomey photo (demos/furin/).
  demo: async () => null,
  transformSource: (code) => neutral(code),
  transformFile(code, { rel }) {
    let out = code;
    for (const [from, to] of curation.filePatches?.[rel] ?? []) {
      if (!out.includes(from)) throw new Error(`furin ${rel}: patch no longer applies (${from.slice(0, 60)}…)`);
      out = out.split(from).join(to);
    }
    // Furin draws on a dark stage: its translucent whites are the ink (the glass pieces keep their white highlights).
    if (!/^(glass-button|lens-cursor)\//.test(rel)) out = out.replace(/rgba\(\s*255\s*,\s*255\s*,\s*255\s*,\s*([\d.]+)\s*\)/g, (_, a) => `color-mix(in srgb, var(--foreground) ${Math.round(Number(a) * 100)}%, transparent)`);
    return out;
  },
  reportNotes: [
    `Read from the public free registry ${SITE}/r/registry.json (92 items, identical to npm furin-ui@0.2.0); Pro never fetched. SHA-256 of each JSON in furin.provenance.json.`,
  ],
};
