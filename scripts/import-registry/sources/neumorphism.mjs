// Neumorphism UI (https://neumorphism-ui.andongmin.com): a soft-shadow component system on Base UI and
// Tailwind v4 (surfaces raised from or pressed into the background), with recharts examples and page
// templates.
//
// - Licence: MIT, LICENSE of github.com/andongmin94/neumorphism-ui (« MIT License  Copyright (c) 2026
//   andongmin94 »), pinned below. The library is free; there is no paid tier.
// - Items and files: registry/catalog.json of the repository at the pinned commit.
// - Previews: the usage example of each component's docs page (docs/components/docs/
//   component-usage-examples.ts); the blocks render their own `…Example`; the blog templates read the
//   docs' sample articles (docs/components/docs/blog-demo.ts).
// - Style: the system reads `--neu-*` variables. They are set once, from Dahomey's tokens, in
//   styles/neumorphism.css: surfaces are --surface-2 (the colour of the preview stage), shadows are
//   neutral (black and white mixes, never a hue), the source's gradient fills are flat, and its
//   coloured primary shadows are the neutral raised and inset ones. Its five colour presets are left out.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { fetchText } from "../lib/fetch.mjs";
import { ROSETTE_KIT, rosettes } from "../lib/rosette.mjs";

export const SHA = "ac542bdc6cd2b71a06018786fa63a313b784f91b";
const REPO = "https://github.com/andongmin94/neumorphism-ui";
const RAW = `https://raw.githubusercontent.com/andongmin94/neumorphism-ui/${SHA}`;
const SITE = "https://neumorphism-ui.andongmin.com";
const here = dirname(fileURLToPath(import.meta.url));
const cache = join(here, "../.cache/neumorphism/text");
const get = (path) => fetchText(`${RAW}/${path}`, cache);
const curation = JSON.parse(readFileSync(join(here, "neumorphism.curation.json"), "utf8"));
const LISTED = curation.listed;

// ------------------------------------------------------------------ the style sheet, on Dahomey's tokens

const rim = (c) => `-1px -1px 0px 0px ${c}, `;
const pair = (o, b, d, l, inset = "") => `${inset}${o}px ${o}px ${b}px ${d}, ${inset}${-o}px ${-o}px ${b}px ${l}`;
const mix = (v, p) => `color-mix(in srgb, ${v} ${p}%, transparent)`;

function modeVars(mode) {
  const light = mode === "light";
  const D = "var(--neu-shadow-dark)";
  const L = "var(--neu-shadow-light)";
  const RD = light ? mix(D, 92) : D;
  const RL = mix(L, light ? 74 : 94);
  const RS = mix(L, light ? 64 : 84);
  const RP = mix(L, light ? 68 : 84);
  const R = rim(light ? mix(L, 82) : mix("var(--foreground)", 10));
  const small = light ? 2 : 3;
  return {
    "--neu-shadow-dark": light ? mix("var(--foreground)", 18) : "rgb(0 0 0 / 0.5)",
    "--neu-shadow-light": light ? "rgb(255 255 255 / 0.9)" : mix("var(--foreground)", 6),
    "--neu-edge": light ? "transparent" : mix("var(--foreground)", 4),
    "--neu-overlay": light ? "rgb(0 0 0 / 0.28)" : "rgb(0 0 0 / 0.55)",
    "--neu-error-text": light ? "color-mix(in srgb, var(--destructive) 76%, var(--foreground))" : "var(--destructive)",
    "--neu-shadow-raised": R + pair(6, 14, RD, RL),
    "--neu-shadow-raised-sm": R + pair(small, 7, RD, RS),
    "--neu-shadow-hover": R + pair(small + 1, 10, RD, RS),
    "--neu-shadow-inset": pair(2, 7, D, mix(L, 86), "inset "),
    "--neu-shadow-inset-sm": pair(1, 3, D, L, "inset "),
    "--neu-shadow-plate": `1px 2px 3px -1px ${RD}, ${R}4px 4px 10px -2px ${RD}, -3px -3px 7px -1px ${RP}`,
    "--neu-shadow-floating": `0 16px 40px ${D}, 0 3px 8px ${D}, inset 1px 1px 0 ${mix("var(--neu-edge)", 45)}`,
  };
}

const SHARED_VARS = {
  "--neu-font-sans": "var(--font-geist-sans), ui-sans-serif, system-ui, sans-serif",
  "--neu-font-mono": "var(--font-geist-mono), ui-monospace, monospace",
  "--neu-surface": "var(--surface-2)",
  "--neu-surface-soft": "color-mix(in srgb, var(--surface-2) 94%, white)",
  "--neu-surface-low": "color-mix(in srgb, var(--surface-2) 94%, black)",
  "--neu-accent-ink": "color-mix(in srgb, var(--primary) 72%, var(--foreground))",
  "--neu-selected": "color-mix(in srgb, var(--primary) 8%, var(--neu-surface))",
  "--neu-selected-border": "color-mix(in srgb, var(--primary) 44%, var(--border))",
  // The source's gradient fills, flat: the surface colour alone shows.
  "--neu-fill-raised": "none",
  "--neu-fill-inset": "none",
  "--neu-fill-primary": "none",
  // Its primary and destructive shadows are tinted with the accent: neutral ones instead.
  "--neu-shadow-primary": "var(--neu-shadow-raised-sm)",
  "--neu-shadow-primary-hover": "var(--neu-shadow-hover)",
  "--neu-shadow-primary-inset": "var(--neu-shadow-inset)",
  "--neu-shadow-destructive-inset": "var(--neu-shadow-inset)",
  "--neu-select-arrow": `url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#8c8f84" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>')}")`,
  "--neu-radius-control": "8px",
  "--neu-radius-small": "4px",
  "--neu-radius-surface": "12px",
  "--neu-radius-overlay": "12px",
  "--neu-duration": "180ms",
};

const block = (sel, vars) => `${sel} {\n${Object.entries(vars).map(([k, v]) => `  ${k}: ${v};`).join("\n")}\n}`;
export const STYLES = `/* Neumorphism UI's --neu-* variables, set from Dahomey's tokens: neutral soft shadows, flat fills, radii 4/8/12. */
${block(":root,\n[data-theme]", SHARED_VARS)}

${block(':root,\n[data-theme="light"]', modeVars("light"))}

${block('[data-theme="dark"]', modeVars("dark"))}

@media (prefers-reduced-motion: reduce) {
  :root {
    --neu-duration: 0.01ms;
  }
}
`;
const STYLE_NOTE =
  'Neumorphism UI parts read their --neu-* variables from one stylesheet: import it once in your global CSS, after Tailwind (path relative to app/globals.css): @import "../components/dahomey/neumorphism/styles/neumorphism.css";';

// ------------------------------------------------------------------ copy and demos

const neutral = (code) => Object.entries(curation.people ?? {}).reduce((out, [from, to]) => out.split(from).join(to), code);
const patch = (code, list, where) => {
  let out = code;
  for (const [from, to] of list ?? []) {
    if (!out.includes(from)) throw new Error(`neumorphism ${where}: patch no longer applies (${from.slice(0, 60)}…)`);
    out = out.split(from).join(to);
  }
  return out;
};
const hold = (code) => code.replace(/#(\d{3,8})(?![0-9a-zA-Z_-])/g, (w, d) => (/^0+$/.test(d) ? w : `HASHNUM${d}HASHNUM`)).replace(/\[(stroke|fill)='#([0-9a-fA-F]{3,6})'\]/g, "[$1='HASHLIT$2HASHLIT']");
const release = (code) => code.replace(/HASHNUM(\d+)HASHNUM/g, "#$1").replace(/HASHLIT(\w+)HASHLIT/g, "#$1");
// The source's own coloured tokens: success is Dahomey's third brand colour.
const tokens = (code) => code.replace(/var\(--success\)/g, "var(--brand-3)").replace(/(?<![\w-])((?:[\w-]+:)*(?:bg|text|border|fill|stroke))-success(?![\w-])/g, "$1-brand-3");
// Its own utils (cn and mergeClassName for Base UI state classes) ship with it, not the project's.
const ownUtils = (code) => code.replace(/(["'])@\/lib\/utils\1/g, '"@/src/lib/utils"');
const localLinks = (code) => code.replace(/(["'])\/(?:docs|components|templates)(?:\/[^"']*)?\1/g, '"#"');

let USAGE = null;
async function usageExamples() {
  if (USAGE) return USAGE;
  const src = await get("docs/components/docs/component-usage-examples.ts");
  USAGE = {};
  const parts = src.split(/^ {2}"?([a-z-]+)"?: `/m);
  for (let i = 1; i < parts.length; i += 2) {
    const body = parts[i + 1];
    // A snippet ends with its component's closing brace and the backtick: "\n}`".
    const close = body.indexOf("\n}`");
    const end = close >= 0 ? close + 2 : body.lastIndexOf("`");
    USAGE[parts[i]] = body.slice(0, end).replace(/\\`/g, "`").replace(/\\\$\{/g, "${");
  }
  return USAGE;
}

// ------------------------------------------------------------------ the source

export default {
  id: "neumorphism",
  prefix: "neumorphism",
  name: "Neumorphism UI",
  homepage: SITE,
  registryUrl: `${RAW}/registry/catalog.json`,
  namespace: "@neumorphism-ui",
  sourceUrls: [`${SITE}/r/`],
  updatedAt: "2026-12-08",
  licence: {
    spdx: "MIT",
    copyright: "Copyright (c) 2026 andongmin94",
    url: `${REPO}/blob/${SHA}/LICENSE`,
    thirdParty: [
      `- Source: ${SITE}, Neumorphism UI (repository ${REPO}, commit ${SHA}, registry/catalog.json).`,
      "- Licence: MIT, LICENSE file of the repository (« MIT License  Copyright (c) 2026 andongmin94 »). The library is free, with no paid tier.",
      "- Used in: `registry/dahomey/neumorphism/`, installed into `components/dahomey/neumorphism/`: the components, the recharts examples, the page templates and `styles/neumorphism.css` (its --neu-* variables set from Dahomey's tokens). The site's previews are the usage examples of its docs pages and the blocks' own examples.",
      "- Changes: neutral soft shadows only (black and white mixes), gradient fills made flat, accent-tinted shadows replaced by neutral ones, surfaces and colours from Dahomey's tokens, radii 4/8/12, Geist, its five colour presets left out.",
      "",
      'MIT License. Copyright (c) 2026 andongmin94. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.',
    ].join("\n"),
  },
  scheme: "light",
  page: {
    route: "neumorphism",
    title: "Neumorphism UI",
    section: "composants",
    icon: "neumorphism",
    lead: "un système complet de style neumorphique : surfaces qui sortent du fond ou s'y enfoncent, ombres douces et neutres. Composants, graphiques et pages modèles, sur les couleurs des dix thèmes Dahomey.",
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
  exportName: (item) => item.files.map((f) => f.content.match(/export function (\w+Example)\b/)?.[1]).find(Boolean) ?? null,

  async loadIndex() {
    const catalog = JSON.parse(await get("registry/catalog.json"));
    const items = [];
    for (const entry of catalog.items) {
      const keep = LISTED[entry.name] || curation.parts.includes(entry.name);
      const files = [];
      if (keep) {
        for (const f of entry.files ?? []) {
          const ui = f.path.startsWith("src/components/ui/");
          files.push({ path: f.path, type: ui ? "registry:ui" : f.type === "registry:block" ? "registry:ui" : f.type, target: ui ? undefined : f.target, content: await get(`registry/${f.path}`) });
        }
      }
      items.push({
        name: entry.name,
        title: entry.title ?? entry.name,
        description: curation.fr?.[entry.name]?.[1] ?? entry.description ?? "",
        type: "registry:ui",
        dependencies: (entry.dependencies ?? []).filter((d) => d !== "react-is"),
        registryDependencies: (entry.registryDependencies ?? []).map((d) => (d.includes("/") ? d : `@neumorphism-ui/${d}`)),
        files,
        docs: STYLE_NOTE,
      });
    }
    return { items };
  },

  skip(entry) {
    if (LISTED[entry.name] || curation.parts.includes(entry.name)) return null;
    if (entry.name.startsWith("style-")) return "colour preset of the source: Dahomey's ten themes apply instead";
    const why = curation.exclude?.[entry.name];
    if (why) return `${curation.excludeReasons[why[0]] ?? why[0]}${why[1] ? `: ${why[1]}` : ""}`;
    return "not listed";
  },
  listed: (item) => Boolean(LISTED[item.name]),

  // Overlays dim the page without blurring it (no glass outside Dahomey's glass section).
  transformSource: (code) => hold(tokens(rosettes(neutral(ownUtils(code))).code)).replace(/ (?:[\w-]+:)*backdrop-blur(?:-\w+)?(?![\w-])/g, ""),
  extraFiles: [
    { rel: "kit/rosette.tsx", title: "Rosette (Dahomey)", content: ROSETTE_KIT, addTo: (item) => item.files.some((f) => rosettes(f.content ?? "").used) },
    { rel: "styles/neumorphism.css", title: "Neumorphism UI variables (Dahomey)", content: STYLES, addTo: () => true },
  ],
  transformFile: (code, { rel }) => patch(release(code), curation.filePatches?.[rel], rel),

  async demo(item) {
    const code = (await usageExamples())[item.name];
    if (!code) return null;
    return hold(tokens(rosettes(localLinks(patch(neutral(ownUtils(code)), curation.demoPatches?.[item.name], `demo ${item.name}`))).code));
  },
  transformDemo: (code) => release(code),
  async demoFiles() {
    const src = await get("docs/components/docs/blog-demo.ts");
    const data = neutral(src)
      .replace(/import type \{ BlogArticle \} from "[^"]+";/, 'import type { BlogArticle } from "@/registry/dahomey/neumorphism/blocks/blog-post";')
      .replace(/import type \{ Locale \} from "[^"]+";\n/, "")
      .replace(/\} satisfies Record<Locale, /, "} satisfies Record<string, ");
    return { "blog-demo.tsx": data };
  },

  reportNotes: [
    `Read at commit ${SHA} of ${REPO} (registry/catalog.json and the files it lists).`,
    "Previews: the usage example of each docs page (docs/components/docs/component-usage-examples.ts); blocks render their own …Example.",
    "The --neu-* variables are set from Dahomey's tokens in styles/neumorphism.css (neutral shadows, flat fills). The 5 colour presets are not imported.",
  ],
};
