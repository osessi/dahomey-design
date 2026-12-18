// PanelUI (https://panelui.dev): MIT components with semantic design tokens, for Expo and, since its web
// package, for React on the web (Tailwind v4, Base UI, tailwind-variants). Only the web registry is read.
//
// - Licence: MIT, LICENSE of github.com/panel-ui/PanelUI (« Copyright (c) 2026 Khalid Abdi »), pinned below.
//   The web registry is committed in the repository (apps/docs/public/r/web/<name>.json); each item is read
//   from it at that commit, with the docs' demos (apps/docs/components/web-demos/<name>/) for the previews.
// - Kept: the controls and app pieces Dahomey has no equivalent for. Primitives, charts (which would add
//   @tanstack/charts) and pieces Dahomey already has are left out; glass (a blurred backdrop or a frosted
//   bar as the effect itself) too.
// - Tokens: PanelUI's success / warning / info roles (not Dahomey tokens) read brand-3, primary and brand-2.
// - New dependency: tailwind-variants (MIT), which every PanelUI web component is written with.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { fetchText } from "../lib/fetch.mjs";
import { extractPreview } from "../lib/preview-extract.mjs";

export const SHA = "afd773fd38079f49205268814ae44c11318b779b";
const REPO = "https://github.com/panel-ui/PanelUI";
const RAW = `https://raw.githubusercontent.com/panel-ui/PanelUI/${SHA}`;
const here = dirname(fileURLToPath(import.meta.url));
const get = (path) => fetchText(`${RAW}/${path}`, join(here, "../.cache/panelui/text"));
const curation = JSON.parse(readFileSync(join(here, "panelui.curation.json"), "utf8"));
const LISTED = curation.listed;
const PARTS = new Set(curation.parts ?? []);
const NEUTRAL = Object.entries(curation.neutral ?? {}).sort((a, b) => b[0].length - a[0].length);
const neutral = (code) => NEUTRAL.reduce((out, [from, to]) => out.split(from).join(to), code);

const ROLE = { success: "brand-3", warning: "primary", info: "brand-2" };
/** PanelUI's status roles onto Dahomey tokens. */
export function mapRoles(code) {
  return code
    .replace(/(?<![\w-])((?:[\w-]+:)*)(bg|text|border|fill|stroke)-(success|warning|info)-foreground(?![\w-])/g, "$1$2-background")
    .replace(/(?<![\w-])((?:[\w-]+:)*)(bg|text|border|ring|fill|stroke|outline|from|to|via|decoration|shadow)-(success|warning|info)(?![\w-])/g, (_, v, u, r) => `${v}${u}-${ROLE[r]}`)
    .replace(/var\(--(success|warning|info)\)/g, (_, r) => `var(--${ROLE[r]})`)
    .replace(/(["'])(success|warning|info)-foreground\1/g, "$1background$1");
}

/** The docs' Hugeicons become their lucide equivalents (curation.hugeicons). */
function lucideIcons(code) {
  const map = curation.hugeicons ?? {};
  let out = code.replace(/import \{ HugeiconsIcon \} from ["']@hugeicons\/react["'];?\n/, "");
  out = out.replace(/import \{([^}]*)\} from ["']@hugeicons\/core-free-icons["'];?/, (_, list) => {
    const names = list.split(",").map((n) => n.trim()).filter(Boolean);
    const missing = names.filter((n) => !map[n]);
    if (missing.length) throw new Error(`panelui: no lucide equivalent for ${missing.join(", ")}`);
    return `import { ${[...new Set(names.map((n) => map[n]))].join(", ")} } from "lucide-react";`;
  });
  return out.replace(/<HugeiconsIcon icon=\{(\w+)\}/g, (_, n) => `<${map[n]}`);
}

function patch(code, list, where) {
  let out = code;
  for (const [from, to] of list ?? []) {
    if (!out.includes(from)) throw new Error(`panelui ${where}: patch no longer applies (${from.slice(0, 60)}…)`);
    out = out.split(from).join(to);
  }
  return out;
}

export default {
  id: "panelui",
  prefix: "panelui",
  name: "PanelUI",
  homepage: "https://panelui.dev",
  registryUrl: `${RAW}/apps/docs/public/r/web/registry.json`,
  sourceUrls: ["https://panelui.dev/r/web/"],
  updatedAt: "2026-12-08",
  licence: {
    spdx: "MIT",
    copyright: "Copyright (c) 2026 Khalid Abdi",
    url: `${REPO}/blob/${SHA}/LICENSE`,
    thirdParty: [
      `- Source: https://panelui.dev, PanelUI by Khalid Abdi, web registry (repository ${REPO}, commit ${SHA}, apps/docs/public/r/web).`,
      "- Licence: MIT, LICENSE file of the repository (« MIT License  Copyright (c) 2026 Khalid Abdi »).",
      "- Used in: `registry/dahomey/panelui/`, installed into `components/dahomey/panelui/`: the kept web components, with the PanelUI primitives they or their docs examples are built from.",
      "- Changes: Dahomey paths; PanelUI's success / warning / info roles drawn with Dahomey's brand-3, primary and brand-2; demo icons from lucide-react.",
      "",
      'MIT License. Copyright (c) 2026 Khalid Abdi. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.',
    ].join("\n"),
  },
  theme: false,
  page: {
    route: "panelui",
    title: "PanelUI",
    section: "composants",
    icon: "panelui",
    lead: "des contrôles et des pièces d'application précis : pavé XY, sélecteur en colonnes lumineuses, convertisseur de devises, règle de mesure, panneau d'inspection et cadre d'éditeur, orbes qui pensent.",
  },
  preview: { size: "md", interactive: true, categoryWidth: curation.categoryWidth, categorySize: curation.categorySize },
  categories: curation.categories,
  category: (item) => LISTED[item.name],
  title: (item) => curation.fr?.[item.name]?.[0] ?? item.title ?? item.name,
  rel: (file) => file.path.replace(/^components\/panelui\//, ""),
  describe: (d) => d,

  async loadIndex() {
    const index = JSON.parse(await get("apps/docs/public/r/web/registry.json"));
    const items = [];
    for (const entry of index.items) {
      if (!LISTED[entry.name] && !PARTS.has(entry.name)) {
        items.push({ name: entry.name, files: [] });
        continue;
      }
      const full = JSON.parse(await get(`apps/docs/public/r/web/${entry.name}.json`));
      items.push({
        name: full.name,
        title: full.title,
        description: curation.fr?.[full.name]?.[1] ?? full.description,
        type: "registry:ui",
        dependencies: full.dependencies ?? [],
        registryDependencies: (full.registryDependencies ?? []).filter((d) => d !== "utils"),
        files: full.files.map((f) => ({ path: f.path, type: "registry:ui", target: f.target, content: f.content })),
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

  transformSource: (code) => neutral(code),
  // `interface X extends Y {}` reads as a type alias (the site's lint forbids empty interfaces).
  transformFile: (code, { rel }) =>
    patch(mapRoles(code), curation.filePatches?.[rel], rel).replace(/\binterface (\w+)(<[^>{]*>)?\s+extends\s+([^{]+?)\s*\{\s*\}/g, (_, name, params, base) => `type ${name}${params ?? ""} = ${base.split(/,(?![^<]*>)/).map((b) => b.trim()).join(" & ")};`),

  async demo(item) {
    const [file, entry] = curation.demoSource?.[item.name] ?? [`${item.name}/overview.tsx`, null];
    let src = await get(`apps/docs/components/web-demos/${file}`).catch(() => null);
    if (!src) return null;
    src = lucideIcons(patch(src, curation.demoSourcePatches?.[item.name], `demo ${item.name}`));
    const name = entry ?? src.match(/export default function (\w+)/)?.[1];
    const r = extractPreview(neutral(src), {
      entry: name,
      dropModules: (s) => /^@\/|^\.\.?\//.test(s) && !/^@\/components\/panelui\//.test(s),
      mapModule: (s) => s.replace(/^panelui-web\//, "@/components/panelui/"),
    });
    if (!r?.code) throw new Error(`no preview (${r?.missing?.join(", ") ?? "entry not found"})`);
    return { code: mapRoles(r.code), origin: "components/panelui/__demo__/x.tsx" };
  },

  reportNotes: [
    `Read at commit ${SHA} of ${REPO}: apps/docs/public/r/web (the web registry) and apps/docs/components/web-demos (previews).`,
    "New dependency: tailwind-variants (MIT), used by every PanelUI web component.",
  ],
};
