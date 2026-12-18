// Taut UI (https://taut-ui.com): an MIT shadcn registry of 239 items, Base UI components with
// tactile motion (spring presses, corner morphing, ripples) and 192 « particles », the composed
// examples the site shows for each component.
//
// - Licence: MIT, LICENSE of the repository github.com/Williamlp-dev/taut-ui (« MIT License
//   Copyright (c) 2026 Williamlp-dev »), pinned below. The site has no paid tier.
// - Every item is read at the pinned commit (public/r/<name>.json, what the site's registry serves).
// - Taut's own components (button with ripple and morph, menu, dialog…) are what give the particles
//   their feel: they travel with the particles that use them (in `ui/`, `lib/`), installable but not
//   listed, since Dahomey already lists a primitive of each kind. The particles are listed.
// - Taut's shadcn tokens map onto Dahomey's; success → brand-3, info → brand-2, warning → primary,
//   destructive-container → a destructive tint. A check mark is Dahomey's rosette.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { mapTheme } from "../lib/theme.mjs";
import { ROSETTE_KIT, rosettes } from "../lib/rosette.mjs";
import { flattenGradients, flattenSvgGradients, keepNeutrals, mapShapes } from "./beui.mjs";

const SHA = "4f3a821db63bd4ed5da7f965553a3f25438e3008";
const REPO = "https://github.com/Williamlp-dev/taut-ui";
const RAW = `https://raw.githubusercontent.com/Williamlp-dev/taut-ui/${SHA}`;
const here = dirname(fileURLToPath(import.meta.url));
const curation = JSON.parse(readFileSync(join(here, "taut.curation.json"), "utf8"));

/** The component a particle shows (p-number-field-3 → number-field). */
const componentOf = (name) => name.replace(/^p-/, "").replace(/-\d+$/, "");

const UTIL = "bg|text|border(?:-[trblxyse])?|fill|stroke|ring|outline|divide|from|via|to|decoration|caret|accent|placeholder|shadow";

/** Taut's extra tokens onto Dahomey's. */
export function mapTautTokens(code) {
  const TOKENS = [
    ["destructive-container-foreground", "destructive"],
    ["destructive-container", "destructive/12"],
    ["destructive-foreground", "white"],
    // Taut's -foreground tokens are the ink on a soft tint of the colour: the colour lifted towards the text.
    ["success-foreground", "[color-mix(in_srgb,var(--brand-3)_70%,var(--foreground))]"],
    ["info-foreground", "[color-mix(in_srgb,var(--brand-2)_70%,var(--foreground))]"],
    ["warning-foreground", "[color-mix(in_srgb,var(--primary)_70%,var(--foreground))]"],
    ["success", "brand-3"],
    ["info", "brand-2"],
    ["warning", "primary"],
  ];
  let out = code;
  for (const [from, to] of TOKENS) {
    out = out
      .replace(new RegExp(`(?<![\\w-])((?:[\\w-]+:|\\[[^\\]\\s]+\\]:)*(?:${UTIL}))-${from}(?![\\w-])`, "g"), `$1-${to}`)
      .replace(new RegExp(`var\\(--(?:color-)?${from}\\)`, "g"), `var(--${to.replace(/\/\d+$/, "")})`);
  }
  return out;
}

/** Copy such as « #842 » is not a colour. */
const hold = (code) => code.replace(/#(\d{3,8})(?![0-9a-zA-Z_-])/g, (w, d) => (/^0+$/.test(d) ? w : `HASHNUM${d}HASHNUM`));
const release = (code) => code.replace(/HASHNUM(\d+)HASHNUM/g, "#$1");

function themeFile(code, item, rel) {
  let out = mapShapes(mapTautTokens(code));
  out = flattenSvgGradients(flattenGradients(out));
  out = release(keepNeutrals(hold(out), (c) => mapTheme(c, { scheme: "light", file: rel })));
  out = out.replace(/\binterface (\w+)(<[^>{]*>)?\s+extends\s+([^{]+?)\s*\{\s*\}/g, (_, name, params, base) => `type ${name}${params ?? ""} = ${base.split(/,(?![^<]*>)/).map((b) => b.trim()).join(" & ")};`);
  out = out.replace(/<main(?=[\s>])/g, "<section").replace(/<\/main>/g, "</section>");
  for (const [from, to] of curation.patches?.[item.name] ?? []) out = out.split(from).join(to);
  return out;
}

/** Sample people in the particles become neutral French names. */
const PEOPLE = curation.people ?? {};
const neutral = (code) => Object.entries(PEOPLE).reduce((out, [from, to]) => out.split(from).join(to), code);

export default {
  id: "taut",
  prefix: "taut",
  name: "Taut UI",
  homepage: "https://taut-ui.com",
  registryUrl: `${RAW}/public/r/registry.json`,
  itemUrl: (name) => `${RAW}/public/r/${name}.json`,
  sourceUrls: ["https://taut-ui.com/r/"],
  updatedAt: "2026-12-07",
  licence: {
    spdx: "MIT",
    copyright: "Copyright (c) 2026 Williamlp-dev",
    url: `${REPO}/blob/${SHA}/LICENSE`,
    thirdParty: [
      `- Source: https://taut-ui.com, Taut UI (registry https://taut-ui.com/r/registry.json; repository ${REPO}, commit ${SHA}).`,
      "- Licence: MIT, LICENSE file of the repository (« MIT License  Copyright (c) 2026 Williamlp-dev »). The site has no paid tier.",
      "- Used in: `registry/dahomey/taut/`, installed into `components/dahomey/taut/`: the particles (composed examples), with Taut's own Base UI components (`ui/`) and its motion helpers (`lib/morph`, `lib/ripple`), which install with them.",
      "- Changes: Dahomey paths and colour tokens (success → brand-3, info → brand-2, warning → primary), radii 6/8/12 (pills kept), no drop shadows, a check mark is Dahomey's rosette, sample names made neutral.",
      "",
      'MIT License. Copyright (c) 2026 Williamlp-dev. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.',
    ].join("\n"),
  },
  theme: false,
  page: {
    route: "taut",
    title: "Taut UI",
    section: "composants",
    icon: "taut",
    lead: "composants Base UI au toucher travaillé : pressions à ressort, coins qui se transforment, ondes au clic. Chaque exemple s'installe avec les composants Taut qui lui donnent ce mouvement.",
  },
  preview: {
    size: "md",
    interactive: true,
    categoryWidth: curation.categoryWidth,
    categorySize: curation.categorySize,
    categoryFrame: curation.categoryFrame,
  },
  categories: curation.categories,
  category: (item) => curation.category[item.name] ?? curation.byComponent[componentOf(item.name)] ?? "affichage",
  rel: (file) => file.path.replace(/^src\/registry\/default\//, ""),
  title: (item) => curation.fr?.[item.name]?.[0] ?? item.name,
  describe: (d) => d,
  externals: { "@/registry/default/lib/utils": "@/lib/utils" },
  exclude: { utils: "the project's own cn() helper (@/lib/utils)", ...(curation.exclude ?? {}) },
  // The particles kept are the composed ones and those that show Taut's touch; the rest repeat a primitive.
  skip(entry) {
    if (!/^p-/.test(entry.name) || curation.keep.includes(entry.name)) return null;
    const component = componentOf(entry.name);
    if (curation.triggerComponents.includes(component)) return curation.skipReasons.trigger;
    if (component === "avatar") return curation.skipReasons.avatar;
    return curation.skipReasons.twin;
  },
  excludePatterns: [[/^(csp-provider|direction-provider|merge-props|use-render)$/, "Base UI re-export helper the particles do not use"]],
  // Taut's components and helpers install with the particles; Dahomey lists its own of each kind.
  listed: (item) => item.type === "registry:example" && !curation.unlisted?.[item.name],
  prepare(item) {
    item.registryDependencies = (item.registryDependencies ?? []).filter((d) => !/\/utils\.json$/.test(d));
    item.description = curation.fr?.[item.name]?.[1] ?? item.description ?? "";
    return null;
  },
  // Imports read the registry paths (src/registry/default/…), which the lookup knows.
  transformSource: (code) => rosettes(neutral(code)).code.replace(/(["'])@\/registry\/default\/(?!lib\/utils\1)/g, "$1@/src/registry/default/"),
  extraFiles: [{ rel: "kit/rosette.tsx", title: "Rosette (Dahomey)", content: ROSETTE_KIT, addTo: (item) => item.files.some((f) => rosettes(f.content ?? "").used) }],
  transformFile: (code, { item, rel }) => (item ? themeFile(code, item, rel) : code),

  reportNotes: [
    `Read at commit ${SHA} of ${REPO} (public/r/<name>.json, the registry the site serves).`,
    "Taut's components and motion helpers (ui/, lib/morph, lib/ripple, hooks) install with the particles that use them and are not listed: Dahomey lists its own primitive of each kind.",
    "success → brand-3, info → brand-2, warning → primary, destructive-container → destructive/12; radii 2xl/3xl → xl; drop shadows removed; check icons → Dahomey's rosette.",
  ],
};
