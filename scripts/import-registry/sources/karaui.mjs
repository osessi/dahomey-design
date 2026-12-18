// karaUI (https://karaui.kamisama-v0.my.id): a fork of beUI (already imported, sources/beui.mjs) that
// adds app blocks, agent pieces and a few inputs. 213 items in its shadcn registry
// (https://karaui.kamisama-v0.my.id/r/registry.json: 145 components, 68 blocks).
//
// - Licence: MIT, LICENSE of the repository github.com/kamisama-v0/Karaui, pinned below
//   (« Copyright (c) 2026 Saurabh Chauhan (beUI, original work) », « Copyright (c) 2026 kara (karaUI) »).
// - Only what karaUI adds to beUI is taken. Every item beUI also ships (same name, near-identical
//   code) is left to the beUI page; every addition that is a twin of an item Dahomey already lists
//   (its own primitives or another imported library) is left out too. The candidates are listed in
//   karaui.curation.json (`include`), with a reason for each addition left out (`duplicates`).
// - Each item installs with its preview: the scene karaui.kamisama-v0.my.id shows for it
//   (components/previews/<category>/<name>.preview.tsx in the repository, at the pinned commit).
// - The same house-style transforms as beUI (tokens, radii, no shadows, glows, glass or gradients).
import { readFileSync } from "node:fs";
import { dirname, join, posix } from "node:path";
import { fileURLToPath } from "node:url";
import { swapPictures } from "../lib/demo-media.mjs";
import { fetchText } from "../lib/fetch.mjs";
import { mapFonts, mapTheme, tidyClassStrings } from "../lib/theme.mjs";
import { flattenGradients, flattenSvgGradients, keepNeutrals, mapShapes, mapTokens } from "./beui.mjs";

const SHA = "226dd47fd9bda448c344da708137f83c423d5a6b";
const REPO = "https://github.com/kamisama-v0/Karaui";
const RAW = `https://raw.githubusercontent.com/kamisama-v0/Karaui/${SHA}`;
const HOME = "https://karaui.kamisama-v0.my.id";
const SITE = `${HOME}/r`;
const here = dirname(fileURLToPath(import.meta.url));
const cache = join(here, "../.cache/karaui/text");
const curation = JSON.parse(readFileSync(join(here, "karaui.curation.json"), "utf8"));
const included = new Set(Object.keys(curation.include));

// ------------------------------------------------------------------ code transforms

/** karaUI's extra tokens: chart-1..5 and violet follow Dahomey's brand colours. */
export function mapKaraTokens(code) {
  const CHART = { 1: "primary", 2: "brand-2", 3: "brand-3", 4: "muted-foreground", 5: "foreground" };
  return code
    .replace(/(?<![\w-])((?:[\w-]+:)*(?:bg|text|fill|stroke|border|ring|outline|from|to|via|decoration|accent|caret))-chart-([1-5])(?![\w-])/g, (_, u, n) => `${u}-${CHART[n]}`)
    .replace(/var\(--(?:color-)?chart-([1-5])\)/g, (_, n) => `var(--${CHART[n]})`)
    .replace(/(?<![\w-])((?:[\w-]+:)*(?:bg|text|fill|stroke|border|ring|outline|from|to|via|decoration|accent|caret))-violet(?![\w-])/g, "$1-brand-2")
    .replace(/var\(--(?:color-)?violet\)/g, "var(--brand-2)");
}

/** karaUI's file banner (`// karaui.kamisama-v0.my.id/components/blocks/x`) goes; source patches apply by repository path. */
const normalise = (code, path) => {
  let out = code.replace(/^((?:"use client";\n)?)\/\/ karaui\.kamisama-v0\.my\.id\/[^\n]*\n/, "$1");
  for (const [from, to] of curation.sourcePatches?.[path] ?? []) {
    if (!out.includes(from)) throw new Error(`${path}: source patch no longer applies (${from.slice(0, 60)}…)`);
    out = out.split(from).join(to);
  }
  return out;
};

/** Tokens, shapes and gradients, then Dahomey's theme mapping (beUI's pipeline). Copy such as « #842 » is not a colour. */
function themeFile(code, item, rel) {
  let out = mapShapes(mapTokens(mapKaraTokens(code)));
  if (!curation.keepGradients?.includes(item.name)) out = flattenSvgGradients(flattenGradients(out));
  const keep = curation.keepColours?.includes(item.name) || curation.keepColoursFiles?.includes(rel);
  out = out.replace(/#(\d{3,8})(?![0-9a-zA-Z_-])/g, (whole, digits) => (/^0+$/.test(digits) ? whole : `HASHNUM${digits}HASHNUM`));
  out = keep ? tidyClassStrings(mapFonts(out)) : keepNeutrals(out, (code) => mapTheme(code, { scheme: "light", file: rel }));
  out = out.replace(/HASHNUM(\d+)HASHNUM/g, "#$1");
  if (!keep) out = out.replace(/(?<![\w-])((?:[\w-]+:)*)text-(primary|brand-2|brand-3|destructive)(?![\w-])(?:\/(\d+))?/g, (_, v, t, a) => `${v}text-[color-mix(in_srgb,var(--${t})_70%,var(--foreground))]${a ? `/${a}` : ""}`);
  out = swapPictures(out);
  out = out.replace(/\binterface (\w+)(<[^>{]*>)?\s+extends\s+([^{]+?)\s*\{\s*\}/g, (_, name, params, base) => `type ${name}${params ?? ""} = ${base.split(/,(?![^<]*>)/).map((b) => b.trim()).join(" & ")};`);
  out = out.replace(/<main(?=[\s>])/g, "<section").replace(/<\/main>/g, "</section>");
  for (const [from, to] of curation.patches?.[item.name] ?? []) out = out.split(from).join(to);
  for (const [from, to] of curation.filePatches?.[rel] ?? []) out = out.split(from).join(to);
  return out;
}

// ------------------------------------------------------------------ files and previews

function importsOf(code) {
  const live = code.replace(/(["'`])(?:(?!\1)[^\\\n]|\\.)*\1/g, (s) => (/^["']/.test(s) && s.length < 200 && !/\s/.test(s.slice(1, -1)) ? s : '""'));
  return [...live.matchAll(/(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)(["'])([^"']+)\1/g)].map((m) => m[2]);
}

function target(spec, from) {
  if (spec.startsWith("@/")) return spec.slice(2);
  if (spec.startsWith(".")) return posix.normalize(posix.join(posix.dirname(from), spec));
  return null;
}

/** The first exported component of a preview file (at the start of a line: not one inside a code sample string). */
const previewExport = (code) => code.match(/^export\s+function\s+([A-Z]\w*)/m)?.[1] ?? code.match(/^export\s+const\s+([A-Z]\w*)/m)?.[1];

// ------------------------------------------------------------------ the source

export default {
  id: "karaui",
  prefix: "karaui",
  name: "karaUI",
  homepage: HOME,
  registryUrl: `${SITE}/registry.json`,
  sourceUrls: [`${SITE}/`],
  updatedAt: "2026-12-04",
  licence: {
    spdx: "MIT",
    copyright: "Copyright (c) 2026 Saurabh Chauhan (beUI, original work), Copyright (c) 2026 kara (karaUI)",
    url: `${REPO}/blob/${SHA}/LICENSE`,
    thirdParty: [
      `- Source: ${HOME}, the karaUI library (registry ${SITE}/registry.json; repository ${REPO}, commit ${SHA}). karaUI began as a fork of beUI (https://beui.dev, by Saurabh Chauhan), whose public library is imported separately (section beUI above).`,
      "- Licence: MIT, LICENSE file of the repository, which credits both the original beUI work and karaUI.",
      "- Used in: `registry/dahomey/karaui/`, installed into `components/dahomey/karaui/`; only what karaUI adds to beUI (app blocks, agent pieces, inputs), each item with the preview scene the karaUI site shows for it (`previews/…`), which is also the site's preview.",
      "- Changes: Dahomey paths and colour tokens, radii 6/8/12, no shadows, glows or blurred backdrops, gradient fills made flat, neutral sample names and content.",
      "",
      "```",
      "MIT License",
      "",
      "Copyright (c) 2026 Saurabh Chauhan (beUI, original work)",
      "Copyright (c) 2026 kara (karaUI)",
      "",
      'Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:',
      "",
      "The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.",
      "",
      'THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.',
      "```",
    ].join("\n"),
  },
  theme: false,
  page: {
    route: "karaui",
    title: "karaUI",
    section: "composants",
    icon: "karaui",
    lead: "les blocs d'application, les pièces d'agents IA et les champs que karaUI ajoute à beUI. Chaque élément arrive avec la scène d'exemple de karaUI et s'installe avec elle.",
  },
  preview: {
    size: "md",
    interactive: true,
    categorySize: curation.categorySize,
    categoryWidth: curation.categoryWidth,
    categoryFrame: curation.categoryFrame,
  },
  categories: curation.categories,
  category: (item) => curation.include[item.name],
  rel: (file) => file.path.replace(/^components\//, ""),
  title: (item) => curation.fr?.[item.name]?.[0] ?? item.title ?? item.name,
  describe: (d) => d,

  // Not a candidate: a beUI item karaUI kept, or an addition Dahomey already has.
  skip(entry) {
    if (included.has(entry.name)) return null;
    if (curation.duplicates?.[entry.name]) return curation.duplicates[entry.name];
    if (curation.beuiNames?.includes(entry.name)) return "beUI item karaUI kept (near-identical code): listed on the beUI page";
    return "not a karaUI addition";
  },

  async loadIndex({ fetcher }) {
    const registry = await fetcher.getJson(`${SITE}/registry.json`);
    const tree = await fetcher.getJson(`https://api.github.com/repos/kamisama-v0/Karaui/git/trees/${SHA}?recursive=1`);
    const inRepo = new Set(tree.tree.filter((t) => t.type === "blob").map((t) => t.path));
    const pool = new Map();
    const read = async (path) => {
      if (pool.has(path)) return pool.get(path);
      if (!inRepo.has(path)) return null;
      const file = { path, type: path.startsWith("lib/") ? "registry:lib" : "registry:component", content: normalise(await fetchText(`${RAW}/${path}`, cache), path) };
      pool.set(path, file);
      return file;
    };
    const resolve = async (spec, from) => {
      const base = target(spec, from);
      if (!base) return null;
      for (const p of [base, `${base}.tsx`, `${base}.ts`, `${base}/index.tsx`, `${base}/index.ts`]) {
        const hit = pool.get(p) ?? (await read(p));
        if (hit) return hit;
      }
      return null;
    };

    const items = [];
    for (const entry of registry.items) {
      if (!included.has(entry.name)) {
        items.push({ name: entry.name, title: entry.title, type: entry.type, files: [] });
        continue;
      }
      const [item, detail] = await Promise.all([fetcher.getJson(`${SITE}/${entry.name}.json`), fetcher.getJson(`${SITE}/${entry.name}`)]);
      for (const f of item?.files ?? []) if (!pool.has(f.path)) pool.set(f.path, { ...f, content: normalise(f.content, f.path) });
      const files = item.files.map((f) => pool.get(f.path)).filter((f) => f.path !== "lib/utils.ts");
      const category = detail?.category ?? "motion";
      const demo = await read(curation.preview?.[entry.name] ?? `components/previews/${category}/${entry.name}.preview.tsx`);
      const extra = new Set();
      if (demo) {
        const queue = [demo];
        const seen = new Set(files.map((f) => f.path));
        while (queue.length) {
          const file = queue.shift();
          if (seen.has(file.path)) continue;
          seen.add(file.path);
          files.push(file);
          extra.add(file.path);
          for (const spec of importsOf(file.content)) {
            if (spec === "@/lib/utils") continue;
            const hit = await resolve(spec, file.path);
            if (hit && !seen.has(hit.path)) queue.push(hit);
          }
        }
      }
      const code = files.filter((f) => extra.has(f.path)).map((f) => f.content).join("\n");
      const packages = new Set(item.dependencies ?? []);
      for (const spec of importsOf(code)) if (!spec.startsWith("@/") && !spec.startsWith(".") && spec !== "react" && spec !== "react-dom") packages.add(spec.startsWith("@") ? spec.split("/").slice(0, 2).join("/") : spec.split("/")[0]);
      items.push({
        name: entry.name,
        title: entry.title,
        description: curation.fr?.[entry.name]?.[1] ?? entry.description,
        type: entry.type,
        dependencies: [...packages].sort(),
        demoPath: demo?.path ?? null,
        demoExport: demo ? previewExport(demo.content) : null,
        files: files.map((f) => ({ path: f.path, type: f.type === "registry:component" || f.type === "registry:block" ? "registry:component" : f.type, content: f.content })),
      });
    }
    return { items };
  },

  transformSource: (code) => code,
  transformFile: (code, { item, rel }) => (item ? themeFile(code, item, rel) : code),

  async demo(item) {
    if (!item.demoPath || !item.demoExport) return null;
    const spec = `@/${item.demoPath.replace(/\.tsx$/, "")}`;
    const width = curation.previewWidth?.[item.name];
    if (!width) return `import { ${item.demoExport} } from "${spec}";\n\nexport default ${item.demoExport};\n`;
    return `import { ${item.demoExport} } from "${spec}";\n\nexport default function Preview() {\n  return (\n    <div style={{ width: ${JSON.stringify(width)}, maxWidth: "100%" }}>\n      <${item.demoExport} />\n    </div>\n  );\n}\n`;
  },
  transformDemo: (code) => code,

  reportNotes: [
    `Read from the registry ${SITE}/registry.json (each item's files) and the repository at commit ${SHA} (the preview scene of each item, components/previews/).`,
    "karaUI is a fork of beUI: the items it shares with beUI are left to the beUI page; only its additions are candidates, and those Dahomey already lists elsewhere are left out as duplicates.",
    "Same transforms as beUI: border-strong → input, success → brand-3, warning → primary, chart-1..5 and violet → Dahomey's brand colours; flat fills, no shadows, glows or blurred backdrops, radii 6/8/12.",
  ],
};
