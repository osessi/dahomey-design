// assistant-ui (https://www.assistant-ui.com): the « Elements » of its open-source repository, the
// interface pieces of an AI product (reasoning, messages, tool calls, sources, structured answers,
// agents, composer, voice, thread layouts), each with the live demo the site shows for it.
//
// - Licence: MIT, LICENSE of the repository github.com/assistant-ui/assistant-ui, pinned below
//   (« MIT License  Copyright (c) 2026 AgentbaseAI Inc. »). Only the public repository is read; the
//   paid assistant-ui Cloud is a hosted service and nothing here talks to it (no key, no endpoint).
// - Read at the pinned commit: each element (packages/ui/src/components/react/assistant-ui/elements/)
//   with what it imports, and its demo (apps/docs/components/demo/elements/<slug>.tsx), the scene the
//   site's Elements page plays. The demos are scripted (apps/docs/components/demo/hooks/use-demo.ts:
//   timed phases and word-by-word streaming), so every preview runs offline and calls no API.
// - Elements that need the assistant-ui runtime (`@assistant-ui/react`, the « AUI connected » family),
//   a renderer package or a map library are left out: see assistantui.curation.json and the report.
// - Sample conversations are in neutral French, with no brand, real person or AI product name; the
//   elements' own labels are in French too. Check marks are Dahomey's rosette.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, posix } from "node:path";
import { fileURLToPath } from "node:url";
import { fetchText } from "../lib/fetch.mjs";
import { ROSETTE_KIT, rosettes } from "../lib/rosette.mjs";
import { mapTheme } from "../lib/theme.mjs";

const SHA = "9c1f18ef46dd31200307dfaac090fd49c676d176";
const REPO = "https://github.com/assistant-ui/assistant-ui";
const RAW = `https://raw.githubusercontent.com/assistant-ui/assistant-ui/${SHA}`;
const here = dirname(fileURLToPath(import.meta.url));
const cache = join(here, "../.cache/assistantui/text");
const curation = JSON.parse(readFileSync(join(here, "assistantui.curation.json"), "utf8"));

// Where the repository's files sit, and where they go (paths inside the source folder).
const UI = "packages/ui/src/components/react/assistant-ui/";
const DEMO = "apps/docs/components/demo/";
const HOOKS = "packages/ui/src/hooks/";
/** `@/` aliases of the repository → repository folders. */
const ALIASES = [
  ["@/components/assistant-ui/", UI],
  ["@/components/demo/", DEMO],
  ["@/hooks/", HOOKS],
];
/** Repository path → path in Dahomey's source folder. */
export function relOf(path) {
  if (path.startsWith(UI)) return path.slice(UI.length);
  if (path.startsWith(`${DEMO}elements/`)) return `previews/${path.slice(`${DEMO}elements/`.length)}`;
  if (path.startsWith(DEMO)) return `previews/${path.slice(DEMO.length)}`;
  if (path.startsWith(HOOKS)) return `hooks/${path.slice(HOOKS.length)}`;
  throw new Error(`assistantui: no place for ${path}`);
}

/** Repository path → the path its `@/` alias names (`components/assistant-ui/elements/x.tsx`). */
const aliasPath = (path) => {
  for (const [alias, dir] of ALIASES) if (path.startsWith(dir)) return alias.slice(2) + path.slice(dir.length);
  return path;
};

const importsOf = (code) => [...code.matchAll(/(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)(["'])([^"']+)\1/g)].map((m) => m[2]);

// ------------------------------------------------------------------ code transforms

/**
 * The elements' surfaces in Dahomey's style: no outlines by default, surfaces told apart by their tint.
 * `paper` and `floating` (bordered cards) become tinted surfaces; the accent of live text is --primary.
 */
export function dahomeySurfaces(code) {
  return code
    .replace('export const paper = "bg-background border border-border/60 dark:bg-popover";', 'export const paper = "bg-card text-card-foreground";')
    .replace('export const floating = "bg-background border border-border/60 dark:bg-popover";', 'export const floating = "bg-popover text-popover-foreground ring-1 ring-border";')
    .replace('export const live = "text-blue-500 dark:text-blue-400";', 'export const live = "text-primary";');
}

/** Radii stop at 12px: rounded-2xl/3xl (16/24px) become rounded-xl; pills and circles stay. */
export function capRadii(code) {
  return code
    .replace(/(?<![\w-])((?:[\w-]+:)*rounded(?:-[trblse]{1,2})?)-(?:2xl|3xl|4xl)(?![\w-])/g, "$1-xl")
    .replace(/(?<![\w-])((?:[\w-]+:)*rounded(?:-[trblse]{1,2})?)-\[(\d+(?:\.\d+)?)px\]/g, (whole, util, px) => (Number(px) > 12 && Number(px) < 100 ? `${util}-[12px]` : whole));
}

/** No drop shadows (Dahomey draws none on these surfaces). */
export function dropShadows(code) {
  const token = String.raw`(?:[\w-]+:)*shadow(?:-(?:xs|sm|md|lg|xl|2xl|inner|none|\[[^\]\s]+\]))?(?:\/\d+)?(?![\w-])`;
  // A class token inside a string: drop it with the space before it (or after it, first in the string).
  return code.replace(new RegExp(` ${token}`, "g"), "").replace(new RegExp(`(["'\`])${token} ?`, "g"), "$1");
}

/** Copy such as « #842 » is not a colour. */
const holdNumbers = (code) => code.replace(/#(\d{3,8})(?![0-9a-zA-Z_-])/g, (whole, digits) => (/^0+$/.test(digits) ? whole : `HASHNUM${digits}HASHNUM`));
const releaseNumbers = (code) => code.replace(/HASHNUM(\d+)HASHNUM/g, "#$1");

/** The house style and the French copy on one file (patches are keyed by the file's path in the folder). */
export function themeFile(code, rel) {
  let out = code;
  if (rel === "elements/surfaces.tsx") out = dahomeySurfaces(out);
  out = holdNumbers(dropShadows(capRadii(out)));
  out = mapTheme(out, { scheme: "light", file: rel });
  out = releaseNumbers(out).replace(/<main(?=[\s>])/g, "<section").replace(/<\/main>/g, "</section>");
  // The French copy and neutral samples: [before, after] on the themed file (curation `patches`, by path).
  for (const [from, to] of curation.patches?.[rel] ?? []) {
    if (!out.includes(from)) throw new Error(`assistantui patch for ${rel} no longer applies: ${from.slice(0, 70)}`);
    out = out.split(from).join(to);
  }
  return out;
}

// ------------------------------------------------------------------ the source

const read = (path) => fetchText(`${RAW}/${path}`, cache);
/** The repository file a specifier points at, or null for a package (or `@/lib/utils`, Dahomey's own). */
async function resolve(spec, from, exists) {
  if (spec === "@/lib/utils") return null;
  let base = null;
  for (const [alias, dir] of ALIASES) if (spec.startsWith(alias)) base = dir + spec.slice(alias.length);
  if (spec.startsWith(".")) base = posix.normalize(posix.join(posix.dirname(from), spec));
  if (!base) {
    if (spec.startsWith("@/")) throw new Error(`assistantui: ${from} imports ${spec}, which has no place`);
    return null;
  }
  for (const p of [`${base}.tsx`, `${base}.ts`, `${base}/index.tsx`, `${base}/index.ts`]) if (await exists(p)) return p;
  throw new Error(`assistantui: ${from} imports ${spec}, not found at ${SHA}`);
}

/** The npm package a specifier belongs to. */
const packageOf = (spec) => (spec.startsWith("@") ? spec.split("/").slice(0, 2).join("/") : spec.split("/")[0]);

export default {
  id: "assistantui",
  prefix: "assistantui",
  name: "assistant-ui",
  homepage: "https://www.assistant-ui.com",
  registryUrl: `${REPO}/tree/${SHA}/packages/ui/src/components/react/assistant-ui/elements`,
  updatedAt: "2026-12-07",
  licence: {
    spdx: "MIT",
    copyright: "Copyright (c) 2026 AgentbaseAI Inc.",
    url: `${REPO}/blob/${SHA}/LICENSE`,
    thirdParty: [
      `- Source: https://www.assistant-ui.com, its « Elements » (repository ${REPO}, commit ${SHA}: \`packages/ui/src/components/react/assistant-ui/\` and the demos of \`apps/docs/components/demo/\`).`,
      "- Licence: MIT, LICENSE file of the repository (« MIT License  Copyright (c) 2026 AgentbaseAI Inc. »). Only the public repository is used; the paid assistant-ui Cloud is a hosted service and nothing here calls it.",
      "- The `shimmer` utility of `styles/assistantui.css` is the stylesheet of the package tw-shimmer, from the same repository and licence (`packages/tw-shimmer/src/index.css`).",
      "- Used in: `registry/dahomey/assistantui/`, installed into `components/dahomey/assistantui/`; each item with the demo scene the site plays for it (`previews/…`), which is also the site's preview.",
      "- Changes: Dahomey paths and tokens; bordered cards become tinted surfaces, live accents follow --primary, radii up to 12px, no shadows; check marks are Dahomey's rosette; sample conversations and the elements' labels translated into French, with neutral names and no brand or AI product name.",
      "",
      'MIT License. Copyright (c) 2026 AgentbaseAI Inc. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.',
    ].join("\n"),
  },
  theme: false,
  page: {
    route: "assistant-ui",
    title: "assistant-ui",
    section: "composants",
    icon: "assistantui",
    lead: "les pièces d'une interface d'assistant : raisonnement, messages, appels d'outils, sources, réponses structurées, agents, zone de saisie et fil de discussion, chacune avec sa démonstration scénarisée qui tourne hors ligne.",
  },
  preview: {
    size: "md",
    interactive: true,
    categorySize: curation.categorySize,
    categoryWidth: curation.categoryWidth,
    categoryFrame: curation.categoryFrame,
  },
  categories: curation.categories,
  category: (item) => item.category,
  rel: (file) => relOf(file.path),
  title: (item) => curation.items[item.name]?.fr?.[0] ?? item.title,
  describe: (d) => d,

  async loadIndex() {
    const pool = new Map();
    const exists = async (p) => {
      if (pool.has(p)) return true;
      try {
        pool.set(p, await read(p));
        return true;
      } catch {
        return false;
      }
    };
    // The `shimmer` utility the elements' live labels use: tw-shimmer's stylesheet, for the site.
    const shimmer = await read("packages/tw-shimmer/src/index.css");
    const css = `/*\n * The \`shimmer\` utility of assistant-ui's elements: the stylesheet of tw-shimmer (packages/tw-shimmer/src/index.css),\n * from assistant-ui (https://www.assistant-ui.com), repository ${REPO}, commit ${SHA}.\n * Copyright (c) 2026 AgentbaseAI Inc. MIT licence. Generated by scripts/import-registry/sources/assistantui.mjs. See THIRD_PARTY.md.\n */\n${shimmer}`;
    const cssFile = join(here, "../../../apps/www/styles/assistantui.css");
    if (!existsSync(cssFile) || readFileSync(cssFile, "utf8") !== css) writeFileSync(cssFile, css);
    const registry = await read("apps/registry/src/registry.ts");
    const englishOf = (slug) => {
      const m = registry.match(new RegExp(`slug: "${slug}",\\s*title: "([^"]+)",\\s*description:\\s*"([^"]+)"`));
      return m ? { title: m[1], description: m[2] } : { title: slug, description: "" };
    };
    const items = [];
    // Everything the site lists that is left out, with its reason (the report shows them).
    for (const [name, reason] of Object.entries({ ...curation.duplicates, ...curation.exclude })) items.push({ name, title: name, files: [], skipReason: reason });
    for (const [slug, info] of Object.entries(curation.items)) {
      const demoPath = `${DEMO}elements/${info.demo ?? slug}.tsx`;
      if (!(await exists(demoPath))) throw new Error(`assistantui: no demo for ${slug}`);
      const files = [];
      const packages = new Set();
      const queue = [demoPath];
      const seen = new Set();
      while (queue.length) {
        const path = queue.shift();
        if (seen.has(path)) continue;
        seen.add(path);
        const content = pool.get(path);
        files.push({ path, type: "registry:component", content });
        for (const spec of importsOf(content)) {
          const hit = await resolve(spec, path, exists);
          if (hit) queue.push(hit);
          else if (spec !== "@/lib/utils" && spec !== "react") packages.add(packageOf(spec));
        }
      }
      const shimmers = files.some((f) => /(?<![\w-])shimmer(?![\w-])/.test(f.content));
      // The demo stage (replay and pause) frames the scripted demos, as on the site.
      const staged = files.some((f) => f.path === `${DEMO}hooks/use-demo.ts`);
      const english = englishOf(info.element ?? slug);
      items.push({
        name: slug,
        title: english.title,
        description: info.fr?.[1] ?? english.description,
        category: info.category,
        // The elements' shimmer installs as upstream ships it: the tw-shimmer package, imported by the stylesheet.
        dependencies: [...packages, ...(shimmers ? ["tw-shimmer"] : [])].filter((p) => p !== "react-dom").sort(),
        ...(shimmers ? { css: { '@import "tw-shimmer"': {} } } : {}),
        demoExport: [...pool.get(demoPath).matchAll(/export\s+function\s+(\w+Demo)\b/g)].map((m) => m[1])[0],
        staged,
        // `target` is the path the repository's `@/` aliases name, so they resolve to the file.
        files: files.map((f) => ({ ...f, target: aliasPath(f.path) })),
      });
    }
    return { items };
  },

  skip: (entry) => entry.skipReason ?? null,

  // A check mark is Dahomey's rosette: lucide's check icons become the kit's Rosette (same props).
  transformSource: (code) => rosettes(code).code,
  extraFiles: [{ rel: "kit/rosette.tsx", title: "Rosette (Dahomey)", content: ROSETTE_KIT, addTo: (item) => item.files.some((f) => rosettes(f.content ?? "").used) }],
  transformFile: (code, { rel }) => themeFile(code, rel),

  // The site's preview is the scene the item installs with, on its stage when the demo is scripted.
  async demo(item) {
    if (!item.demoExport) return null;
    const scene = `@/components/demo/elements/${curation.items[item.name]?.demo ?? item.name}`;
    // The box the site's stage gives the scene (its replay button sits in the corner), by card size.
    const [width, height] = curation.items[item.name]?.box ?? curation.box[curation.categorySize?.[item.category] ?? "md"];
    const stage = item.staged ? 'import { DemoStage } from "@/components/demo/elements/demo-stage";\n' : "";
    const body = item.staged ? `<DemoStage>\n        <${item.demoExport} />\n      </DemoStage>` : `<${item.demoExport} />`;
    return `import { ${item.demoExport} } from "${scene}";\n${stage}\nexport default function Preview() {\n  return (\n    <div className="flex items-center justify-center" style={{ width: ${width}, height: ${height} }}>\n      ${body}\n    </div>\n  );\n}\n`;
  },

  reportNotes: [
    `Read at commit ${SHA} of ${REPO}: each element of packages/ui/src/components/react/assistant-ui/elements/ with the files it imports, and its demo (apps/docs/components/demo/elements/<slug>.tsx), the scene the site's Elements page plays.`,
    "The demos are scripted (timed phases and word-by-word streaming from apps/docs/components/demo/hooks/use-demo.ts): every preview runs offline and calls no API, no runtime and no cloud service.",
    "@assistant-ui/react is not added: every element taken here is runtime-free; the runtime-bound « AUI connected » elements are left out (see the report).",
  ],
};
