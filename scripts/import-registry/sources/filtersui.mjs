// FiltersUI (https://filtersui.com): filter cards for search and browse screens (price on a histogram,
// colour swatches, icon tiles, a search typed as a sentence, rules, filter pills, a full board…).
//
// - Licence: MIT, LICENSE of github.com/eugenesanu/filters-ui (« MIT License  Copyright (c) 2026 Eugen
//   Eşanu »), pinned below. Everything is free; there is no paid tier. Its icon paths are Lucide's (ISC,
//   notice kept in ui/icons.tsx).
// - Items: the site's shadcn registry (https://filtersui.com/r/registry.json, 24 items); each file is read
//   from the repository at the pinned commit (same paths).
// - Previews: the example the site shows for each item (registry/examples/<name>.tsx in the repository).
// - Style: the library's own variables (`var(--fu-*, fallback)`) are drawn from Dahomey's tokens, radii
//   come down to 12 px, drop shadows and the panel's coloured edge glow go, the glass magnifier picture
//   of the empty states is left out (the empty states show their words alone, as the source allows).
// - Sample content: the demo cars' real makes and models become fictional ones (curation `makes`, `models`).
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { fetchText } from "../lib/fetch.mjs";

export const SHA = "db70dd92dcc271ea31cdc498991c82b9675ce6b4";
const REPO = "https://github.com/eugenesanu/filters-ui";
const RAW = `https://raw.githubusercontent.com/eugenesanu/filters-ui/${SHA}`;
const SITE = "https://filtersui.com";
const here = dirname(fileURLToPath(import.meta.url));
const cache = join(here, "../.cache/filtersui/text");
const get = (path) => fetchText(`${RAW}/${path}`, cache);
const curation = JSON.parse(readFileSync(join(here, "filtersui.curation.json"), "utf8"));
const LISTED = curation.listed;

// ------------------------------------------------------------------ sample content

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const word = (s) => new RegExp(`(?<![\\w-])${esc(s)}(?![\\w])`, "g");
// Aliases of real makes the sentence reader knows (« chevy », « vw »…) have no fictional twin: they go.
const ALIASES = ['  Chevrolet: ["chevy"],\n', '  Volkswagen: ["vw"],\n', '  "Mercedes-Benz": ["mercedes", "benz"],\n'];
/** Demo files get every make and model; the components only mention makes in comments and docs. */
function neutral(code, { demo }) {
  let out = code;
  for (const alias of ALIASES) out = out.split(alias).join("");
  // Components only name models in comments; « Escape » there is the key.
  for (const [from, to] of curation.models) if (demo || from !== "Escape") out = out.replace(word(from), to);
  for (const [from, to] of curation.makes) out = out.replace(word(from), to).replace(word(from.toLowerCase()), to.toLowerCase());
  // The typo examples of the docs (« telsa », « Toyta »).
  return out.replace(/\btelsa\b/g, "voltsi").replace(/\bToyta\b/g, "Savnae");
}
const isDemoFile = (path) => /(^|\/)(examples|demo|blocks)\//.test(path);

// ------------------------------------------------------------------ house style

/** Each `--fu-*` variable as one Dahomey token (no spaces: they sit in class names and in styles alike). */
const FU = {
  page: "var(--background)", panel: "var(--background)", card: "var(--surface-1)", "card-hover": "var(--surface-2)",
  "surface-1": "var(--background)", "surface-3": "var(--surface-3)", hover: "var(--surface-3)", "item-hover": "var(--surface-2)",
  "head-open": "var(--surface-2)", thumb: "var(--surface-3)", "segment-track": "var(--surface-2)", input: "transparent",
  search: "var(--surface-2)", "menu-edge": "var(--input)", bar: "var(--surface-1)", line: "var(--border)", "card-border": "transparent",
  rail: "var(--input)", "control-border": "var(--muted-foreground)", "field-border": "var(--input)", "control-hover": "var(--foreground)",
  "swatch-edge": "var(--input)", text: "var(--foreground)", mute: "var(--muted-foreground)", dim: "var(--muted-foreground)",
  "pill-text": "var(--foreground)", "swatch-text": "var(--foreground)", accent: "var(--primary)", "accent-hover": "var(--primary)",
  "accent-soft": "var(--primary)", "accent-pale": "var(--primary)", selected: "var(--surface-3)", token: "var(--primary)",
  "token-edge": "var(--primary)", "token-text": "var(--primary-foreground)", "bar-out": "var(--surface-3)", "on-accent": "var(--primary-foreground)",
  "on-accent-mute": "var(--primary-foreground)", "link-line": "var(--primary)", wash: "var(--border)", "hover-wash": "var(--input)",
  "field-wash": "transparent", track: "var(--border)", pill: "var(--surface-2)", "pill-hover": "var(--surface-3)", "pill-square": "var(--surface-3)",
  "row-active": "var(--surface-2)", "row-hover": "var(--surface-2)", "row-press": "var(--surface-3)", share: "var(--border)", "share-hover": "var(--input)",
  well: "var(--background)", skeleton: "var(--surface-3)", "skeleton-on": "var(--input)", handle: "var(--foreground)", "handle-edge": "var(--input)",
  rim: "transparent", shadow: "transparent", "shadow-deep": "transparent",
  "glow-rose": "transparent", "glow-violet": "transparent", "glow-teal": "transparent", "glow-blue": "transparent", "glow-amber": "transparent",
};
/** `var(--fu-x, fallback)` (the fallback may hold parentheses) → its Dahomey token. The scrim stays a neutral black. */
function fuVars(code) {
  let out = "";
  let i = 0;
  for (;;) {
    const at = code.indexOf("var(--fu-", i);
    if (at < 0) return out + code.slice(i);
    let depth = 0;
    let end = at;
    for (; end < code.length; end++) {
      if (code[end] === "(") depth++;
      else if (code[end] === ")" && --depth === 0) break;
    }
    const whole = code.slice(at, end + 1);
    const name = whole.match(/^var\(--fu-([a-z0-9-]+)/)[1];
    if (name === "scrim") out += code.slice(i, end + 1);
    else {
      if (!FU[name]) throw new Error(`filtersui: no Dahomey token for --fu-${name}`);
      out += code.slice(i, at) + FU[name];
    }
    i = end + 1;
  }
}
/** Radii above 12 px come down to Dahomey's 12 (the inner radius that pairs with 24 to 11). */
const radii = (code) => code.replace(/rounded-\[23px\]/g, "rounded-[11px]").replace(/rounded-\[(?:14|16|18|20|22|24|28|32)px\]/g, "rounded-[12px]");
/** Floating panels sit on their tint, without a drop shadow (the empty shadows left by the mapping go too). */
const shadows = (code) => code.replace(/ ?(?:[\w-]+:)*shadow-\[[^\]\s]*transparent[^\]\s]*\]/g, "");
/** Dahomey's rosette in place of the check mark (house rule): same icon, other paths. */
const ROSETTE_PATHS = `<path pathLength={23} d="M15.29 4.05A3.6 3.6 0 0 1 19.95 8.71A3.6 3.6 0 0 1 19.95 15.29A3.6 3.6 0 0 1 15.29 19.95A3.6 3.6 0 0 1 8.71 19.95A3.6 3.6 0 0 1 4.05 15.29A3.6 3.6 0 0 1 4.05 8.71A3.6 3.6 0 0 1 8.71 4.05A3.6 3.6 0 0 1 15.29 4.05Z" />
      <path pathLength={23} d="M8.4 12.2l2.4 2.4 4.8-5.1" />`;

function hsl(hex) {
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const d = max - min;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  const h = d === 0 ? 0 : max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return `hsl(${Math.round(h * 60)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%)`;
}
const patch = (code, list, where) => {
  let out = code;
  for (const [from, to] of list ?? []) {
    if (!out.includes(from)) throw new Error(`filtersui ${where}: patch no longer applies (${from.slice(0, 60)}…)`);
    out = out.split(from).join(to);
  }
  return out;
};

// ------------------------------------------------------------------ the source

export default {
  id: "filtersui",
  prefix: "filtersui",
  name: "FiltersUI",
  homepage: SITE,
  registryUrl: `${SITE}/r/registry.json`,
  sourceUrls: [`${SITE}/r/`],
  updatedAt: "2026-12-08",
  licence: {
    spdx: "MIT",
    copyright: "Copyright (c) 2026 Eugen Eşanu",
    url: `${REPO}/blob/${SHA}/LICENSE`,
    thirdParty: [
      `- Source: ${SITE}, FiltersUI (repository ${REPO}, commit ${SHA}; item list from ${SITE}/r/registry.json, files read from the repository).`,
      "- Licence: MIT, LICENSE file of the repository (« MIT License  Copyright (c) 2026 Eugen Eşanu »). The whole library is free, with no paid tier. Its icon paths are Lucide's (ISC, notice kept in `ui/icons.tsx`).",
      "- Used in: `registry/dahomey/filtersui/`, installed into `components/dahomey/filtersui/`: the filter cards, the full board and the filter panel, with the parts they share. The site's previews are the examples of filtersui.com.",
      "- Changes: the `--fu-*` colours drawn from Dahomey's tokens, radii down to 12 px, drop shadows and the panel's coloured edge glow removed, the check mark drawn as Dahomey's rosette, the glass magnifier picture of the empty states left out, the demo cars' real makes and models replaced by fictional ones.",
      "",
      'MIT License. Copyright (c) 2026 Eugen Eşanu. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.',
    ].join("\n"),
  },
  scheme: "dark",
  // The demo cars' paint colours are content: literal colours stay (the library's own come from `--fu-*`, mapped above).
  keepLiteralColors: true,
  // Reviewed: the gradients left are fade masks over scrolling lists and the link underline drawn as a
  // background; the « glow » is the rules row's focus ring (a solid 1 px ring at 4 px), not a light.
  acknowledged: { gradient: true, glow: true },
  page: {
    route: "filtersui",
    title: "FiltersUI",
    section: "composants",
    icon: "filtersui",
    lead: "des cartes de filtres pour les pages de recherche : prix sur histogramme, couleurs, tuiles à icônes, recherche tapée en phrase, pastilles qui s'ouvrent en panneau, tableau complet. Chaque carte compte ses résultats, se pilote au clavier et se lit au lecteur d'écran.",
  },
  preview: { size: "md", interactive: true, categoryWidth: curation.categoryWidth, categorySize: { listes: "lg", recherche: "lg", actifs: "lg", panneaux: "lg" } },
  categories: curation.categories,
  category: (item) => LISTED[item.name] ?? "choix",
  title: (item) => curation.fr?.[item.name]?.[0] ?? item.title ?? item.name,
  describe: (d) => d,
  externals: {},
  rel: (file) => file.path.replace(/^registry\//, ""),

  async loadIndex({ fetcher }) {
    const registry = await fetcher.getJson(`${SITE}/r/registry.json`);
    const items = [];
    for (const entry of registry.items) {
      const keep = LISTED[entry.name] || curation.parts.includes(entry.name);
      const files = [];
      if (keep) {
        for (const f of entry.files ?? []) {
          // The glass magnifier picture of the empty states is not used.
          if (f.path.startsWith("public/")) continue;
          files.push({ path: f.path, type: "registry:ui", content: neutral(await get(f.path), { demo: isDemoFile(f.path) }) });
        }
      }
      items.push({
        name: entry.name,
        title: entry.title ?? entry.name,
        description: curation.fr?.[entry.name]?.[1] ?? entry.description ?? "",
        type: entry.type === "registry:block" ? "registry:block" : "registry:ui",
        dependencies: entry.dependencies ?? [],
        registryDependencies: entry.registryDependencies ?? [],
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

  transformSource: (code, { file }) => {
    let out = shadows(radii(fuVars(code)));
    if (file.path === "registry/ui/icons.tsx") {
      out = out.replace(/(export function CheckIcon\(props: IconProps\) \{\n\s*return \(\n\s*<Icon \{\.\.\.props\}>\n)\s*<path [^\n]*\/>\n/, `$1      ${ROSETTE_PATHS}\n`);
      if (!out.includes("M8.4 12.2l2.4 2.4 4.8-5.1")) throw new Error("filtersui: CheckIcon not found in ui/icons.tsx");
    }
    if (file.path === "registry/blocks/filter-panel.tsx") {
      // The optional coloured light along the panel's edges (a glow): the panel keeps its rim only.
      out = out.replace(/\n\/\/ Rose along the top[\s\S]*?const MASK_LEFT = [^\n]*\n/, "\n").replace(/\n\s*\{glow && \(\n\s*<>[\s\S]*?<\/>\n\s*\)\}/, "");
      if (/EDGE_LIGHT|MASK_DOWN/.test(out)) throw new Error("filtersui: filter-panel glow not removed");
    }
    // The floating bar of the board: on its tint, not frosted.
    if (file.path === "registry/ui/filters-head.tsx") out = out.replace(/ backdrop-blur-md/g, "");
    // With no picture, no-results shows its words alone (as EmptyState does).
    if (file.path === "registry/filters/no-results.tsx") out = out.replace(/(\n(\s*))(<img src=\{SEARCH_ART\}[^\n]*\/>)/, "$1{SEARCH_ART && $3}");
    // A parser callback named « use » reads to the linter as React's hook.
    if (file.path === "registry/lib/sentence.ts") out = out.replace(/\n(\s*)draft = use\(match\);/, "\n$1// eslint-disable-next-line react-hooks/rules-of-hooks -- a reader callback named « use », not React's hook\n$1draft = use(match);");
    if (file.path === "registry/ui/art-search.ts") out = out.replace(/export const SEARCH_ART = "[^"]*";/, 'export const SEARCH_ART: string = "";');
    return out;
  },
  transformFile: (code, { rel }) => patch(code, curation.filePatches?.[rel], rel),

  async demo(item) {
    const path = `registry/examples/${item.name}.tsx`;
    let code;
    try {
      code = await get(path);
    } catch {
      return null;
    }
    let out = shadows(radii(fuVars(neutral(code, { demo: true }))));
    // The swatches' car paints are content: written as hsl(), which the colour mapping leaves as they are.
    if (item.name === "color-swatches") out = out.replace(/"#([0-9A-Fa-f]{6})"/g, (_, hex) => `"${hsl(hex)}"`);
    return { code: patch(out, curation.demoPatches?.[item.name], `demo ${item.name}`), origin: path };
  },

  reportNotes: [
    `Read at commit ${SHA} of ${REPO}; the item list is the site's registry (${SITE}/r/registry.json).`,
    "Previews: the example of each item on filtersui.com (registry/examples/<name>.tsx).",
    ...Object.entries(curation.duplicates).map(([name, twin]) => `Installable, not listed (duplicate): ${name}, twin of ${twin}.`),
    "The demo cars' real makes and models are replaced by fictional ones; the glass magnifier picture of the empty states is left out.",
  ],
};
