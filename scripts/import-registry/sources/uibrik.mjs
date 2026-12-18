// uibrik (https://uibrik.com): an MIT library of animated React components (Tailwind v4 and Motion)
// with a free registry of 158 items and a paid « Pro » tier.
//
// - Licence: MIT, LICENSE of the repository github.com/Malay146/uibrik (« MIT License  Copyright (c)
//   2026 uibrik »), pinned below. The repository holds the free registry only: the Pro items are
//   neither in it nor in the public registry, and none of them is read (their pages are not opened).
// - Every item is read at the pinned commit (registry.json lists the files, read from the repository).
// - The preview of each item is the « Usage » snippet of its free page on uibrik.com/components/<slug>
//   (the example props of the page's live demo), turned into a component.
// - Tabler icons become lucide-react ones (sources/uibrik.icons.json); squircle corners become the
//   rounded corners uibrik itself falls back to, so @squircle/* is not added.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { fetchText } from "../lib/fetch.mjs";
import { mapTheme } from "../lib/theme.mjs";
import { ROSETTE_KIT, rosettes } from "../lib/rosette.mjs";
import { flattenGradients, flattenSvgGradients, mapShapes } from "./beui.mjs";

export const SHA = "1d7f763117c1fdd194466dd8afa3adbb7dfc7f7a";
const REPO = "https://github.com/Malay146/uibrik";
const RAW = `https://raw.githubusercontent.com/Malay146/uibrik/${SHA}`;
const SITE = "https://uibrik.com/components";
const here = dirname(fileURLToPath(import.meta.url));
const cache = join(here, "../.cache/uibrik/text");
const get = (path) => fetchText(`${RAW}/${path}`, cache);
const curation = JSON.parse(readFileSync(join(here, "uibrik.curation.json"), "utf8"));
const ICONS = JSON.parse(readFileSync(join(here, "uibrik.icons.json"), "utf8"));

// ------------------------------------------------------------------ icons

const SOLID = new Set(["Star", "Bookmark", "Play", "Pause", "Square", "Cloud", "Phone", "Tag", "Sun"]);
const TABLER = /import\s*(type\s*)?\{([^}]*)\}\s*from\s*["']@tabler\/icons-react["'];?/g;

/** Tabler imports → lucide-react, keeping each local name so the markup does not change. */
export function swapIcons(code) {
  const filled = new Set();
  let out = code.replace(TABLER, (whole, type, list) => {
    const specs = [];
    for (const part of list.split(",")) {
      const [name, alias] = part.trim().replace(/^type\s+/, "").split(/\s+as\s+/);
      if (!name) continue;
      const local = alias ?? name;
      if (name === "TablerIcon" || name === "Icon") {
        specs.push(`type LucideIcon as ${local}`);
        continue;
      }
      if (name === "IconProps" || name === "TablerIconsProps") {
        specs.push(`type LucideProps as ${local}`);
        continue;
      }
      const target = ICONS[name];
      if (!target || target === "BRAND") return whole; // left for the type check, or refused by the curation
      specs.push(target === local ? target : `${target} as ${local}`);
      // Filled shapes stay solid; a filled icon with inner strokes (a circle with an arrow) would read as a blob.
      if (/Filled$/.test(name) && SOLID.has(target)) filled.add(local);
    }
    return specs.length ? `import { ${specs.join(", ")} } from "lucide-react";` : "";
  });
  // Tabler's filled icons are solid shapes: the lucide outline, filled.
  for (const local of filled) out = out.replace(new RegExp(`<${local}\\b(?![^>]*\\bfill=)`, "g"), `<${local} fill="currentColor"`);
  // Tabler's `stroke` is lucide's `strokeWidth` (lucide's `stroke` is a colour).
  // A numeric stroke is always a width (a colour is never a number): JSX props and icon prop objects.
  out = out.replace(/(<Icon[A-Z]\w*\b[^>]*?)\bstroke=\{/g, "$1strokeWidth={").replace(/(<[A-Za-z][\w.]*\b[^>]*?)\bstroke=\{(\d+(?:\.\d+)?)\}/g, "$1strokeWidth={$2}");
  out = out.replace(/(\{\s*size:\s*[\d.]+,\s*)stroke:(\s*[\d.]+\s*\})/g, "$1strokeWidth:$2");
  return out;
}

// ------------------------------------------------------------------ house style

/** Squircle corners (a paint worklet) → the rounded corners uibrik falls back to without it. */
function squircles(code) {
  return code
    .replace(/(?<![\w-])squircle-mask(?![\w-])\s?/g, "")
    .replace(/(?<![\w-])squircle-smooth-[\w]+(?![\w-])\s?/g, "")
    .replace(/(?<![\w-])squircle-(sm|md|lg|xl|2xl|3xl)(?![\w-])/g, "rounded-$1")
    .replace(/group-focus-visible:\[mask-image:none\]\s?/g, "");
}

/**
 * `dark:` values written as literals (`dark:[--panel:#0c0c0c]`, `dark:bg-[#161616]`) go: Dahomey's tokens
 * already change with the mode, and a dark literal read as a light-scheme colour would become the ink.
 */
const dropDarkLiterals = (code) => code.replace(/(?<![\w-])dark:(?:[\w-]+:)*(?:\[--[\w-]+:[^\]\s]+\]|(?:bg|text|border|fill|stroke|ring|shadow|from|via|to|outline|decoration)-\[[^\]\s]+\])(?![\w-])[ ]?/g, "");

// Portrait photos (Unsplash, hosted on uibrik.com) → Dahomey's bot portraits.
const BOTS = ["orb", "capsule", "cube", "blob", "android", "drone", "kinetic", "monitor"];
const hash = (s) => [...s].reduce((h, c) => (Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0), 2166136261);
export const portraits = (code) =>
  code
    .replace(/`(?:https:\/\/uibrik\.com)?\/registry\/[\w-]+\/\$\{(\w+)\}\.webp`/g, (_, v) => `\`/demo-media/avatars/bot-\${${JSON.stringify(BOTS)}[[...${v}].length % ${BOTS.length}]}.webp\``)
    .replace(/(["'])(?:https:\/\/uibrik\.com)?\/registry\/[\w-]+\/([\w-]+)\.webp\1/g, (_, q, name) => `${q}/demo-media/avatars/bot-${BOTS[hash(name) % BOTS.length]}.webp${q}`);

/** Copy such as « #842 » is not a colour. */
const hold = (code) => code.replace(/#(\d{3,8})(?![0-9a-zA-Z_-])/g, (w, d) => (/^0+$/.test(d) ? w : `HASHNUM${d}HASHNUM`));
const release = (code) => code.replace(/HASHNUM(\d+)HASHNUM/g, "#$1");

/** Sample people, brands and the source's own name in copy become neutral French ones. */
const neutral = (code) => Object.entries(curation.people ?? {}).reduce((out, [from, to]) => out.split(from).join(to), code);

function themeFile(code, rel) {
  let out = mapShapes(squircles(dropDarkLiterals(portraits(code))));
  out = flattenSvgGradients(flattenGradients(out));
  out = release(mapTheme(hold(out), { scheme: "light", file: rel }));
  out = out.replace(/\binterface (\w+)(<[^>{]*>)?\s+extends\s+([^{]+?)\s*\{\s*\}/g, (_, name, params, base) => `type ${name}${params ?? ""} = ${base.split(/,(?![^<]*>)/).map((b) => b.trim()).join(" & ")};`);
  out = out.replace(/<main(?=[\s>])/g, "<section").replace(/<\/main>/g, "</section>");
  for (const [from, to] of curation.filePatches?.[rel] ?? []) {
    if (!out.includes(from)) throw new Error(`uibrik ${rel}: patch no longer applies (${from.slice(0, 60)}…)`);
    out = out.split(from).join(to);
  }
  return out;
}

// ------------------------------------------------------------------ the page's « Usage » snippet

const decode = (s) =>
  s
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");

/** The code of the « Usage » block of a free component page (the last code block of the page). */
async function usageOf(slug) {
  const html = await fetchText(`${SITE}/${slug}`, join(here, "../.cache/uibrik/pages"));
  const blocks = [...html.matchAll(/<pre[^>]*>([\s\S]*?)<\/pre>/g)].map((m) =>
    [...m[1].matchAll(/<span class="pr-5">([\s\S]*?)<\/span><\/span>/g)].map((l) => decode(l[1].replace(/<[^>]+>/g, "")).replace(/​/g, "")).join("\n"),
  );
  return blocks.filter((b) => b.trim()).at(-1) ?? null;
}

/** A usage snippet (imports, constants, then JSX) as a preview component. */
function snippetToDemo(snippet, slug) {
  const lines = snippet.split("\n");
  // The JSX is the last paragraph that opens with a tag (a constant above may hold JSX too).
  const start = lines.findLastIndex((l, i) => /^</.test(l) && (i === 0 || !lines[i - 1].trim()));
  if (start < 0) return null;
  const head = lines.slice(0, start).join("\n").trim();
  const jsx = lines
    .slice(start)
    .filter((l) => !/^\s*\/\/[^\n]*$/.test(l) && l.trim() !== "…")
    .join("\n");
  const icons = [...new Set([...snippet.matchAll(/\bIcon[A-Z]\w+/g)].map((m) => m[0]))].filter((n) => !new RegExp(`import[^;]*\\b${n}\\b`).test(head));
  const iconImport = icons.length ? `import { ${icons.join(", ")} } from "@tabler/icons-react";\n` : "";
  // A box the item fills (a chart that takes its parent's height, a bar that needs a page's width).
  const box = curation.previewBox?.[slug];
  const body = box ? `<div style={${JSON.stringify({ maxWidth: "100%", ...box })}}>\n${jsx}\n</div>` : `<>\n${jsx}\n</>`;
  return `${iconImport}${head}\n\nexport default function Preview() {\n  return (\n${body.replace(/^/gm, "    ")}\n  );\n}\n`;
}

// ------------------------------------------------------------------ the source

const LISTED = curation.listed;

export default {
  id: "uibrik",
  prefix: "uibrik",
  name: "uibrik",
  homepage: "https://uibrik.com",
  registryUrl: `${RAW}/registry.json`,
  sourceUrls: ["https://uibrik.com/r/"],
  updatedAt: "2026-12-07",
  licence: {
    spdx: "MIT",
    copyright: "Copyright (c) 2026 uibrik",
    url: `${REPO}/blob/${SHA}/LICENSE`,
    thirdParty: [
      `- Source: https://uibrik.com, uibrik (free components and backgrounds of /components; registry https://uibrik.com/r/<name>.json; repository ${REPO}, commit ${SHA}).`,
      "- Licence: MIT, LICENSE file of the repository (« MIT License  Copyright (c) 2026 uibrik »). Only the free registry is used: uibrik Pro is a separate paid tier, nothing of it is read or used.",
      "- Used in: `registry/dahomey/uibrik/`, installed into `components/dahomey/uibrik/`: each listed item with uibrik's shared helpers it needs (`_overlay/`, `_charts/`, `_app/`, `_onboarding/`, `_shader-background/`). The site's previews are the « Usage » examples of each item's page.",
      "- Changes: Dahomey paths and colour tokens, radii 6/8/12, no drop shadows or blurred backdrops, gradients flattened, Tabler icons swapped for lucide-react, squircle corners drawn as rounded corners (no @squircle packages), sample names and brands made neutral, portraits replaced by Dahomey bot portraits.",
      "",
      'MIT License. Copyright (c) 2026 uibrik. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.',
    ].join("\n"),
  },
  theme: false,
  page: {
    route: "uibrik",
    title: "uibrik",
    section: "composants",
    icon: "uibrik",
    lead: "composants animés au ressort (Motion) : boutons qui racontent leur action, champs qui réagissent, menus qui se déplient, textes qui s'assemblent, blocs d'application. Les éléments gratuits seulement.",
  },
  preview: {
    size: "md",
    interactive: true,
    categoryWidth: curation.categoryWidth,
    categorySize: curation.categorySize,
    categoryFrame: curation.categoryFrame,
  },
  categories: curation.categories,
  category: (item) => LISTED[item.name] ?? "boutons",
  title: (item) => curation.fr?.[item.name]?.[0] ?? item.title ?? item.name,
  rel: (file) => file.path.replace(/^components\//, ""),
  describe: (d) => d,
  externals: { "@/lib/utils": "@/lib/utils" },

  async loadIndex() {
    const registry = JSON.parse(await get("registry.json"));
    const items = [];
    for (const entry of registry.items) {
      const files = [];
      for (const f of entry.files ?? []) files.push({ path: f.path, type: f.type === "registry:lib" ? "registry:lib" : "registry:ui", target: f.target, content: await get(f.path) });
      items.push({
        name: entry.name,
        title: entry.title ?? entry.name,
        description: curation.fr?.[entry.name]?.[1] ?? entry.description ?? "",
        type: entry.type === "registry:block" ? "registry:block" : entry.type === "registry:lib" ? "registry:lib" : "registry:ui",
        // squircle (paint worklet) is drawn as plain rounded corners; utils is the project's cn().
        // Tabler icons are swapped for lucide-react; squircle corners are drawn as rounded corners.
        dependencies: [...new Set((entry.dependencies ?? []).filter((d) => !/^@squircle\//.test(d)).map((d) => d.replace(/^motion@.*$/, "motion").replace(/^@tabler\/icons-react@.*$/, "lucide-react")))],
        registryDependencies: (entry.registryDependencies ?? []).filter((d) => d !== "utils" && !/squircle\.json$/.test(d)),
        files,
      });
    }
    return { items };
  },

  skip(entry) {
    if (LISTED[entry.name] || curation.parts?.includes(entry.name)) return null;
    const why = curation.exclude?.[entry.name];
    if (why) return `${curation.excludeReasons[why[0]] ?? why[0]}${why[1] ? `: ${why[1]}` : ""}`;
    return "not listed";
  },
  listed: (item) => Boolean(LISTED[item.name]),

  transformSource: (code) => rosettes(swapIcons(neutral(code))).code,
  extraFiles: [{ rel: "kit/rosette.tsx", title: "Rosette (Dahomey)", content: ROSETTE_KIT, addTo: (item) => item.files.some((f) => rosettes(swapIcons(f.content ?? "")).used) }],
  transformFile: (code, { item, rel }) => (item ? themeFile(code, rel) : code),

  // The site's preview: the « Usage » example of the item's page.
  async demo(item) {
    const own = curation.demoProps?.[item.name];
    const snippet = own ?? (await usageOf(item.name));
    if (!snippet) return null;
    let code = snippetToDemo(neutral(snippet), item.name);
    if (code) code = swapIcons(code);
    if (!code) return null;
    for (const [from, to] of curation.demoPatches?.[item.name] ?? []) {
      if (!code.includes(from)) throw new Error(`uibrik demo ${item.name}: patch no longer applies (${from.slice(0, 60)}…)`);
      code = code.split(from).join(to);
    }
    return code;
  },
  transformDemo: (code) => release(mapTheme(hold(mapShapes(squircles(dropDarkLiterals(portraits(code))))), { scheme: "light", file: "demo.tsx" })),

  reportNotes: [
    `Read at commit ${SHA} of ${REPO} (registry.json and the files it lists): the free registry only. Pro items are not in the repository and were never opened.`,
    "Previews: the « Usage » snippet of each item's free page on uibrik.com/components (the example props of its live demo).",
    "Tabler icons → lucide-react (sources/uibrik.icons.json); squircle corners → rounded corners (uibrik's own fallback), @squircle/* not added.",
  ],
};
