// neobrutal-ui (https://neobrutal-ui.andongmin.com): a neo-brutalist component system on Base UI and
// Tailwind v4 (thick ink borders, hard offset shadows, buttons that press in), with recharts examples
// and page templates.
//
// - Licence: MIT, LICENSE of github.com/andongmin94/neobrutal-ui (« MIT License  Copyright (c) 2023
//   Samuel Breznjak »), pinned below. The library is free; there is no paid tier.
// - The item list comes from the public registry index (neobrutal-ui.andongmin.com/r/registry.json);
//   every file is read from the repository at the pinned commit.
// - Previews: the docs examples of each component (docs/src/examples/ui/<name>), the template pages
//   (registry/src/blocks/templates/pages/<name>/page.tsx) for the templates.
// - Style: the system's own tokens are drawn from Dahomey's in every file. `main` is the theme colour
//   (--primary), the ink of borders and offset shadows is --foreground (dark ink on light paper, light
//   ink on dark paper), panels are --surface-1, radii 6px. The offset shadows stay: they are the style,
//   always in ink, never coloured. Its twenty colour themes are left out: Dahomey's ten themes apply.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { fetchText } from "../lib/fetch.mjs";
import { ROSETTE_KIT, rosettes } from "../lib/rosette.mjs";

export const SHA = "7c8689ed32381039c40e0e40080180089f1cccff";
const REPO = "https://github.com/andongmin94/neobrutal-ui";
const RAW = `https://raw.githubusercontent.com/andongmin94/neobrutal-ui/${SHA}`;
const SITE = "https://neobrutal-ui.andongmin.com";
const here = dirname(fileURLToPath(import.meta.url));
const cache = join(here, "../.cache/neobrutal/text");
const get = (path) => fetchText(`${RAW}/${path}`, cache);
const tryGet = (path) => get(path).catch(() => null);
const curation = JSON.parse(readFileSync(join(here, "neobrutal.curation.json"), "utf8"));
const LISTED = curation.listed;

// ------------------------------------------------------------------ the style, on Dahomey's tokens

const INK = "var(--foreground)";
const SHIFT = { boxShadow: "4px", press: "3px", reverseBoxShadow: "-4px" };

/** The system's tokens, as Dahomey's (mapCssVars rewrites `var(--x)` and the utilities `bg-x`, `border-x`…). */
export const CSS_VARS = {
  "--main": "--primary",
  "--main-foreground": "--primary-foreground",
  "--secondary-background": "--surface-1",
  "--secondary": "--foreground",
  "--secondary-foreground": "--background",
  "--muted": "--surface-2",
  "--accent": "--primary",
  "--accent-foreground": "--primary-foreground",
  "--border": "--foreground",
  "--input": "--foreground",
  "--color-border": "--foreground",
  "--error": "--destructive",
  "--sidebar": "--background",
  "--sidebar-foreground": "--foreground",
  "--sidebar-primary": "--primary",
  "--sidebar-primary-foreground": "--primary-foreground",
  "--sidebar-accent": "--primary",
  "--sidebar-accent-foreground": "--primary-foreground",
  "--sidebar-border": "--foreground",
  "--sidebar-ring": "--ring",
};

/** Shadows, offsets, radii and weights the system reads from its theme, written out. */
export function brutal(code) {
  return code
    .replace(/(?<![\w-])shadow-shadow(?![\w-])/g, `shadow-[4px_4px_0_0_${INK}]`)
    .replace(/(?<![\w-])shadow-press(?![\w-])/g, `shadow-[1px_1px_0_0_${INK}]`)
    // A pressed button lies flat: no shadow at all (the source writes it as a zero-size shadow).
    .replace(/(?<![\w-])shadow-\[0_0_0_0_var\(--border\)\]/g, "shadow-none")
    .replace(/(?<![\w-])(-?)translate-([xy])-(boxShadow|reverseBoxShadow|press)[XY](?![\w-])/g, (_, neg, axis, kind) => `translate-${axis}-[${neg ? `-${SHIFT[kind]}`.replace("--", "") : SHIFT[kind]}]`)
    .replace(/var\(--box-shadow-[xy]\)/g, "4px")
    .replace(/var\(--reverse-box-shadow-[xy]\)/g, "-4px")
    .replace(/var\(--shadow\)/g, `4px 4px 0 0 ${INK}`)
    .replace(/var\(--radius\)/g, "6px")
    .replace(/(?<![\w-])((?:[\w-]+:)*)rounded(-[trblse]{1,2})?-base(?![\w-])/g, "$1rounded$2-[6px]")
    .replace(/(?<![\w-])font-base(?![\w-])/g, "font-medium")
    .replace(/(?<![\w-])font-heading(?![\w-])/g, "font-bold")
    .replace(/(?<![\w-])((?:[\w-]+:|\[[^\]\s]+\]:)*)bg-overlay(?![\w-])/g, "$1bg-black/80")
    .replace(/(?<![\w-])text-destructive-foreground(?![\w-])/g, "text-[black]")
    // A muted fill (radial bar track) is a quiet surface, not the system's dark chip.
    .replace(/(?<![\w-])fill-muted(?![\w-])/g, "fill-surface-2");
}

/** Copy such as « #842 » is not a colour. */
// Recharts' own default colours, matched by attribute selectors (`[stroke='#ccc']`), are not colours to paint either.
const hold = (code) =>
  code
    .replace(/#(\d{3,8})(?![0-9a-zA-Z_-])/g, (w, d) => (/^0+$/.test(d) ? w : `HASHNUM${d}HASHNUM`))
    .replace(/\[(stroke|fill)='#([0-9a-fA-F]{3,6})'\]/g, "[$1='HASHLIT$2HASHLIT']");
const release = (code) => code.replace(/HASHNUM(\d+)HASHNUM/g, "#$1").replace(/HASHLIT(\w+)HASHLIT/g, "#$1");
const neutral = (code) => Object.entries(curation.people ?? {}).reduce((out, [from, to]) => out.split(from).join(to), code);
const patch = (code, list, where) => {
  let out = code;
  for (const [from, to] of list ?? []) {
    if (!out.includes(from)) throw new Error(`neobrutal ${where}: patch no longer applies (${from.slice(0, 60)}…)`);
    out = out.split(from).join(to);
  }
  return out;
};

// ------------------------------------------------------------------ demos

const TEMPLATE_PAGES = {
  "blog-template": "blog",
  "portfolio-template": "portfolio",
  "cms-template": "cms",
  "link-hub-template": "links",
  "dashboard-template": "dashboard",
  "landing-template": "landing",
};

async function demoOf(name) {
  if (TEMPLATE_PAGES[name]) return tryGet(`registry/src/blocks/templates/pages/${TEMPLATE_PAGES[name]}/page.tsx`);
  return (await tryGet(`docs/src/examples/ui/${name}.tsx`)) ?? (await tryGet(`docs/src/examples/ui/${name}/index.tsx`));
}

// ------------------------------------------------------------------ the source

export default {
  id: "neobrutal",
  prefix: "neobrutal",
  name: "neobrutal-ui",
  homepage: SITE,
  registryUrl: `${SITE}/r/registry.json`,
  namespace: "@neobrutal-ui",
  sourceUrls: [`${SITE}/r/`],
  updatedAt: "2026-12-08",
  licence: {
    spdx: "MIT",
    copyright: "Copyright (c) 2023 Samuel Breznjak",
    url: `${REPO}/blob/${SHA}/LICENSE`,
    thirdParty: [
      `- Source: ${SITE}, neobrutal-ui (registry ${SITE}/r/registry.json; repository ${REPO}, commit ${SHA}).`,
      "- Licence: MIT, LICENSE file of the repository (« MIT License  Copyright (c) 2023 Samuel Breznjak »). The library is free, with no paid tier.",
      "- Used in: `registry/dahomey/neobrutal/`, installed into `components/dahomey/neobrutal/`: the components, the recharts examples and the page templates; the site's previews are the docs examples and template pages of the repository.",
      "- Changes: the system's colours drawn from Dahomey's tokens (main → primary, ink → foreground, panels → surface-1), offset shadows kept in ink only, radii 6px, its twenty colour themes left out, check marks → Dahomey's rosette, sample names made neutral.",
      "",
      'MIT License. Copyright (c) 2023 Samuel Breznjak. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.',
    ].join("\n"),
  },
  scheme: "light",
  cssVars: CSS_VARS,
  page: {
    route: "neobrutal",
    title: "neobrutal-ui",
    section: "composants",
    icon: "neobrutal",
    lead: "un système complet de style néo-brutaliste : bordures d'encre épaisses, ombres décalées nettes, boutons qui s'enfoncent. Composants, graphiques et pages modèles, sur les couleurs des dix thèmes Dahomey.",
  },
  preview: {
    size: "md",
    interactive: true,
    categoryWidth: curation.categoryWidth,
    categorySize: curation.categorySize,
  },
  categories: curation.categories,
  category: (item) => LISTED[item.name] ?? "affichage",
  title: (item) => curation.fr?.[item.name]?.[0] ?? item.title ?? item.name,
  describe: (d) => d,
  externals: {},

  async loadIndex({ fetcher }) {
    const registry = await fetcher.getJson(`${SITE}/r/registry.json`);
    const items = [];
    for (const entry of registry.items) {
      const files = [];
      if (LISTED[entry.name] || curation.parts.includes(entry.name)) {
        for (const f of entry.files ?? []) {
          if (f.type === "registry:page") continue;
          // Components install next to each other (shadcn's default for registry:ui); templates and data keep their folders.
          const ui = f.path.startsWith("src/components/ui/");
          files.push({ path: f.path, type: ui || f.type === "registry:component" ? "registry:ui" : f.type, target: ui ? undefined : f.target, content: await get(`registry/${f.path}`) });
        }
      }
      items.push({
        name: entry.name,
        title: entry.title ?? entry.name,
        description: curation.fr?.[entry.name]?.[1] ?? entry.description ?? "",
        type: entry.type === "registry:block" ? "registry:block" : "registry:ui",
        dependencies: (entry.dependencies ?? []).map((d) => d.replace(/@\^?[\d.]+$/, "")),
        registryDependencies: entry.registryDependencies ?? [],
        files,
      });
    }
    return { items };
  },

  skip(entry) {
    if (LISTED[entry.name] || curation.parts.includes(entry.name)) return null;
    if (entry.name.startsWith("theme-")) return "colour theme of the source: Dahomey's ten themes apply instead";
    const why = curation.exclude?.[entry.name];
    if (why) return `${curation.excludeReasons[why[0]] ?? why[0]}${why[1] ? `: ${why[1]}` : ""}`;
    return "not listed";
  },
  listed: (item) => Boolean(LISTED[item.name]),

  transformSource: (code) => hold(brutal(rosettes(neutral(code)).code)),
  extraFiles: [{ rel: "kit/rosette.tsx", title: "Rosette (Dahomey)", content: ROSETTE_KIT, addTo: (item) => item.files.some((f) => rosettes(f.content ?? "").used) }],
  transformFile: (code, { rel }) => patch(release(code), curation.filePatches?.[rel], rel),

  async demo(item) {
    const code = await demoOf(item.name);
    if (!code) return null;
    // Links to the source's docs pages lead nowhere here: they stay links, to the page itself.
    const local = patch(neutral(code), curation.demoPatches?.[item.name], `demo ${item.name}`).replace(/(["'])\/docs(?:\/[^"']*)?\1/g, '"#"');
    return hold(brutal(rosettes(local).code));
  },
  transformDemo: (code) => release(code),

  reportNotes: [
    `Read at commit ${SHA} of ${REPO}; the item list is the public registry index (${SITE}/r/registry.json).`,
    "Previews: the docs examples of the repository (docs/src/examples/ui), the template pages for the templates.",
    "Colours drawn from Dahomey's tokens: main → primary, ink (borders, offset shadows) → foreground, panels → surface-1. The source's 20 colour themes are not imported.",
  ],
};
