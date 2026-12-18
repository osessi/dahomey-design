// Evil Buttons (https://www.evilbuttons.com): playful, animated buttons with an evil touch.
//
// - Licence: Apache-2.0, LICENSE of github.com/shadcn-labs/evil-buttons (formerly radiumcoders/evil-buttons),
//   pinned below. The LICENSE names no copyright holder; the project is by radiumcoders (Shadcn Labs).
//   Everything is free (no Pro tier).
// - Items and files: registry.components.json of the repository at the pinned commit (one file per button).
// - Listed: the buttons Dahomey does not have yet. Duplicates, forbidden effects (glows, gloss, spotlight,
//   RGB-split shadows, skeuomorphic lamp) and brand look-alikes (Apple Aqua, Minecraft) are left out.
// - Previews: each button as the docs preview shows it, with French labels.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { fetchText } from "../lib/fetch.mjs";

export const SHA = "c5486012deb9f646c7aabbba94d84a3ee357425a";
const REPO = "https://github.com/shadcn-labs/evil-buttons";
const RAW = `https://raw.githubusercontent.com/shadcn-labs/evil-buttons/${SHA}`;
const SITE = "https://www.evilbuttons.com";
const here = dirname(fileURLToPath(import.meta.url));
const cache = join(here, "../.cache/evilbuttons/text");
const get = (path) => fetchText(`${RAW}/${path}`, cache);
const curation = JSON.parse(readFileSync(join(here, "evilbuttons.curation.json"), "utf8"));
const LISTED = curation.listed;

const patch = (code, list, where) => {
  let out = code;
  for (const [from, to] of list ?? []) {
    if (!out.includes(from)) throw new Error(`evilbuttons ${where}: patch no longer applies (${from.slice(0, 60)}…)`);
    out = out.split(from).join(to);
  }
  return out;
};
// The source's accent teal (click power-up) is the theme colour; written before the theme mapping.
const accent = (code) => code.replace(/["']#2CD4BD["']/gi, '"var(--primary)"');

export default {
  id: "evilbuttons",
  prefix: "evil",
  name: "Evil Buttons",
  homepage: SITE,
  registryUrl: `${RAW}/registry.components.json`,
  sourceUrls: [`${SITE}/r/`],
  updatedAt: "2026-12-08",
  licence: {
    spdx: "Apache-2.0",
    copyright: "Evil Buttons by radiumcoders (Shadcn Labs)",
    url: `${REPO}/blob/${SHA}/LICENSE`,
    thirdParty: [
      `- Source: ${SITE}, Evil Buttons by radiumcoders (Shadcn Labs) (repository ${REPO}, branch main, commit ${SHA}, registry.components.json).`,
      "- Licence: Apache License 2.0, LICENSE file of the repository (its appendix names no copyright holder; the project is published by radiumcoders under Shadcn Labs). No NOTICE file. No paid tier.",
      "- Used in: `registry/dahomey/evilbuttons/`, installed into `components/dahomey/evilbuttons/`: the buttons Dahomey did not have (power-up brackets, thruster, cinema ticket, dither wave, ash burst, escalating doubt, slide-to-detonate, keyboard shortcut, cooldown, secret reveal).",
      "- Changes (Apache-2.0 §4(b), stated in each file's header): colours drawn from Dahomey's tokens, the accent teal set to the theme's primary, glows on press flattened, default labels translated into French. Duplicates of existing items, glows, gloss, spotlight and RGB-split effects and the Aqua and Minecraft look-alikes are not used.",
      "",
      "Licensed under the Apache License, Version 2.0 (the \"License\"); you may not use these files except in compliance with the License. You may obtain a copy of the License at http://www.apache.org/licenses/LICENSE-2.0. Unless required by applicable law or agreed to in writing, software distributed under the License is distributed on an \"AS IS\" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied. See the License for the specific language governing permissions and limitations under the License.",
    ].join("\n"),
  },
  scheme: "light",
  page: {
    route: "evilbuttons",
    title: "Evil Buttons",
    section: "composants",
    icon: "evilbuttons",
    lead: "boutons espiègles et très animés : un bouton qui décolle jusqu'au curseur, un billet qui se déchire, des cendres qui s'entassent, des confirmations qui font douter. Seuls ceux que Dahomey n'avait pas encore.",
  },
  preview: { size: "md", interactive: true },
  categories: curation.categories,
  category: (item) => LISTED[item.name] ?? "effets",
  title: (item) => curation.fr?.[item.name]?.[0] ?? item.title ?? item.name,
  describe: (d) => d,
  externals: {},
  rel: (file) => file.path.replace(/^components\/evil-buttons\//, ""),

  async loadIndex() {
    const registry = JSON.parse(await get("registry.components.json"));
    const items = [];
    for (const entry of registry) {
      const keep = LISTED[entry.name] || curation.parts.includes(entry.name);
      const files = keep ? [{ path: entry.file, type: "registry:ui", content: await get(entry.file) }] : [];
      items.push({
        name: entry.name,
        title: entry.title ?? entry.name,
        description: curation.fr?.[entry.name]?.[1] ?? entry.description ?? "",
        type: "registry:ui",
        dependencies: (entry.dependencies ?? []).filter((d) => !/^(clsx|tailwind-merge)$/.test(d)),
        registryDependencies: [],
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

  transformSource: (code) => accent(code),
  // A two-stop gradient the theme mapping made flat (both stops on one token) is written as a plain fill.
  transformFile: (code, { rel }) => patch(code, curation.filePatches?.[rel], rel).replace(/bg-linear-to-[a-z]+ from-([\w-]+(?:\/\d+)?) to-\1(?![\w/-])/g, "bg-$1"),
  acknowledged: {
    glow: "only hairline rings (0 0 0 1px) and neutral black drop shadows; the coloured and white glows are removed",
    gradient: "functional only: hatch pattern, ticket notch masks, dashed perforation, cooldown sweep, fuse progress and label shimmer, thruster air jet",
  },
  // Previews: the docs' first preview, written in demos/evilbuttons/ with French labels.
  demo: async () => null,

  reportNotes: [
    `Read at commit ${SHA} of ${REPO} (registry.components.json and the files it lists).`,
    "Only the buttons Dahomey did not have are listed; glows, gloss and brand look-alikes are left out.",
  ],
};
