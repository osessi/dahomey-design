// Avara UI (https://avaraui.com): a free, MIT-licensed shadcn registry by AlgorizeTech.
// 235 entries in https://avaraui.com/r/registry.json (namespace @avara-ui): components, website
// sections (blocks), GSAP components with their Motion builds, and the primitives they share.
//
// - Licence: MIT, LICENSE of the repository github.com/AlgorizeTech/Avara-UI
//   (« MIT License  Copyright (c) 2026 AlgorizeTech »), pinned below. Six primitives are derived
//   from shadcn/ui (MIT, « Copyright (c) 2023 shadcn »), as the repository's THIRD-PARTY-NOTICES says.
//   The site states every block is free; there is no paid tier.
// - TRADEMARKS.md: the names « Avara UI » and « AlgorizeTech » are not ours to use as a product
//   name. The page names the source factually (« d'après Avara UI ») and our items are @dahomey ones.
// - Every item is read from the registry (https://avaraui.com/r/<name>.json: its files). The files
//   those import that the item does not ship (its registry dependencies) and the demo the site
//   shows for it (src/preview/demos/<name>-demo.tsx) are read from the repository at the pinned
//   commit, so each item installs on its own, with its demo scene.
// - GSAP: every GSAP component that has a Motion build is imported as its Motion build (same
//   component, same file, `motion` is already a dependency of the site). The three components that
//   exist only as GSAP builds (curation `gsapOnly`) need the `gsap` package, which the site carries
//   for them alone: its licence is GSAP's own « Standard 'no charge' license »
//   (https://gsap.com/standard-license), not MIT or Apache. No other item may depend on it.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, posix } from "node:path";
import { fileURLToPath } from "node:url";
import { swapPictures } from "../lib/demo-media.mjs";
import { mapFonts, mapTheme, tidyClassStrings } from "../lib/theme.mjs";
import { flattenGradients, flattenSvgGradients, keepNeutrals, mapShapes } from "./beui.mjs";

const SHA = "14a6d63ca940a3ba6782cba986d1d9a4c5415823";
const REPO = "https://github.com/AlgorizeTech/Avara-UI";
const RAW = `https://raw.githubusercontent.com/AlgorizeTech/Avara-UI/${SHA}`;
const SITE = "https://avaraui.com/r";
const here = dirname(fileURLToPath(import.meta.url));
const cache = join(here, "../.cache/avara/text");
const curation = JSON.parse(readFileSync(join(here, "avara.curation.json"), "utf8"));

/** A repository file at the pinned commit, cached (a missing file is cached as missing too). */
async function readRepo(path) {
  mkdirSync(cache, { recursive: true });
  const file = join(cache, path.replace(/[^a-zA-Z0-9._-]+/g, "_"));
  if (existsSync(file)) {
    const text = readFileSync(file, "utf8");
    return text === "\u0000missing" ? null : text;
  }
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(`${RAW}/${path}`, { headers: { "user-agent": "dahomey-registry-importer" } });
      if (res.status === 404) {
        writeFileSync(file, "\u0000missing");
        return null;
      }
      if (!res.ok) throw new Error(`${res.status} ${path}`);
      const text = await res.text();
      writeFileSync(file, text);
      return text;
    } catch (error) {
      if (attempt >= 4) throw error;
      await new Promise((r) => setTimeout(r, 500 * attempt));
    }
  }
}

// ------------------------------------------------------------------ code transforms

/**
 * A source patch (curation `sourcePatches`, by repository path) applies before the files a demo
 * needs are gathered, so a part it no longer imports is not shipped. Sample copy (brand names,
 * real people) is neutralised the same way.
 */
const normalise = (code, path) => {
  let out = code;
  for (const [from, to] of curation.sourcePatches?.[path] ?? []) {
    if (!out.includes(from)) throw new Error(`${path}: source patch no longer applies (${from.slice(0, 60)}…)`);
    out = out.split(from).join(to);
  }
  for (const [from, to] of curation.copy ?? []) out = out.split(from).join(to);
  // A picture base URL kept in a constant (`${CDN}/v1/x.jpg`) is written out in full, so each picture is swapped on its own.
  for (const [, name, base] of [...out.matchAll(/\bconst ([A-Z_]+) = ["'`](https:\/\/res\.cloudinary\.com\/[^"'`$]*)["'`];/g)]) {
    out = out.split("${" + name + "}").join(base);
  }
  // Brand logos drawn in a file are swapped for lucide icons: whole declarations, by regular expression.
  for (const [pattern, to] of curation.sourceRegex?.[path] ?? []) {
    const re = new RegExp(pattern, "g");
    if (!re.test(out)) throw new Error(`${path}: source regex no longer applies (${pattern.slice(0, 60)}…)`);
    out = out.replace(new RegExp(pattern, "g"), to);
  }
  return out;
};

/** Glows (a shadow with no offset around a box or a drawing) and blurred backdrops written as CSS go too. */
export function noGlow(code) {
  return code
    .replace(/(box-shadow\s*:\s*)0(?:px)? 0(?:px)? \d+px[^;"'`}]*/gi, "$1none")
    .replace(/(boxShadow\s*:\s*)(["'`])0(?:px)? 0(?:px)? \d+px[^"'`]*\2/g, '$1"none"')
    .replace(/drop-shadow\(0(?:px)? 0(?:px)? [^)]*\)/g, "opacity(1)")
    .replace(/(?<![\w-])(?:[\w-]+:)*(?:shadow|drop-shadow)-\[0_0_[^\]\s]*\](?![\w-])/g, "")
    .replace(/(?<![\w-])(?:[\w-]+:)*shadow-(?:primary|brand-2|brand-3|destructive|foreground)(?:\/[\d.]+)?(?![\w/-])/g, "")
    .replace(/(?:-webkit-)?backdrop-filter\s*:\s*[^;"'`}]+;?/g, "");
}

/** House style, Dahomey tokens and renders in place of stock photos. Copy such as « #842 » is not a colour. */
function themeFile(code, item, rel) {
  let out = noGlow(mapShapes(code));
  if (!curation.keepGradients?.includes(item.name)) out = flattenSvgGradients(flattenGradients(out));
  const keep = curation.keepColours?.includes(item.name) || curation.keepColoursFiles?.includes(rel);
  out = out.replace(/#(\d{3,8})(?![0-9a-zA-Z_-])/g, (whole, digits) => (/^0+$/.test(digits) ? whole : `HASHNUM${digits}HASHNUM`));
  out = keep ? tidyClassStrings(mapFonts(out)) : keepNeutrals(out, (c) => mapTheme(c, { scheme: "light", file: rel }));
  out = out.replace(/HASHNUM(\d+)HASHNUM/g, "#$1");
  out = noGlow(out);
  if (!keep) out = out.replace(/(?<![\w-])((?:[\w-]+:)*)text-(primary|brand-2|brand-3|destructive)(?![\w-])(?:\/(\d+))?/g, (_, v, t, a) => `${v}text-[color-mix(in_srgb,var(--${t})_70%,var(--foreground))]${a ? `/${a}` : ""}`);
  // Small square pictures are faces (avatars): Dahomey's bot portraits stand in for them; the rest become renders.
  out = out.replace(/https:\/\/res\.cloudinary\.com\/[^"'`\s)]*?\bw_(\d+)[^"'`\s)]*/g, (url, w) => (Number(w) <= 200 && !/\/video\//.test(url) ? botFor(url) : url));
  out = swapPictures(out);
  out = out.replace(/\binterface (\w+)(<[^>{]*>)?\s+extends\s+([^{]+?)\s*\{\s*\}/g, (_, name, params, base) => `type ${name}${params ?? ""} = ${base.split(/,(?![^<]*>)/).map((b) => b.trim()).join(" & ")};`);
  out = out.replace(/<main(?=[\s>])/g, "<section").replace(/<\/main>/g, "</section>");
  for (const [from, to] of curation.patches?.[item.name] ?? []) out = out.split(from).join(to);
  for (const [from, to] of curation.filePatches?.[rel] ?? []) {
    if (!out.includes(from)) throw new Error(`${rel}: file patch no longer applies (${from.slice(0, 60)}…)`);
    out = out.split(from).join(to);
  }
  return out;
}

const BOTS = ["android", "blob", "capsule", "cube", "drone", "kinetic", "monitor", "orb"];
/** The bot portrait that stands in for a face (the same one for the same picture). */
function botFor(url) {
  let h = 2166136261;
  for (let i = 0; i < url.length; i++) h = Math.imul(h ^ url.charCodeAt(i), 16777619);
  return `/demo-media/avatars/bot-${BOTS[(h >>> 0) % BOTS.length]}.webp`;
}

// ------------------------------------------------------------------ files and demos

/** The specifiers a file imports (not the ones inside code samples written as strings). */
function importsOf(code) {
  const live = code.replace(/(["'`])(?:(?!\1)[^\\\n]|\\.)*\1/g, (s) => (/^["']/.test(s) && s.length < 200 && !/\s/.test(s.slice(1, -1)) ? s : '""'));
  return [...live.matchAll(/(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)(["'])([^"']+)\1/g)].map((m) => m[2]);
}

/** Where a specifier points, as a repository path without extension, or null for a package. */
function target(spec, from) {
  if (spec.startsWith("@/")) return `src/${spec.slice(2)}`;
  if (spec.startsWith(".")) return posix.normalize(posix.join(posix.dirname(from), spec));
  return null;
}

/** Repository paths an item may ship: its components, its helpers and its demo, never the site's own code. */
const SHIPPABLE = /^src\/(?:components\/custom\/|lib\/(?:accent|animate|chart-tokens|utils)\b|preview\/demos\/|hooks\/|assets\/icons\/)/;

/** The path of a file inside the source folder: blocks/X.tsx, ui/x.tsx, lib/x.ts, demos/x.tsx. */
export const relOf = (path) =>
  path
    .replace(/^src\/components\/custom\//, "")
    .replace(/^src\/preview\/demos\//, "demos/")
    .replace(/^src\//, "");

const previewExport = (code) => (/export\s+default\b/.test(code) ? "default" : (code.match(/export\s+function\s+([A-Z]\w*)/)?.[1] ?? null));

const titleWords = (name) => name.replace(/-/g, " ").replace(/^\w/, (c) => c.toUpperCase());

// ------------------------------------------------------------------ the source

export default {
  id: "avara",
  prefix: "avara",
  name: "Avara UI",
  homepage: "https://avaraui.com",
  registryUrl: `${SITE}/registry.json`,
  sourceUrls: [`${SITE}/`],
  updatedAt: "2026-12-04",
  licence: {
    spdx: "MIT",
    copyright: "Copyright (c) 2026 AlgorizeTech",
    url: `${REPO}/blob/${SHA}/LICENSE`,
    thirdParty: [
      `- Source: https://avaraui.com, the free Avara UI registry (https://avaraui.com/r/registry.json; repository ${REPO}, commit ${SHA}).`,
      "- Licence: MIT, LICENSE file of the repository (« MIT License  Copyright (c) 2026 AlgorizeTech »). Six primitives of the source (accordion, avatar, badge, button, sheet, slider) are derived from shadcn/ui, MIT, « Copyright (c) 2023 shadcn », per the repository's THIRD-PARTY-NOTICES.md.",
      "- Trademarks: « Avara UI » and « AlgorizeTech » are trademarks of AlgorizeTech (TRADEMARKS.md of the repository). Dahomey Design only states that these items are derived from Avara UI; they are published as @dahomey items, not as an official AlgorizeTech registry.",
      "- Used in: `registry/dahomey/avara/`, installed into `components/dahomey/avara/`; each item with the demo avaraui.com shows for it (`demos/…`), which is also the site's preview.",
      "- Changes: Dahomey paths and colour tokens, radii 6/8/12, no shadows, glows or blurred backdrops, gradient fills made flat, stock photos replaced by Dahomey renders, sample names and brands replaced by neutral ones; GSAP components taken in their Motion builds.",
      "",
      'MIT License. Copyright (c) 2026 AlgorizeTech. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.',
      "",
      'shadcn/ui: MIT License. Copyright (c) 2023 shadcn. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED.',
    ].join("\n"),
  },
  theme: false,
  page: {
    route: "avara",
    title: "Avara UI",
    section: "composants",
    icon: "avara",
    lead: "calendriers et agenda, agents IA, messagerie, formulaires, données, galeries, frises et sections de site, d'après la bibliothèque libre Avara UI. Chaque élément arrive avec sa scène d'exemple et s'installe avec elle.",
  },
  preview: {
    size: "md",
    interactive: true,
    categorySize: curation.categorySize ?? {},
    categoryWidth: curation.categoryWidth ?? {},
    categoryFrame: curation.categoryFrame ?? {},
  },
  categories: curation.categories,
  category: (item) => curation.category?.[item.name] ?? "divers",
  // A Motion build keeps the plain name: it is the only build Dahomey ships.
  slug: (name) => name.replace(/-motion$/, ""),
  rel: (file) => relOf(file.path),
  title: (item) => curation.fr?.[item.name]?.[0] ?? titleWords(item.name),
  describe: (d) => d,
  listed: (item) => !curation.unlisted?.[item.name],

  async loadIndex({ fetcher }) {
    const registry = await fetcher.getJson(`${SITE}/registry.json`);
    const entries = registry.items;

    const pool = new Map();
    const loaded = await Promise.all(
      entries.map(async (entry) => {
        const item = await fetcher.getJson(`${SITE}/${entry.name}.json`);
        for (const f of item?.files ?? []) if (!pool.has(f.path)) pool.set(f.path, { path: f.path, type: f.type, content: normalise(f.content, f.path) });
        return { entry, item };
      }),
    );

    const read = async (path) => {
      if (pool.has(path)) return pool.get(path);
      if (!SHIPPABLE.test(path)) return null;
      const text = await readRepo(path);
      if (text == null) return null;
      const file = { path, type: "registry:component", content: normalise(text, path) };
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
    for (const { entry, item } of loaded) {
      if (!item) continue;
      const own = item.files.filter((f) => f.path !== "src/lib/utils.ts").map((f) => pool.get(f.path));
      const demoPath = curation.demo?.[entry.name] ?? `src/preview/demos/${entry.name}-demo.tsx`;
      const demo = (await read(demoPath)) ?? null;
      // The item's files, then every file they and the demo reach that the item does not ship yet.
      const files = [];
      const seen = new Set();
      const outside = new Set();
      const queue = [...own, ...(demo ? [demo] : [])];
      while (queue.length) {
        const file = queue.shift();
        if (seen.has(file.path)) continue;
        seen.add(file.path);
        files.push(file);
        for (const spec of importsOf(file.content)) {
          if (spec === "@/lib/utils" || !(spec.startsWith("@/") || spec.startsWith("."))) continue;
          const hit = await resolve(spec, file.path);
          if (hit) {
            if (!seen.has(hit.path)) queue.push(hit);
          } else outside.add(`${spec} (from ${relOf(file.path)})`);
        }
      }
      const packages = new Set();
      for (const spec of files.flatMap((f) => importsOf(f.content))) if (/^(?:@[a-z0-9-]+\/)?[a-z0-9][\w.-]*(?:\/[\w./-]*)?$/.test(spec) && spec !== "react" && spec !== "react-dom" && !spec.startsWith("react/") && !spec.startsWith("react-dom/")) packages.add(spec.startsWith("@") ? spec.split("/").slice(0, 2).join("/") : spec.split("/")[0]);
      items.push({
        name: entry.name,
        title: entry.title,
        description: curation.fr?.[entry.name]?.[1] ?? entry.description,
        type: entry.type,
        dependencies: [...packages].sort(),
        demoPath: demo?.path ?? null,
        demoExport: demo ? previewExport(demo.content) : null,
        outside: [...outside],
        files: files.map((f) => ({ path: f.path, target: f.path.replace(/^src\//, ""), type: f.type === "registry:lib" ? "registry:lib" : "registry:component", content: f.content })),
      });
    }
    return { items };
  },

  exclude: curation.exclude ?? {},

  /** An item that needs site code or a package the site does not carry is refused, with the reason. */
  skipItem(item) {
    if (item.outside?.length) return `imports site code it does not ship: ${item.outside.slice(0, 3).join(", ")}`;
    const allowed = [...(curation.packages ?? []), ...((curation.gsapOnly ?? []).includes(item.name) ? ["gsap"] : [])];
    const missing = item.dependencies.filter((d) => !allowed.includes(d));
    if (missing.length) return `needs ${missing.join(", ")}, which the site does not carry`;
    return null;
  },

  transformSource: (code) => code,
  transformFile: (code, { item, rel }) => (item ? themeFile(code, item, rel) : code),

  // The preview is the demo avaraui.com shows, at the width its card gives it.
  async demo(item) {
    if (!item.demoPath || !item.demoExport) return null;
    const spec = `@/${item.demoPath.replace(/^src\//, "").replace(/\.tsx$/, "")}`;
    const name = item.demoExport === "default" ? "Demo" : item.demoExport;
    const imp = item.demoExport === "default" ? `import Demo from "${spec}";` : `import { ${name} } from "${spec}";`;
    const width = curation.previewWidth?.[item.name];
    // `demoProps`: one of the source demo's own examples (its props), when that one shows the item best.
    const props = Object.entries(curation.demoProps?.[item.name] ?? {}).map(([k, v]) => ` ${k}={${JSON.stringify(v)}}`).join("");
    if (!width && !props) return `${imp}\n\nexport default ${name};\n`;
    if (!width) return `${imp}\n\nexport default function Preview() {\n  return <${name}${props} />;\n}\n`;
    return `${imp}\n\nexport default function Preview() {\n  return (\n    <div style={{ width: ${JSON.stringify(width)}, maxWidth: "100%" }}>\n      <${name}${props} />\n    </div>\n  );\n}\n`;
  },
  transformDemo: (code) => code,

  reportNotes: [
    `Read from the registry https://avaraui.com/r/registry.json (each item's files) and the repository at commit ${SHA} (the files an item imports from its registry dependencies, and the demo of src/preview/demos/).`,
    "GSAP components are taken in their Motion builds; the three GSAP-only items (ai-chat-workspace, animated-list, animated-number) depend on the gsap package, GSAP Standard 'no charge' license (https://gsap.com/standard-license), allowed for them only.",
    "Gradient fills become flat tints, shadows, glows and blurred backdrops go, radii 16/24 become 12; colours map onto Dahomey's tokens; stock photos become Dahomey renders.",
  ],
};
