// Ghost UI (https://ghost-ui.com): an MIT library of calm React components (Base UI, plain CSS with its own
// tokens), served as a shadcn registry from its repository.
//
// - Licence: MIT, LICENSE of github.com/collectivecreation/ghost-ui (« Copyright (c) 2026 Ghost UI »), pinned
//   below. Everything is read from the repository at that commit (registry.json, the files it lists, the
//   docs site's demos in apps/web/src/demos). No Pro tier.
// - Kept: the few pieces Dahomey has no equivalent for (a two-sided postcard, a choice matrix for surveys,
//   a ranking field, fill-in-the-blank exercises). The primitives they are built from (Ghost's Button, Tabs,
//   Dialog, Input, Select…) install with them as unlisted parts: they are Ghost's own, with its API.
// - Tokens: Ghost's theme is rewritten onto Dahomey's (ghostui-css.mjs): Dahomey keeps its roles, Ghost's
//   neutral palette is drawn between Dahomey's paper and ink; IBM Plex and the handwriting faces are not added.
// - Sample content: the postcard's demo is signed by a real person in the source; it gets a neutral French
//   sender and Dahomey's own photos (the source's photos are CC BY / 1872 prints, not reused).
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { fetchText } from "../lib/fetch.mjs";
import { extractPreview } from "../lib/preview-extract.mjs";
import { dahomeyUiTokens } from "./ghostui-css.mjs";

export const SHA = "41cb8ecf71e00bc5e1e757373e2b30c3295428aa";
const REPO = "https://github.com/collectivecreation/ghost-ui";
const RAW = `https://raw.githubusercontent.com/collectivecreation/ghost-ui/${SHA}`;
const here = dirname(fileURLToPath(import.meta.url));
const get = (path) => fetchText(`${RAW}/${path}`, join(here, "../.cache/ghostui/text"));
const curation = JSON.parse(readFileSync(join(here, "ghostui.curation.json"), "utf8"));
const LISTED = curation.listed;
const NEUTRAL = Object.entries(curation.neutral ?? {}).sort((a, b) => b[0].length - a[0].length);
const neutral = (code) => NEUTRAL.reduce((out, [from, to]) => out.split(from).join(to), code);

/** Every item the listed ones need (registryDependencies, transitively). */
function closure(byName, names) {
  const seen = new Set();
  const visit = (n) => {
    if (seen.has(n) || !byName[n]) return;
    seen.add(n);
    for (const d of byName[n].registryDependencies ?? []) visit(d);
  };
  for (const n of names) visit(n);
  return seen;
}

/** House style in the component sheets: blurred drop shadows go, the tokens carry the rest. */
function flatten(code, rel) {
  let out = code;
  if (rel.endsWith(".css")) out = out.replace(/box-shadow:\s*0 (\d+(?:\.\d+)?)px (\d+(?:\.\d+)?)px[^;]*;/g, (whole, y, blur) => (Number(blur) >= 4 ? "box-shadow: none;" : whole));
  if (/\.tsx?$/.test(rel)) {
    // The site's lint: no empty interfaces (a type alias instead), and forwardRef components carry a display name.
    out = out.replace(/\binterface (\w+)(<[^>{]*>)?\s+extends\s+([^{]+?)\s*\{\s*\}/g, (_, name, params, base) => `type ${name}${params ?? ""} = ${base.split(/,(?![^<]*>)/).map((b) => b.trim()).join(" & ")};`);
    out = out.replace(/^((?:export )?const (\w+) = React\.forwardRef\b[\s\S]*?\n\);\n)/gm, (whole, _, name) => (new RegExp(`\\b${name}\\.displayName\\b`).test(out) ? whole : `${whole}${name}.displayName = "${name}";\n`));
  }
  for (const [from, to] of curation.filePatches?.[rel] ?? []) {
    if (!out.includes(from)) throw new Error(`ghostui ${rel}: patch no longer applies (${from.slice(0, 60)}…)`);
    out = out.split(from).join(to);
  }
  return out;
}

const SHOWCASE_ONLY = /\.css$|^@web\/|^\.\.?\/(?!.*components\/ui)/;

export default {
  id: "ghostui",
  prefix: "ghostui",
  name: "Ghost UI",
  homepage: "https://ghost-ui.com",
  registryUrl: `${RAW}/registry.json`,
  updatedAt: "2026-12-08",
  licence: {
    spdx: "MIT",
    copyright: "Copyright (c) 2026 Ghost UI",
    url: `${REPO}/blob/${SHA}/LICENSE`,
    thirdParty: [
      `- Source: https://ghost-ui.com, Ghost UI (shadcn registry; repository ${REPO}, commit ${SHA}).`,
      "- Licence: MIT, LICENSE file of the repository (« MIT License  Copyright (c) 2026 Ghost UI »).",
      "- Used in: `registry/dahomey/ghostui/`, installed into `components/dahomey/ghostui/`: the postcard, choice matrix, ranking field and fill-in-the-blank, with the Ghost UI parts they are built from (button, tabs, dialog, input, select, tooltip…), its foundation stylesheet and its tokens.",
      "- Changes: Dahomey paths; Ghost's tokens rewritten onto Dahomey's (Dahomey keeps its colour roles, radii and fonts; Ghost's neutral palette is drawn from Dahomey's paper and ink; blurred shadows become a hairline ring); global scrollbar and code-font rules removed; IBM Plex Sans and the handwriting faces (SIL OFL) not shipped; `@react-aria/dnd` imports read from `react-aria` (same hooks). Postcard sample: neutral sender and Dahomey photos.",
      "",
      'MIT License. Copyright (c) 2026 Ghost UI. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.',
    ].join("\n"),
  },
  theme: false,
  page: {
    route: "ghostui",
    title: "Ghost UI",
    section: "composants",
    icon: "ghostui",
    lead: "des composants calmes qui laissent de la place pour réfléchir : une carte postale à deux faces, une matrice de choix pour les questionnaires, un classement par glisser-déposer et des textes à trous.",
  },
  preview: { size: "md", interactive: true, categoryWidth: curation.categoryWidth, categorySize: curation.categorySize },
  categories: curation.categories,
  category: (item) => LISTED[item.name],
  title: (item) => curation.fr?.[item.name]?.[0] ?? item.title ?? item.name,
  rel: (file) => file.path.replace(/^src\/components\/ui\//, "ui/").replace(/^src\/lib\//, "lib/"),
  describe: (d) => d,
  externals: { "@react-aria/dnd": "react-aria" },

  async loadIndex() {
    const registry = JSON.parse(await get("registry.json"));
    const byName = Object.fromEntries(registry.items.map((i) => [i.name, i]));
    // The docs demos also wrap some pieces in a Field (curation.parts).
    const needed = closure(byName, [...Object.keys(LISTED), ...(curation.parts ?? [])]);
    const items = [];
    for (const entry of registry.items) {
      if (!needed.has(entry.name) || entry.name === "utils") {
        items.push({ name: entry.name, files: [] });
        continue;
      }
      const files = [];
      for (const f of entry.files ?? []) {
        let content = await get(f.path);
        if (f.path === "src/components/ui/tokens.css") content = dahomeyUiTokens(content, await get("design-system/tokens.css"));
        files.push({ path: f.path, type: /\.css$/.test(f.path) ? "registry:file" : f.type === "registry:lib" ? "registry:lib" : "registry:ui", target: f.target?.replace(/^@ui\//, "@components/ui/"), content });
      }
      items.push({
        name: entry.name,
        title: entry.title ?? entry.name,
        description: curation.fr?.[entry.name]?.[1] ?? entry.description ?? "",
        type: entry.type === "registry:lib" ? "registry:lib" : "registry:ui",
        dependencies: [...new Set((entry.dependencies ?? []).filter((d) => !/^@fontsource\//.test(d)).map((d) => (d === "@react-aria/dnd" ? "react-aria" : d)))],
        registryDependencies: (entry.registryDependencies ?? []).filter((d) => d !== "utils"),
        files,
      });
    }
    return { items };
  },
  skip(entry) {
    if (LISTED[entry.name]) return null;
    if (entry.files?.length) return null; // a part a listed item needs
    const why = curation.exclude?.[entry.name];
    return why ? `${curation.excludeReasons[why[0]]}${why[1] ? `: ${why[1]}` : ""}` : "not needed by a listed item";
  },
  listed: (item) => Boolean(LISTED[item.name]),
  exportName: (item) => curation.exportName?.[item.name] ?? null,

  transformSource: (code) => neutral(code),
  transformFile: (code, { rel }) => flatten(code, rel),

  async demo(item) {
    const where = curation.demoSource?.[item.name];
    if (!where) return null;
    let src = await get(`apps/web/src/demos/${where[0]}`);
    for (const [from, to] of curation.demoSourcePatches?.[item.name] ?? []) {
      if (!src.includes(from)) throw new Error(`ghostui demo source ${item.name}: patch no longer applies (${from.slice(0, 60)}…)`);
      src = src.split(from).join(to);
    }
    const r = extractPreview(neutral(src), { entry: where[1], dropModules: (s) => SHOWCASE_ONLY.test(s), mapModule: (s) => s.replace(/^@\/components\/ui\//, "@/src/components/ui/") });
    if (!r?.code) throw new Error(`no preview (${r?.missing?.join(", ") ?? "entry not found"})`);
    return { code: r.code, origin: "src/components/__demo__/x.tsx" };
  },

  reportNotes: [
    `Read at commit ${SHA} of ${REPO} (registry.json, its files, design-system/tokens.css, apps/web/src/demos for the previews).`,
    "Kept: the pieces with no Dahomey equivalent; Ghost's primitives install with them as parts (not listed).",
  ],
};
