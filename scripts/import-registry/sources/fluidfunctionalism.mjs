// Fluid Functionalism (https://www.fluidfunctionalism.com): MIT components by Micka Touillaud, shadcn/ui in
// Radix and Base UI flavours with one shared motion system (a highlight that glides to the item nearest the
// pointer, selected rows whose backgrounds merge and split).
//
// - Licence: MIT, LICENSE of github.com/mickadesign/fluid-functionalism (« Copyright (c) 2026 Micka
//   Touillaud »), pinned below. The whole registry is free; there is no paid tier.
// - Items and files: the built registry committed in the repository (public/r/<name>.json, Base UI flavour
//   under public/r/base/), read at the pinned commit.
// - Kept: what Dahomey has no equivalent for. Nearly everything else is a primitive Dahomey already lists
//   (its fluid hover reached the site earlier through SmoothUI, which borrowed it), a Radix twin of a
//   Base UI item, the system's plumbing, or an icon set for another package.
// - Tokens: the system's hover / active fills and focus ring are drawn with Dahomey's foreground and ring;
//   its type-scale variables are renamed (--ffn-*) so the components use their own px fallbacks and never
//   read another source's --fs-* variables.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { fetchText } from "../lib/fetch.mjs";

export const SHA = "ec4f5105277c2079d1a7412b8588c7bd9d2cdc58";
const REPO = "https://github.com/mickadesign/fluid-functionalism";
const RAW = `https://raw.githubusercontent.com/mickadesign/fluid-functionalism/${SHA}`;
const here = dirname(fileURLToPath(import.meta.url));
const get = (path) => fetchText(`${RAW}/${path}`, join(here, "../.cache/fluidfunctionalism/text"));
const curation = JSON.parse(readFileSync(join(here, "fluidfunctionalism.curation.json"), "utf8"));
const LISTED = curation.listed;
const PARTS = new Set(curation.parts ?? []);
// Registry items with no file of their own (CSS variables only) or the project's cn(): never installed.
const NO_FILES = new Set(["utils", "tokens", "type-scale", "surfaces"]);
const SITE = "https://www.fluidfunctionalism.com/r/";

/** Where a built file lands in a shadcn project (the registry leaves the default targets implicit). */
function target(file) {
  if (file.target) return file.target;
  const base = file.path.split("/").pop();
  if (file.type === "registry:lib") return `lib/${base}`;
  if (file.type === "registry:hook") return `hooks/${base}`;
  return `components/ui/${base}`;
}

/** The system's tokens onto Dahomey's: hover and active fills, focus ring, type-scale variables. */
export function mapTokens(code) {
  return code
    .replace(/(?<![\w-])bg-hover(?![\w-])/g, "bg-foreground/[0.06]")
    .replace(/(?<![\w-])bg-active(?![\w-])/g, "bg-foreground/[0.1]")
    .replace(/var\(--focus-ring,\s*#6B97FF\)/g, "var(--ring)")
    .replace(/--(fs|lh)-(display|title|subtitle|body|caption|micro)/g, "--ffn-$1-$2");
}

export default {
  id: "fluidfunctionalism",
  prefix: "fluid",
  name: "Fluid Functionalism",
  homepage: "https://www.fluidfunctionalism.com",
  registryUrl: `${RAW}/registry.json`,
  sourceUrls: [SITE],
  updatedAt: "2026-12-08",
  licence: {
    spdx: "MIT",
    copyright: "Copyright (c) 2026 Micka Touillaud",
    url: `${REPO}/blob/${SHA}/LICENSE`,
    thirdParty: [
      `- Source: https://www.fluidfunctionalism.com, Fluid Functionalism by Micka Touillaud (repository ${REPO}, commit ${SHA}, public/r).`,
      "- Licence: MIT, LICENSE file of the repository (« MIT License  Copyright (c) 2026 Micka Touillaud »).",
      "- Used in: `registry/dahomey/fluidfunctionalism/`, installed into `components/dahomey/fluidfunctionalism/`: the kept components (Base UI flavour) with the hooks and helpers they are built from.",
      "- Changes: Dahomey paths; hover and active fills drawn with Dahomey's foreground, focus ring with Dahomey's ring; type-scale variables renamed --ffn-* (px fallbacks kept).",
      "",
      'MIT License. Copyright (c) 2026 Micka Touillaud. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.',
    ].join("\n"),
  },
  theme: false,
  page: {
    route: "fluidfunctionalism",
    title: "Fluid Functionalism",
    section: "composants",
    icon: "fluidfunctionalism",
    lead: "des composants sobres au mouvement fluide : un surlignage qui glisse vers la ligne la plus proche du pointeur, des lignes cochées dont les fonds se fondent en un seul bloc.",
  },
  preview: { size: "sm", interactive: true },
  categories: curation.categories,
  category: (item) => LISTED[item.name],
  slug: (name) => name.replace(/-base$/, ""),
  title: (item) => curation.fr?.[item.name]?.[0] ?? item.title ?? item.name,
  rel: (file) => target(file).replace(/^components\/ui\//, ""),
  describe: (d) => d,

  async loadIndex() {
    const index = JSON.parse(await get("registry.json"));
    const items = [];
    for (const entry of index.items) {
      if (!LISTED[entry.name] && !PARTS.has(entry.name)) {
        items.push({ name: entry.name, files: [] });
        continue;
      }
      const path = entry.name.endsWith("-base") ? `public/r/base/${entry.name.replace(/-base$/, "")}.json` : `public/r/${entry.name}.json`;
      const full = JSON.parse(await get(path));
      items.push({
        name: entry.name,
        title: full.title,
        description: curation.fr?.[entry.name]?.[1] ?? full.description,
        type: full.type,
        dependencies: (full.dependencies ?? []).map((d) => d.replace(/@\^?[\d.]+$/, "")),
        registryDependencies: (full.registryDependencies ?? [])
          .map((d) => d.replace(SITE, "").replace(/\.json$/, ""))
          .map((d) => (d.startsWith("base/") ? `${d.slice(5)}-base` : d))
          .filter((d) => !NO_FILES.has(d)),
        files: full.files.map((f) => ({ path: f.path, type: f.type === "registry:component" ? "registry:ui" : f.type, target: target(f), content: f.content })),
      });
    }
    return { items };
  },
  skip(entry) {
    if (LISTED[entry.name] || PARTS.has(entry.name)) return null;
    const why = curation.exclude?.[entry.name];
    return why ? `${curation.excludeReasons[why[0]]}${why[1] ? `: ${why[1]}` : ""}` : "not listed";
  },
  listed: (item) => Boolean(LISTED[item.name]),

  transformFile: (code) => mapTokens(code),

  // The docs' demo is a few lines around the component; it is written for Dahomey in
  // demos/fluidfunctionalism/<slug>.tsx (same list, same first checked row, French labels).
  demo: async () => null,

  reportNotes: [`Read at commit ${SHA} of ${REPO}: public/r (the built registry, Base UI flavour under public/r/base).`],
};
