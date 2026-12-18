// tweenly (https://trytweenly.vercel.app): animated React components on motion (and GSAP for some).
//
// - Licence: MIT, LICENSE of github.com/mirukullacode/tweenly (« MIT License  Copyright (c) 2026
//   Manjunath Irukulla »), pinned below (branch master). Sponsorships exist; no component is paid.
// - Items and files: registry.json of the repository at the pinned commit.
// - Listed: the components Dahomey does not have yet. GSAP components are left out (GSAP is reserved
//   for Avara on the site), so are the canvas pieces drawn in a literal brand colour, the glare and
//   spotlight effects, and the duplicates. The site's runner mini-game is not a registry item.
// - Previews: the component with its documented defaults; the stamp card and hover media with a demo
//   written from their docs example (Dahomey's own photos and sample text).
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { fetchText } from "../lib/fetch.mjs";
import { ROSETTE_KIT, rosettes } from "../lib/rosette.mjs";

export const SHA = "27689ab5727f50f0270e4ebac3235dbec0571eb8";
const REPO = "https://github.com/mirukullacode/tweenly";
const RAW = `https://raw.githubusercontent.com/mirukullacode/tweenly/${SHA}`;
const SITE = "https://trytweenly.vercel.app";
const here = dirname(fileURLToPath(import.meta.url));
const cache = join(here, "../.cache/tweenly/text");
const get = (path) => fetchText(`${RAW}/${path}`, cache);
const curation = JSON.parse(readFileSync(join(here, "tweenly.curation.json"), "utf8"));
const LISTED = curation.listed;

const neutral = (code) => Object.entries(curation.people ?? {}).reduce((out, [from, to]) => out.split(from).join(to), code);
const patch = (code, list, where) => {
  let out = code;
  for (const [from, to] of list ?? []) {
    if (!out.includes(from)) throw new Error(`tweenly ${where}: patch no longer applies (${from.slice(0, 60)}…)`);
    out = out.split(from).join(to);
  }
  return out;
};
// The source's brand orange (its default accent) is the theme colour; written before the theme mapping.
const accent = (code) => code.replace(/["']#(?:ff4d12|ff6a2b|f0591f)["']/gi, '"var(--primary)"');

export default {
  id: "tweenly",
  prefix: "tweenly",
  name: "tweenly",
  homepage: SITE,
  registryUrl: `${RAW}/registry.json`,
  sourceUrls: ["http://localhost:3000/r/"],
  updatedAt: "2026-12-08",
  licence: {
    spdx: "MIT",
    copyright: "Copyright (c) 2026 Manjunath Irukulla",
    url: `${REPO}/blob/${SHA}/LICENSE`,
    thirdParty: [
      `- Source: ${SITE}, tweenly (repository ${REPO}, branch master, commit ${SHA}, registry.json).`,
      "- Licence: MIT, LICENSE file of the repository (« MIT License  Copyright (c) 2026 Manjunath Irukulla »). No paid tier.",
      "- Used in: `registry/dahomey/tweenly/`, installed into `components/dahomey/tweenly/`: the components Dahomey did not have (expanding subscribe field, elastic switch, postage stamp card, hover media, dot chart). The site's previews render them with their documented defaults.",
      "- Changes: its brand orange and panel colour drawn from Dahomey's tokens, sample text neutral. GSAP components, canvas pieces in a literal brand colour, glare and spotlight effects and the runner mini-game are not used.",
      "",
      'MIT License. Copyright (c) 2026 Manjunath Irukulla. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.',
    ].join("\n"),
  },
  scheme: "light",
  cssVars: { "--brand": "--primary", "--panel": "--surface-1" },
  page: {
    route: "tweenly",
    title: "tweenly",
    section: "animations",
    icon: "tweenly",
    lead: "composants animés au ressort : un bouton qui s'ouvre en champ d'inscription, un interrupteur élastique, un timbre-poste qu'on oblitère, une image qui suit le curseur, un graphique en points. Seuls ceux que Dahomey n'avait pas encore.",
  },
  preview: { size: "md", interactive: true, categoryWidth: curation.categoryWidth },
  categories: curation.categories,
  category: (item) => LISTED[item.name] ?? "champs",
  title: (item) => curation.fr?.[item.name]?.[0] ?? item.title ?? item.name,
  describe: (d) => d,
  externals: {},
  rel: (file) => file.path.replace(/^registry\/new-york\//, ""),

  async loadIndex() {
    const registry = JSON.parse(await get("registry.json"));
    const items = [];
    for (const entry of registry.items) {
      const keep = LISTED[entry.name] || curation.parts.includes(entry.name);
      const files = [];
      if (keep) for (const f of entry.files ?? []) files.push({ path: f.path, type: "registry:ui", content: await get(f.path) });
      items.push({
        name: entry.name,
        title: entry.title ?? entry.name,
        description: curation.fr?.[entry.name]?.[1] ?? entry.description ?? "",
        type: "registry:ui",
        dependencies: entry.dependencies ?? [],
        registryDependencies: (entry.registryDependencies ?? []).filter((d) => !/tweenly-(theme|font)/.test(d)),
        files,
      });
    }
    return { items };
  },

  skip(entry) {
    if (LISTED[entry.name] || curation.parts.includes(entry.name)) return null;
    const why = curation.exclude?.[entry.name];
    if (why) return `${curation.excludeReasons[why[0]] ?? why[0]}${why[1] ? `: ${why[1]}` : ""}`;
    return "not listed";
  },
  listed: (item) => Boolean(LISTED[item.name]),

  transformSource: (code) => accent(rosettes(neutral(code)).code),
  extraFiles: [{ rel: "kit/rosette.tsx", title: "Rosette (Dahomey)", content: ROSETTE_KIT, addTo: (item) => item.files.some((f) => rosettes(f.content ?? "").used) }],
  transformFile: (code, { rel }) => patch(code, curation.filePatches?.[rel], rel),
  // Previews: the component itself (its defaults), or the demo written in demos/tweenly/.
  demo: async () => null,

  reportNotes: [
    `Read at commit ${SHA} of ${REPO} (registry.json and the files it lists).`,
    "Only the components Dahomey did not have are listed; GSAP ones are left out (reserved for Avara).",
  ],
};
