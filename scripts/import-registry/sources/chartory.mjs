// Chartory (https://usechartory.com): 100 free chart types for React, MIT, drawn as SVG by their own
// engine (no chart library), installed with the shadcn CLI. 198 registry items: 100 charts, their
// plots and engine (registry:lib), and the theme (chartory.css).
//
// - Licence: MIT, LICENSE.md of the repository github.com/chartory/charts (« MIT License  Copyright (c)
//   2026 BEY AGENCY LTD »), pinned below. The public repository holds the free charts only (every item
//   is `meta.access: "free"`); Chartory's paid offer (usechartory.com/pricing) is never read.
// - Every item and file is read at the pinned commit (registry.json and the files it lists).
// - Chartory's theme (chartory.css: its palette and four modes) is not installed: the chart tokens the
//   engine draws with (var(--chartory-…)) are defined from Dahomey's in each item's css (styles/chartory.css
//   on the site), so the charts follow Dahomey's mode and its ten themes. The motion classes are kept.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { fetchText } from "../lib/fetch.mjs";

const SHA = "d164438c38f92abbf5139f6712e7b6871f739833";
const REPO = "https://github.com/chartory/charts";
const RAW = `https://raw.githubusercontent.com/chartory/charts/${SHA}`;
const here = dirname(fileURLToPath(import.meta.url));
const cache = join(here, "../.cache/chartory/text");
const curation = JSON.parse(readFileSync(join(here, "chartory.curation.json"), "utf8"));

// ------------------------------------------------------------------ tokens

const mix = (a, pct, b = "transparent") => `color-mix(in srgb, var(--${a}) ${pct}%, ${b})`;
const fg = (pct) => mix("foreground", pct);
/** Chartory's chart tokens (the ones its engine draws with), as Dahomey expressions. The same in both modes. */
export const CHARTORY_TOKENS = {
  // surfaces the charts sit on
  "surface-panel": "var(--card)", "surface-card": "var(--surface-2)", "surface-inset": "var(--background)", "surface-row": "var(--card)",
  "surface-field": "var(--surface-2)", "surface-list": "var(--card)", "surface-inverse": "var(--foreground)", "surface-skeleton": "var(--surface-3)",
  "composer-shell": "var(--card)", "composer-field": "var(--card)", "composer-edge": "var(--border)",
  "chip-fill": "var(--surface-2)", "chip-stroke": "var(--border)",
  // lines
  "stroke-ring": "var(--border)", "stroke-highlight": "transparent", "stroke-edge": "var(--border)", "stroke-card": "var(--border)",
  "stroke-divider": "var(--border)", "stroke-input": "var(--input)", "stroke-segment": "var(--input)", "stroke-field": "var(--input)",
  "stroke-composer": "var(--border)", "stroke-list-ring": "var(--border)", "stroke-list-edge": "var(--border)",
  // text
  "text-primary": "var(--foreground)", "text-display": "var(--foreground)", "text-bright": "var(--foreground)", "text-selected": "var(--foreground)",
  "text-strong": fg(94), "text-value": fg(88), "text-label": fg(84), "text-button": fg(88),
  "text-secondary": "var(--muted-foreground)", "text-subtle": "var(--muted-foreground)", "text-muted": "var(--muted-foreground)",
  "text-lead": "var(--muted-foreground)", "text-action": "var(--muted-foreground)", "text-field-label": "var(--muted-foreground)",
  "text-tertiary": fg(52), "text-caption": fg(52), "text-quiet": fg(52), "text-unselected": fg(52),
  "text-disabled": fg(34), "text-version": fg(34), "text-placeholder": fg(34), "text-on-disabled": fg(34), "text-ghost": fg(14),
  "text-inverse": "var(--background)", "text-on-data": "var(--primary-foreground)", "text-on-tint": mix("primary", 70, "var(--foreground)"),
  // data
  "data-primary": "var(--primary)", "data-primary-soft": mix("primary", 60, "var(--card)"),
  "data-track": "var(--surface-3)", "data-idle": "var(--surface-3)", "data-hatch": "var(--input)", "data-grid": "var(--border)",
  "data-cat-1": "var(--primary)", "data-cat-2": "var(--brand-2)", "data-cat-3": "var(--brand-3)", "data-cat-4": "var(--muted-foreground)",
  "data-cat-5": mix("primary", 50, "var(--brand-3)"), "data-cat-6": mix("brand-2", 55, "var(--primary)"), "data-cat-7": mix("brand-3", 60, "var(--foreground)"),
  "data-cat-8": mix("brand-2", 55, "var(--brand-3)"), "data-cat-9": fg(40), "data-cat-10": mix("brand-2", 55, "var(--card)"),
  "data-seq-1": mix("primary", 16, "var(--card)"), "data-seq-2": mix("primary", 32, "var(--card)"), "data-seq-3": mix("primary", 50, "var(--card)"),
  "data-seq-4": mix("primary", 68, "var(--card)"), "data-seq-5": mix("primary", 84, "var(--card)"), "data-seq-6": "var(--primary)",
  // an area is a flat tint (no fading gradient)
  "data-area-top": mix("primary", 22), "data-area-bottom": mix("primary", 22),
  // status
  "status-danger": "var(--destructive)", "status-success": "var(--brand-3)", "status-warning": "var(--primary)", "status-info": "var(--brand-2)",
  "status-danger-bg": mix("destructive", 14), "status-success-bg": mix("brand-3", 14), "status-warning-bg": mix("primary", 14), "status-info-bg": mix("brand-2", 14),
  // the chart colour picked by data-chart-color, and the composer shell's soft shadows (not drawn)
  "chart-primary": "var(--chartory-data-primary)", "chart-primary-soft": "var(--chartory-data-primary-soft)",
  "chart-area-top": "var(--chartory-data-area-top)", "chart-area-bottom": "var(--chartory-data-area-bottom)",
  "fx-shell-10-30": "none", "fx-shell-8-24": "none",
  "font-sans": "var(--font-geist-sans), ui-sans-serif, system-ui, sans-serif",
};
const CAT = { "cat-1": "primary", "cat-2": "brand-2", "cat-3": "brand-3", "cat-4": "muted-foreground" };

/** Chartory's motion classes and keyframes (the part of chartory.css that is not colour), read at the pinned commit. */
async function motionCss() {
  const css = await fetchText(`${RAW}/registry/chartory/chartory.css`, cache);
  const start = css.lastIndexOf(":root {", css.indexOf("--chartory-motion-entrance"));
  if (start < 0) throw new Error("chartory.css: motion block not found");
  return css.slice(start);
}

/** The item css (a shadcn `css` object): tokens on every mode root, chart colours, then the motion classes as CSS text rules. */
function tokenRules() {
  const rules = {
    ":root, .dark, [data-theme]": Object.fromEntries(Object.entries(CHARTORY_TOKENS).map(([k, v]) => [`--chartory-${k}`, v])),
  };
  for (const [cat, token] of Object.entries(CAT)) {
    rules[`[data-chart-color="${cat}"]`] = {
      "--chartory-data-primary": `var(--${token})`, "--chartory-data-primary-soft": mix(token, 60, "var(--card)"),
      "--chartory-data-area-top": mix(token, 22), "--chartory-data-area-bottom": mix(token, 22),
    };
  }
  return rules;
}

/** Plain CSS rules → a shadcn css object (selector → declarations; at-rules nest). Enough for chartory.css's motion part. */
function cssToObject(text) {
  const out = {};
  const clean = text.replace(/\/\*[\s\S]*?\*\//g, "");
  let i = 0;
  const parseBlock = (target) => {
    while (i < clean.length) {
      const open = clean.indexOf("{", i);
      const close = clean.indexOf("}", i);
      if (close >= 0 && (open < 0 || close < open)) { i = close + 1; return; }
      if (open < 0) return;
      const selector = clean.slice(i, open).trim();
      i = open + 1;
      if (selector.startsWith("@")) {
        const inner = (target[selector] ??= {});
        parseBlock(inner);
      } else {
        const end = clean.indexOf("}", i);
        const body = clean.slice(i, end);
        i = end + 1;
        const decl = (target[selector] ??= {});
        for (const d of body.split(";")) {
          const at = d.indexOf(":");
          if (at > 0) decl[d.slice(0, at).trim()] = d.slice(at + 1).trim();
        }
      }
    }
  };
  parseBlock(out);
  return out;
}

/** A shadcn css object as CSS text (the site's copy, styles/chartory.css). */
function cssText(rules, indent = "") {
  return Object.entries(rules)
    .map(([selector, body]) => `${indent}${selector} {\n${Object.entries(body).map(([k, v]) => (typeof v === "object" ? cssText({ [k]: v }, `${indent}  `) : `${indent}  ${k}: ${v};`)).join("\n")}\n${indent}}`)
    .join("\n");
}

// ------------------------------------------------------------------ the source

let itemCss = null;

export default {
  id: "chartory",
  prefix: "chartory",
  name: "Chartory",
  homepage: "https://usechartory.com",
  registryUrl: "https://usechartory.com/r/registry.json",
  namespace: "@chartory",
  updatedAt: "2026-12-07",
  licence: {
    spdx: "MIT",
    copyright: "Copyright (c) 2026 BEY AGENCY LTD",
    url: `${REPO}/blob/${SHA}/LICENSE.md`,
    thirdParty: [
      `- Source: https://usechartory.com, Chartory's free charts (repository ${REPO}, commit ${SHA}; registry @chartory).`,
      "- Licence: MIT, LICENSE.md of the repository (« MIT License  Copyright (c) 2026 BEY AGENCY LTD »). Only the free charts are in this repository (`meta.access: \"free\"`); Chartory's paid offer is not used.",
      "- Used in: `registry/dahomey/chartory/`, installed into `components/dahomey/chartory/`: each chart with its sample data, its plot and Chartory's SVG engine.",
      "- Changes: Dahomey paths; Chartory's theme (chartory.css) is not installed, the chart tokens are defined from Dahomey's (surfaces, text, --primary, --brand-2/3) in each item's css; areas are flat tints; the composer shell's soft shadows are not drawn; Chartory's motion classes are kept.",
      "",
      'MIT License. Copyright (c) 2026 BEY AGENCY LTD. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.',
    ].join("\n"),
  },
  theme: false,
  page: {
    route: "chartory",
    title: "Chartory",
    section: "graphiques",
    icon: "chartory",
    lead: "types de graphiques que les autres collections n'ont pas, dessinés en SVG par leur propre moteur, mis en page d'après les données et animés à l'entrée.",
  },
  preview: { size: "lg", interactive: true },
  categories: curation.categories,
  category: (item) => curation.category[item.name] ?? "autres",
  rel: (file) => (file.target ?? file.path).replace(/^lib\/chartory\//, "").replace(/^components\/chartory\//, ""),
  title: (item) => curation.fr?.[item.name]?.[0] ?? item.title,
  describe: (d) => d,
  exclude: { theme: "Chartory's own theme (palette and four modes): its chart tokens are defined from Dahomey's in each item's css", ...(curation.exclude ?? {}) },
  // The engine and the plots install with the charts; only the charts are listed.
  listed: (item) => item.type === "registry:component",

  async loadIndex() {
    const registry = JSON.parse(await fetchText(`${RAW}/registry.json`, cache));
    itemCss ??= { ...tokenRules(), ...cssToObject(await motionCss()) };
    const css = `/*\n * Chartory chart tokens and motion (each chartory-* item ships them in its css), from Chartory (https://usechartory.com).\n * Copyright (c) 2026 BEY AGENCY LTD. MIT licence. Generated by scripts/import-registry/sources/chartory.mjs. See THIRD_PARTY.md.\n */\n${cssText(tokenRules())}\n${await motionCss()}`;
    const cssFile = join(here, "../../../apps/www/styles/chartory.css");
    if (!existsSync(cssFile) || readFileSync(cssFile, "utf8") !== css) writeFileSync(cssFile, css);
    const items = [];
    for (const entry of registry.items) {
      if (entry.meta?.access !== "free") continue; // never anything but the free charts
      const files = entry.type === "registry:file" ? [] : await Promise.all(entry.files.map(async (f) => ({ ...f, content: await fetchText(`${RAW}/${f.path}`, cache) })));
      items.push({
        ...entry,
        description: curation.fr?.[entry.name]?.[1] ?? entry.description,
        registryDependencies: (entry.registryDependencies ?? []).filter((d) => d !== "@chartory/theme"),
        ...(entry.type === "registry:component" ? { css: itemCss } : {}),
        files,
      });
    }
    return { items };
  },

  // The preview is the chart at its medium size with its own sample data, as the README shows it.
  async demo(item) {
    if (item.type !== "registry:component") return null;
    const main = item.files.find((f) => f.type === "registry:component");
    const exportName = main.content.match(/export function ([A-Z]\w*)/)?.[1];
    return `import { ${exportName} } from "@/${main.target.replace(/\.tsx$/, "")}";\n\nexport default function Preview() {\n  return <${exportName} size="m" />;\n}\n`;
  },

  // Sample copy: no real companies, people or crypto tickers.
  transformFile(code, { rel }) {
    let out = code;
    if (curation.tickerFiles.includes(rel)) out = out.replace(new RegExp(`\\b(${Object.keys(curation.tickers).join("|")})\\b`, "g"), (m) => curation.tickers[m]);
    for (const [from, to] of curation.filePatches?.[rel] ?? []) {
      if (!out.includes(from)) throw new Error(`chartory: patch for ${rel} no longer applies: ${from}`);
      out = out.split(from).join(to);
    }
    return out;
  },

  reportNotes: [
    `Read at commit ${SHA} of ${REPO} (registry.json and the files it lists; every item is free).`,
    "Chartory's theme item (chartory.css) is not installed: the --chartory-* tokens the engine draws with are defined from Dahomey's in each chart's css (and styles/chartory.css on the site); the motion classes are kept.",
    "The engine (core, chart-view, chart-motion) and the plots are registry:lib items installed with the charts, not listed.",
  ],
};
