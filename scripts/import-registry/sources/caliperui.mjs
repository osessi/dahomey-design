// Caliper UI (https://caliperui.site): React components, blocks and screens drawn to one specification,
// with a free MIT registry of 130 items and a paid Pro tier (whose source is not in the repository).
//
// - Licence: MIT, LICENSE of the repository github.com/sarmaasis/caliperui (« MIT License  Copyright (c)
//   2026 Caliper UI »), pinned below. Only the free registry is read; no Pro page or file is opened.
// - Every item is read at the pinned commit (registry.json lists the files, read from the repository).
// - The preview of each listed item is the demo its free docs page shows (the page's `demoCode`,
//   caliperui.site/docs/components/<name>), with the Caliper parts it uses (button, slider…), which
//   install with it, unlisted: Dahomey lists its own primitive of each kind.
// - Caliper draws with its own tokens (tokens.css). They are renamed `--cl-*` in every file and set
//   from Dahomey's tokens in one stylesheet (styles/caliper.css), so the page's own `--accent`,
//   `--surface-*`… are never overwritten and every part follows Dahomey's ten themes and both modes.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { fetchText } from "../lib/fetch.mjs";
import { mapTheme } from "../lib/theme.mjs";
import { ROSETTE_KIT, rosettes } from "../lib/rosette.mjs";
import { flattenGradients, flattenSvgGradients, mapShapes } from "./beui.mjs";

export const SHA = "e1c5dc3ed28e993f4cb187bd6e112076ed1761a2";
const REPO = "https://github.com/sarmaasis/caliperui";
const RAW = `https://raw.githubusercontent.com/sarmaasis/caliperui/${SHA}`;
const SITE = "https://caliperui.site";
const here = dirname(fileURLToPath(import.meta.url));
const cache = join(here, "../.cache/caliperui/text");
const get = (path) => fetchText(`${RAW}/${path}`, cache);
const curation = JSON.parse(readFileSync(join(here, "caliperui.curation.json"), "utf8"));
const LISTED = curation.listed;

// ------------------------------------------------------------------ Caliper's tokens, renamed

/** Names Caliper shares with Dahomey (same meaning): left alone, so they read the page's own values. */
const SHARED = new Set(["background", "foreground", "muted", "muted-foreground", "border", "primary", "primary-foreground", "ring", "destructive", "font-mono", "font-sans"]);
let TOKENS = new Set();
/** Caliper's colour, radius and shadow utilities (its Tailwind adapter), with their token. */
let COLOR_UTILS = [];
let RADIUS_UTILS = [];
let SHADOW_UTILS = [];

const esc = (s) => s.replace(/[-/\\^$*+?.()|[\]{}]/g, "\\$&");

/** Every Caliper token read as `--cl-*`; its utilities point at those variables. */
export function renameTokens(code) {
  if (!TOKENS.size) return code;
  let out = code.replace(/var\(--([a-z0-9-]+)/g, (whole, name) => (TOKENS.has(name) && !SHARED.has(name) ? `var(--cl-${name}` : whole));
  // A declaration of a Caliper token (a part that sets one for its children) is renamed too.
  out = out.replace(/(?<![\w-])--([a-z0-9-]+)(?=\s*:)/g, (whole, name) => (TOKENS.has(name) && !SHARED.has(name) ? `--cl-${name}` : whole));
  const UTIL = "bg|text|border(?:-[trblxyse])?|fill|stroke|ring|outline|divide|from|via|to|decoration|caret|accent|placeholder|ring-offset";
  if (COLOR_UTILS.length) {
    const re = new RegExp(`(?<![\\w-])((?:[\\w-]+:|\\[[^\\]\\s]+\\]:)*(?:${UTIL}))-(${COLOR_UTILS.map(esc).sort((a, b) => b.length - a.length).join("|")})(?![\\w-])`, "g");
    out = out.replace(re, (whole, util, name) => `${util}-(--cl-${name})`);
  }
  if (RADIUS_UTILS.length) out = out.replace(new RegExp(`(?<![\\w-])((?:[\\w-]+:)*rounded(?:-[trblse]{1,2})?)-(${RADIUS_UTILS.join("|")})(?![\\w-])`, "g"), "$1-(--cl-radius-$2)");
  if (SHADOW_UTILS.length) out = out.replace(new RegExp(`(?<![\\w-])((?:[\\w-]+:)*shadow)-(${SHADOW_UTILS.join("|")})(?![\\w-])`, "g"), "$1-(--cl-shadow-$2)");
  return out;
}

/** Caliper's tokens set from Dahomey's: one block, both modes (Dahomey's tokens already change with the mode). */
const mix = (a, pct, b = "transparent") => `color-mix(in srgb, var(--${a}) ${pct}%, ${b === "transparent" ? b : `var(--${b})`})`;
const VALUES = {
  surface: "var(--surface-1)",
  elevated: "var(--surface-2)",
  "elevated-glass": "var(--surface-2)",
  "edge-light": "transparent",
  "edge-glow": "transparent",
  "blur-overlay": "0px",
  "foreground-2": "var(--muted-foreground)",
  faint: "var(--muted-foreground)",
  knob: "var(--surface-3)",
  "border-strong": mix("foreground", 32),
  accent: "var(--primary)",
  "accent-foreground": "var(--primary-foreground)",
  "accent-hover": mix("primary", 88, "foreground"),
  "accent-press": mix("primary", 78, "foreground"),
  "accent-text": mix("primary", 70, "foreground"),
  "accent-soft": mix("primary", 12),
  "chart-accent": "var(--brand-2)",
  "accent-deep": "var(--primary)",
  choice: "var(--foreground)",
  "choice-foreground": "var(--background)",
  "primary-hover": mix("primary", 88, "foreground"),
  "primary-press": mix("primary", 78, "foreground"),
  brand: mix("primary", 70, "foreground"),
  "brand-foreground": "var(--primary-foreground)",
  "brand-subtle": mix("primary", 12),
  river: "var(--brand-2)",
  "river-subtle": mix("brand-2", 15),
  success: "var(--brand-3)",
  "success-subtle": mix("brand-3", 15),
  warning: "var(--primary)",
  "warning-subtle": mix("primary", 15),
  "destructive-foreground": "#ffffff",
  "destructive-subtle": mix("destructive", 15),
  danger: "var(--destructive)",
  "danger-foreground": "#ffffff",
  overlay: "rgb(0 0 0 / 45%)",
  "shadow-overlay": "none",
  "shadow-feedback": "none",
  "shadow-resting": "none",
  "shadow-control": "none",
  "shadow-raised": "none",
  "shadow-raised-press": "none",
  "shadow-accent": "none",
  "shadow-accent-press": "none",
  "shadow-danger": "none",
  "shadow-danger-press": "none",
  "shadow-plate": "none",
  "shadow-sunken": "none",
  "shadow-field": `inset 0 0 0 1px ${mix("foreground", 18)}`,
  "shadow-field-hover": `inset 0 0 0 1px ${mix("foreground", 32)}`,
  "shadow-field-focus": "0 0 0 2px var(--ring)",
  "shadow-field-invalid": "0 0 0 2px var(--destructive)",
  "shadow-field-quiet": "inset 0 0 0 1px var(--border)",
  "ring-halo": "transparent",
  raised: "var(--surface-2)",
  "raised-hover": "var(--surface-3)",
  "raised-press": "var(--surface-3)",
  sunken: mix("foreground", 5, "background"),
  selected: mix("foreground", 8, "background"),
  "segment-track": "var(--surface-1)",
  "segment-track-ring": "inset 0 0 0 1px var(--border)",
  "segment-plate": "var(--surface-3)",
  "segment-plate-shadow": "none",
  "segment-on": "var(--foreground)",
  "danger-fill": "var(--destructive)",
  "danger-fill-hover": mix("destructive", 88, "foreground"),
  "danger-fill-press": mix("destructive", 78, "foreground"),
  "danger-fill-foreground": "#ffffff",
  field: "var(--surface-1)",
  "radius-control": "8px",
  "radius-surface": "12px",
  "radius-overlay": "12px",
  "radius-mark": "6px",
  "radius-button": "8px",
  "radius-touch": "12px",
  "font-figure": "var(--font-geist-mono), ui-monospace, monospace",
  "chart-1": "var(--brand-2)",
  "chart-2": "var(--brand-3)",
  "chart-3": "var(--primary)",
  "chart-4": "var(--muted-foreground)",
  "chart-5": "var(--foreground)",
  "chart-6": mix("muted-foreground", 60),
};

function stylesheet(tokensCss, baseCss) {
  // Tokens with a value per mode (the soft tones of tags and avatars) keep Caliper's own two values.
  const light = new Map();
  const dark = new Map();
  // Comments and @media blocks (coarse pointers, reduced motion) are left out: the base values only.
  const plain = tokensCss.replace(/\/\*[\s\S]*?\*\//g, "").replace(/@media[^{]*\{(?:[^{}]|\{[^{}]*\})*\}/g, "");
  const blocks = [...plain.matchAll(/([^{}]+)\{([^{}]*)\}/g)];
  for (const [, sel, body] of blocks) {
    const target = /dark/.test(sel) ? dark : /density/.test(sel) ? null : light;
    if (!target) continue;
    for (const m of body.matchAll(/--([a-z0-9-]+)\s*:\s*([^;]+);/g)) target.set(m[1], m[2].trim());
  }
  const value = (name, map) => VALUES[name] ?? renameTokens(map.get(name));
  const lines = (map, onlyDiffering) =>
    [...map.keys()]
      .filter((n) => !SHARED.has(n) && (!onlyDiffering || (!VALUES[n] && light.get(n) !== map.get(n))))
      .map((n) => `  --cl-${n}: ${value(n, map)};`)
      .join("\n");
  const keyframes = [...baseCss.matchAll(/@keyframes\s+[\w-]+\s*\{(?:[^{}]|\{[^{}]*\})*\}/g)].map((m) => m[0]);
  const seen = new Set();
  const unique = keyframes.filter((k) => {
    const name = k.match(/@keyframes\s+([\w-]+)/)[1];
    if (seen.has(name)) return false;
    seen.add(name);
    return true;
  });
  return `/* Caliper UI's tokens, renamed --cl-* and set from Dahomey's (radii 6/8/12, no drop shadows), and its shared animations. */
:root,
[data-theme="light"],
[data-theme="dark"] {
${lines(light, false)}
}

[data-theme="dark"] {
${lines(dark, true)}
}

${renameTokens(tokensCss.match(/@media \(prefers-reduced-motion[^{]*\{(?:[^{}]|\{[^{}]*\})*\}/)?.[0] ?? "")}

${renameTokens(unique.join("\n\n"))}
`;
}

// ------------------------------------------------------------------ house style

/** Copy such as « #842 » is not a colour. */
const hold = (code) => code.replace(/#(\d{3,8})(?![0-9a-zA-Z_-])/g, (w, d) => (/^0+$/.test(d) ? w : `HASHNUM${d}HASHNUM`));
const release = (code) => code.replace(/HASHNUM(\d+)HASHNUM/g, "#$1");
const neutral = (code) => Object.entries(curation.people ?? {}).reduce((out, [from, to]) => out.split(from).join(to), code);

function themeFile(code, rel) {
  let out = renameTokens(code);
  if (/\.tsx?$/.test(rel)) {
    out = mapShapes(out).replace(/(?<![\w-])((?:[\w-]+:)*rounded(?:-[trblse]{1,2})?)-\[(?:1[3-9]|[2-9]\d)px\]/g, "$1-xl");
    out = flattenSvgGradients(flattenGradients(out));
  }
  out = release(mapTheme(hold(out), { scheme: "light", file: rel }));
  for (const [from, to] of curation.filePatches?.[rel] ?? []) {
    if (!out.includes(from)) throw new Error(`caliperui ${rel}: patch no longer applies (${from.slice(0, 60)}…)`);
    out = out.split(from).join(to);
  }
  return out;
}

// ------------------------------------------------------------------ the docs page's demo

async function demoOf(name, docs) {
  const html = await fetchText(`${SITE}${docs}`, join(here, "../.cache/caliperui/pages"));
  const rsc = [...html.matchAll(/self\.__next_f\.push\(\[1,("(?:[^"\\]|\\.)*")\]\)<\/script>/g)].map((m) => JSON.parse(m[1])).join("");
  const ref = rsc.match(/"demoCode":"\$(\w+)"/)?.[1];
  if (ref) {
    const at = rsc.match(new RegExp(`(?:^|\\n)${ref}:T([0-9a-f]+),`));
    if (!at) return null;
    const bytes = Buffer.from(rsc.slice(at.index + at[0].length), "utf8");
    return bytes.subarray(0, parseInt(at[1], 16)).toString("utf8");
  }
  const inline = rsc.match(/"demoCode":"((?:[^"\\]|\\.)*)"/)?.[1];
  return inline ? JSON.parse(`"${inline}"`) : null;
}

// ------------------------------------------------------------------ the source

let STYLES = "";
let DOCS = {};
const STYLE_NOTE =
  'Caliper UI parts read their tokens from one stylesheet: import it once in your global CSS, after Tailwind (path relative to app/globals.css): @import "../components/dahomey/caliperui/styles/caliper.css";';

export default {
  id: "caliperui",
  prefix: "caliperui",
  name: "Caliper UI",
  homepage: "https://caliperui.site",
  registryUrl: `${RAW}/registry.json`,
  namespace: "@caliper",
  sourceUrls: ["https://caliperui.site/r/"],
  updatedAt: "2026-12-07",
  licence: {
    spdx: "MIT",
    copyright: "Copyright (c) 2026 Caliper UI",
    url: `${REPO}/blob/${SHA}/LICENSE`,
    thirdParty: [
      `- Source: https://caliperui.site, Caliper UI (free components of /docs/components; registry https://caliperui.site/r/<name>.json; repository ${REPO}, branch master, commit ${SHA}).`,
      "- Licence: MIT, LICENSE file of the repository (« MIT License  Copyright (c) 2026 Caliper UI »). Only the free registry is used: Caliper Pro, its templates and screens are a separate paid tier, nothing of it is read or used.",
      "- Used in: `registry/dahomey/caliperui/`, installed into `components/dahomey/caliperui/`: each listed part with its own stylesheet, the Caliper parts its demo uses (button, slider…) and `styles/caliper.css` (Caliper's tokens, renamed `--cl-*`, set from Dahomey's tokens, and its shared animations). The site's previews are the demos of each part's docs page.",
      "- Changes: Caliper's tokens renamed and mapped to Dahomey's (accent → primary, success → brand-3, warning → primary), radii 6/8/12, no drop shadows or blurred backdrops, sample names made neutral.",
      "",
      'MIT License. Copyright (c) 2026 Caliper UI. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.',
    ].join("\n"),
  },
  theme: false,
  page: {
    route: "caliperui",
    title: "Caliper UI",
    section: "composants",
    icon: "caliperui",
    lead: "petits instruments animés qui disent un état sans un mot de trop : jauge à bulle, boulier, phase de lune, batterie, signal, bâtons de comptage, touches qui s'affichent. Les éléments gratuits seulement, chacun avec la démo de sa documentation.",
  },
  preview: {
    size: "md",
    interactive: true,
    categoryWidth: curation.categoryWidth,
    categorySize: curation.categorySize,
  },
  categories: curation.categories,
  category: (item) => LISTED[item.name] ?? "instruments",
  title: (item) => curation.fr?.[item.name]?.[0] ?? item.title ?? item.name,
  describe: (d) => d,
  externals: {},

  async loadIndex() {
    const registry = JSON.parse(await get("registry.json"));
    const tokens = await get("registry/styles/tokens.css");
    const adapter = await get("registry/styles/tailwind.css");
    TOKENS = new Set([...tokens.matchAll(/--([a-z0-9-]+)\s*:/g)].map((m) => m[1]));
    COLOR_UTILS = [...adapter.matchAll(/--color-([a-z0-9-]+):/g)].map((m) => m[1]).filter((n) => !SHARED.has(n));
    RADIUS_UTILS = [...adapter.matchAll(/--radius-([a-z0-9-]+):/g)].map((m) => m[1]);
    SHADOW_UTILS = [...adapter.matchAll(/--shadow-([a-z0-9-]+):/g)].map((m) => m[1]);
    STYLES = stylesheet(tokens, await get("registry/styles/base.css"));
    const items = [];
    for (const entry of registry.items) {
      if (entry.name === "styles") continue;
      DOCS[entry.name] = entry.meta?.docs;
      const files = [];
      for (const f of entry.files ?? []) files.push({ path: f.path, type: f.type === "registry:file" ? "registry:file" : "registry:ui", target: f.target, content: await get(f.path) });
      items.push({
        name: entry.name,
        title: entry.title ?? entry.name,
        description: curation.fr?.[entry.name]?.[1] ?? entry.description ?? "",
        type: "registry:ui",
        dependencies: entry.dependencies ?? [],
        registryDependencies: [...(entry.registryDependencies ?? []).filter((d) => !/\/styles\.json$/.test(d)), ...(curation.parts?.[entry.name] ?? []).map((p) => `@caliper/${p}`)],
        files,
        docs: STYLE_NOTE,
      });
    }
    return { items };
  },

  skip(entry) {
    if (LISTED[entry.name] || Object.values(curation.parts ?? {}).flat().includes(entry.name)) return null;
    const why = curation.exclude?.[entry.name];
    if (why) return `${curation.excludeReasons[why[0]] ?? why[0]}${why[1] ? `: ${why[1]}` : ""}`;
    return "not listed";
  },
  listed: (item) => Boolean(LISTED[item.name]),

  transformSource: (code) => rosettes(neutral(code)).code,
  extraFiles: [
    { rel: "kit/rosette.tsx", title: "Rosette (Dahomey)", content: ROSETTE_KIT, addTo: (item) => item.files.some((f) => rosettes(f.content ?? "").used) },
    {
      rel: "styles/caliper.css",
      title: "Caliper UI tokens (Dahomey)",
      get content() {
        return STYLES;
      },
      addTo: () => true,
    },
  ],
  transformFile: (code, { item, rel }) => (item ? themeFile(code, rel) : code),

  async demo(item) {
    const code = await demoOf(item.name, DOCS[item.name]);
    if (!code) return null;
    let out = neutral(code);
    for (const [from, to] of curation.demoPatches?.[item.name] ?? []) {
      if (!out.includes(from)) throw new Error(`caliperui demo ${item.name}: patch no longer applies (${from.slice(0, 60)}…)`);
      out = out.split(from).join(to);
    }
    return out;
  },
  transformDemo: (code) => {
    let out = mapShapes(renameTokens(code)).replace(/(?<![\w-])((?:[\w-]+:)*rounded(?:-[trblse]{1,2})?)-\[(?:1[3-9]|[2-9]\d)px\]/g, "$1-xl");
    return release(mapTheme(hold(out), { scheme: "light", file: "demo.tsx" }));
  },

  reportNotes: [
    `Read at commit ${SHA} of ${REPO} (registry.json and the files it lists): the free registry only. Pro source is not in the repository and no Pro page was opened.`,
    "Previews: the demo of each part's free docs page (caliperui.site/docs/components/<name>, its `demoCode`).",
    "Caliper's tokens are renamed --cl-* in every file and set from Dahomey's tokens in styles/caliper.css (one stylesheet, imported once).",
  ],
};
