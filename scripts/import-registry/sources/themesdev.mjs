// themes.dev UI (https://www.themes.dev/ui): free shadcn/ui blocks, page templates and components,
// from the MIT repository github.com/themesdev/ui at a pinned commit.
//
// - Licence: MIT, LICENSE of the repository (« MIT License  Copyright (c) 2026 themes.dev »). themes.dev
//   also sells a Studio, UI Pro and paid templates: none of them is in the repository, and none is
//   listed, fetched or read. Only the repository's free registry (r/*.json) is used.
// - The 34 items that are shadcn/ui's own components (button, card, tabs…: an install line pointing at
//   ui.shadcn.com plus an example) are Dahomey primitives already: not imported. The Astro kit is not React.
// - Blocks are written against shadcn/ui: Dahomey's own primitives stand in for the ones it ships with
//   the same API (button, badge, card, input…); the others (separator, progress, sheet, collapsible,
//   breadcrumb, native-select) travel with the items, as shadcn/ui's Base UI flavour copied in Calm UI's
//   MIT repository (MIT, Copyright (c) 2023 shadcn).
// - The demo photographs live on themes.dev's site, not in the repository: they are not used. Each one
//   is replaced by one of Dahomey's own pictures (photographs, product renders, bot portraits).
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { flattenSvgGradients, keepNeutrals, mapShapes } from "./beui.mjs";
import { mapTheme } from "../lib/theme.mjs";
import { fetchText } from "../lib/fetch.mjs";
import { ROSETTE_KIT, rosettes } from "../lib/rosette.mjs";

const SHA = "3e2155b9553b20bd7b49877f318f82ae024ab8e6";
const REPO = "https://github.com/themesdev/ui";
const RAW = `https://raw.githubusercontent.com/themesdev/ui/${SHA}`;
const CALM_SHA = "cfc61718460b3a0f321745b7430ec570d6c74ba0";
const CALM_RAW = `https://raw.githubusercontent.com/akash3444/shadcn-ui-blocks/${CALM_SHA}`;
const SITE = "https://www.themes.dev/ui";
const here = dirname(fileURLToPath(import.meta.url));
const curation = JSON.parse(readFileSync(join(here, "themesdev.curation.json"), "utf8"));

/** shadcn/ui items Dahomey ships with a compatible API. */
const EQUIVALENTS = ["button", "badge", "card", "input", "textarea", "label", "kbd", "avatar", "checkbox", "switch", "table", "tabs"];
/** shadcn/ui primitives the items need that Dahomey does not ship: carried with them. */
const CARRIED = ["separator", "progress", "sheet", "collapsible", "breadcrumb", "native-select"];

let fetcher = null;
const textCache = join(here, "../.cache/themesdev/text");
const getText = (url) => fetchText(url, textCache).catch(() => null);

// ------------------------------------------------------------------ pictures

const hash = (s) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
};
const PHOTOS = curation.pictures.photos;
const PRODUCTS = curation.pictures.products;
const FACES = curation.pictures.faces;
/** The Dahomey picture for a themes.dev demo photograph (always the same one for the same photo). */
export function pictureFor(dir, name) {
  const key = `${dir}/${name}`;
  if (curation.pictures.map[key]) return curation.pictures.map[key];
  if (curation.pictures.faceDirs.includes(dir) || curation.pictures.faceNames.includes(name)) return FACES[hash(key) % FACES.length];
  if (curation.pictures.productDirs.includes(dir)) return PRODUCTS[hash(key) % PRODUCTS.length];
  return PHOTOS[hash(key) % PHOTOS.length];
}
function swapPhotos(code) {
  return code
    .replace(/(["'`])(?:https:\/\/www\.themes\.dev)?\/ui\/photos\/([\w-]+)\/([\w-]+)\.webp\1/g, (whole, q, dir, name) => `${q}${pictureFor(dir, name)}${q}`)
    // `/ui/photos/<dir>/${name}.webp`: a table of the folder's pictures.
    .replace(/`(?:https:\/\/www\.themes\.dev)?\/ui\/photos\/([\w-]+)\/\$\{([^}]+)\}\.webp`/g, (whole, dir, expr) => {
      const names = curation.pictures.names[dir] ?? [];
      const table = Object.fromEntries(names.map((n) => [n, pictureFor(dir, n)]));
      return `((${JSON.stringify(table)} as Record<string, string>)[${expr}] ?? ${JSON.stringify(PHOTOS[0])})`;
    });
}

// ------------------------------------------------------------------ copy

const NEUTRAL = Object.entries(curation.neutral ?? {}).sort((a, b) => b[0].length - a[0].length);
const neutral = (code) => NEUTRAL.reduce((out, [from, to]) => out.split(from).join(to), code);

// ------------------------------------------------------------------ house style

const hideNumbers = (code) => code.replace(/#(\d{3,8})(?![0-9a-zA-Z_-])/g, (whole, digits) => (/^0+$/.test(digits) ? whole : `HASHNUM${digits}HASHNUM`));
const showNumbers = (code) => code.replace(/HASHNUM(\d+)HASHNUM/g, "#$1");

/** Radii 6/8/12, no shadows or glows, Dahomey tokens; a block is a section, never the page's <main>. */
function houseStyle(code, rel) {
  let out = mapShapes(code);
  out = flattenSvgGradients(out);
  out = showNumbers(keepNeutrals(hideNumbers(out), (c) => mapTheme(c, { scheme: "light", file: rel })));
  out = out.replace(/<main(?=[\s>])/g, "<section").replace(/<\/main>/g, "</section>");
  out = out.replace(/\binterface (\w+)(<[^>{]*>)?\s+extends\s+([^{]+?)\s*\{\s*\}/g, (_, name, params, base) => `type ${name}${params ?? ""} = ${base.split(/,(?![^<]*>)/).map((b) => b.trim()).join(" & ")};`);
  return out;
}

function applyList(code, list, where) {
  let out = code;
  for (const [from, to] of list ?? []) {
    if (!out.includes(from)) throw new Error(`${where}: patch no longer applies (${from.slice(0, 70)}…)`);
    out = out.split(from).join(to);
  }
  return out;
}

const relOf = (file) => {
  const t = (file.target ?? file.path).replace(/^~\//, "");
  if (t.startsWith("components/blocks/")) return `blocks/${t.slice("components/blocks/".length)}`;
  if (t.startsWith("components/templates/")) return `templates/${t.slice("components/templates/".length)}`;
  if (t.startsWith("components/ui/")) return (CARRIED.some((n) => t === `components/ui/${n}.tsx`) ? "primitives/" : "ui/") + t.slice("components/ui/".length);
  return t.replace(/^components\//, "");
};

// ------------------------------------------------------------------ the source

export default {
  id: "themesdev",
  prefix: "themesdev",
  name: "themes.dev UI",
  homepage: SITE,
  registryUrl: `${RAW}/r/registry.json`,
  itemUrl: (name) => `${RAW}/r/${name}.json`,
  sourceUrls: [`${SITE}/r/`, "https://www.themes.dev/r/ui/"],
  setFetcher: (f) => (fetcher = f),
  updatedAt: "2026-12-07",
  licence: {
    spdx: "MIT",
    copyright: "Copyright (c) 2026 themes.dev",
    url: `${REPO}/blob/${SHA}/LICENSE`,
    thirdParty: [
      `- Source: ${SITE}, the free blocks, page templates and components of the repository ${REPO} (commit ${SHA}, registry r/*.json).`,
      "- Licence: MIT, LICENSE file of the repository (« MIT License  Copyright (c) 2026 themes.dev »). themes.dev's Studio, UI Pro and paid templates are not in the repository: none of them is used, fetched or read.",
      `- The shadcn/ui primitives some items carry (\`primitives/\`: separator, progress, sheet, collapsible, breadcrumb, native-select) are shadcn/ui's Base UI flavour as copied in Calm UI's repository (https://github.com/akash3444/shadcn-ui-blocks, commit ${CALM_SHA}, MIT): MIT License, Copyright (c) 2023 shadcn.`,
      "- Used in: `registry/dahomey/themesdev/`, installed into `components/dahomey/themesdev/`.",
      "- Changes: Dahomey paths and colour tokens; Dahomey's own primitives (button, badge, card, input, tabs…) in place of shadcn/ui's; radii 6/8/12, no shadows; the demo photographs (hosted on themes.dev, not in the repository) replaced by Dahomey's own pictures; sample names and product names made neutral; check icons replaced by Dahomey's rosette.",
      "",
      'MIT License. Copyright (c) 2026 themes.dev. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.',
    ].join("\n"),
  },
  theme: false,
  page: {
    route: "themesdev",
    title: "themes.dev UI",
    section: "composants",
    icon: "themesdev",
    lead: "sections de site éditoriales (héros, tarifs, questions fréquentes, en-têtes, pieds de page, formulaires, cartes, chiffres, actualités…), une page de connexion et quelques composants. Chaque bloc garde son contenu d'exemple et suit les jetons du thème.",
  },
  preview: {
    size: "md",
    interactive: true,
    width: 560,
    categorySize: curation.categorySize ?? {},
    categoryWidth: curation.categoryWidth ?? {},
    categoryFrame: curation.categoryFrame ?? {},
  },
  categories: curation.categories,
  category: (item) => curation.category[item.name],
  rel: relOf,
  title: (item) => curation.fr?.[item.name]?.[0] ?? item.title ?? item.name,
  describe: (d) => d,
  equivalents: Object.fromEntries(EQUIVALENTS.map((n) => [n, n])),
  // Demos (the site's previews) may use a primitive their item does not need.
  externals: Object.fromEntries(EQUIVALENTS.map((n) => [`@/components/ui/${n}`, `@/components/dahomey/${n}`])),
  listed: (item) => !(curation.unlisted ?? {})[item.name],
  // shadcn/ui's own components keep a marked name, so the items that use them read Dahomey's
  // primitives (or carry shadcn/ui's) instead of depending on these install lines.
  onIndex(index) {
    for (const entry of index.items) if (curation.shadcn.includes(entry.name)) entry.name = `${entry.name} (shadcn/ui)`;
  },
  skip(entry) {
    if (entry.name.endsWith(" (shadcn/ui)")) return "shadcn/ui's own component (an install line and an example): a Dahomey primitive already";
    if (curation.duplicates?.[entry.name]) return `duplicate: ${curation.duplicates[entry.name]}`;
    if (!(entry.name in curation.category) && !curation.exclude?.[entry.name]) return "not kept after review";
    return null;
  },
  exclude: curation.exclude ?? {},
  async prepare(item) {
    item.description = curation.fr?.[item.name]?.[1] ?? item.description ?? "";
    // The primitives Dahomey does not ship travel with the item.
    const carried = (item.registryDependencies ?? []).filter((d) => CARRIED.includes(d));
    item.registryDependencies = (item.registryDependencies ?? []).filter((d) => !CARRIED.includes(d));
    const seen = new Set(item.files.map((f) => f.target));
    const queue = [...carried];
    while (queue.length) {
      const name = queue.shift();
      const target = `components/ui/${name}.tsx`;
      if (seen.has(target)) continue;
      seen.add(target);
      const content = await getText(`${CALM_RAW}/src/registry/bases/base/ui/${name}.tsx`);
      if (!content) return `needs shadcn/ui's ${name}, which could not be read`;
      item.files.push({ path: `primitives/${name}.tsx`, target, type: "registry:ui", content, primitive: true });
      for (const m of content.matchAll(/@\/registry\/bases\/base\/ui\/([\w-]+)/g)) {
        if (EQUIVALENTS.includes(m[1])) {
          if (!item.registryDependencies.includes(m[1])) item.registryDependencies.push(m[1]);
        } else queue.push(m[1]);
      }
    }
    for (const f of item.files) f.content = f.content.replace(/@\/registry\/bases\/base\/ui\//g, "@/components/ui/");
    const packages = new Set(item.dependencies ?? []);
    for (const f of item.files) for (const m of f.content.matchAll(/from\s+["'](@base-ui\/react|class-variance-authority)[^"']*["']/g)) packages.add(m[1]);
    item.dependencies = [...packages].sort();
    return null;
  },
  transformSource(code, { file, item }) {
    let out = neutral(swapPhotos(code));
    if (item) out = applyList(out, curation.sourcePatches?.[`${item.name}:${file.target}`], `${item.name} ${file.target}`);
    return rosettes(out).code;
  },
  extraFiles: [{ rel: "kit/rosette.tsx", title: "Rosette (Dahomey)", content: ROSETTE_KIT, addTo: (item) => item.files.some((f) => rosettes(f.content ?? "").used) }],
  transformFile(code, { item, rel }) {
    if (!item) return code;
    let out = houseStyle(code, rel);
    for (const [from, to] of curation.patches?.[item.name] ?? []) out = out.split(from).join(to);
    return out;
  },
  // The site shows each component with its example, and three blocks with their page around them.
  async demo(item) {
    const path = curation.demos?.[item.name];
    if (!path) return null;
    const code = await getText(`${RAW}/${path}`);
    if (!code) return null;
    return { code: neutral(swapPhotos(code)), origin: path };
  },
  transformDemo(code, { item }) {
    let out = houseStyle(code, "demo.tsx");
    for (const [from, to] of curation.demoPatches?.[item.name] ?? []) {
      if (!out.includes(from)) throw new Error(`demo ${item.name}: patch no longer applies (${from.slice(0, 70)}…)`);
      out = out.split(from).join(to);
    }
    return rosettes(out).code;
  },
  reportNotes: [
    `Repository ${REPO}, commit ${SHA}: the free registry (r/*.json, 82 items) and the examples. themes.dev's Studio, UI Pro and paid templates are not in it and were never fetched.`,
    "The 34 shadcn/ui components of the registry are Dahomey primitives already; the Astro kit (15 items) is not React.",
    "Demo photographs (hosted on themes.dev, not in the MIT repository) are replaced by Dahomey's own pictures.",
  ],
};
