// GooseUI (https://gooseui.pro): an MIT shadcn registry of components and effects with little or no
// JavaScript (native dialog, popover and details, CSS animations), with bilingual docs (English,
// Russian) whose preview scenes are the demos of each page.
//
// - Licence: MIT, LICENSE of the repository github.com/goosen-x/gooseui (« MIT License
//   Copyright (c) 2024 GooseUI »), pinned below. The site has no paid tier: every item of
//   /docs/components and /docs/effects is in the free registry (registry.json).
// - Every item is read at the pinned commit (public/r/<name>.json, what the site's registry serves).
//   Its preview is the scene the docs page shows under « Preview » (the page's demo component,
//   app/[locale]/(docs)/docs/<components|effects>/<slug>/…), shipped with the item in previews/.
// - The docs scenes are bilingual: their Russian copy is removed, the English copy is kept, and the
//   locale hook is a one-line kit (previews/kit/locale.ts) that always answers « en ».
// - GooseUI's own primitives (button, input, badge…) travel with the items that need them,
//   installable but not listed: Dahomey lists its own primitive of each kind.
// - Demo photos and videos (Unsplash, Mixkit, YouTube CC BY, under their own licences, not MIT) are
//   not taken: they become Dahomey's CC0 photos, its Ganvié video and its bot portraits. GooseUI's own
//   drawings (the silhouettes, the long landing wireframe) are part of the MIT repository and ship as
//   they are, in public/demo-media/gooseui/.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, posix } from "node:path";
import { fileURLToPath } from "node:url";
import { fetchText } from "../lib/fetch.mjs";
import { mapTheme } from "../lib/theme.mjs";
import { ROSETTE_KIT, rosettes } from "../lib/rosette.mjs";
import { flattenSvgGradients, flattenGradients, keepNeutrals, mapShapes } from "./beui.mjs";

const SHA = "04221b0b206fe507111ed7cad0d906961cae4a9e";
const REPO = "https://github.com/goosen-x/gooseui";
const RAW = `https://raw.githubusercontent.com/goosen-x/gooseui/${SHA}`;
const here = dirname(fileURLToPath(import.meta.url));
const cache = join(here, "../.cache/gooseui/text");
const www = join(here, "../../../apps/www");
const curation = JSON.parse(readFileSync(join(here, "gooseui.curation.json"), "utf8"));

const LISTED = curation.listed;
const EFFECTS = new Set(["dashed-line", "glitch-text"]);
const DOCS = (slug) => `app/[locale]/(docs)/docs/${EFFECTS.has(slug) ? "effects" : "components"}/${slug}`;

// ------------------------------------------------------------------ the docs scenes, without their Russian copy

/** End of the value that starts at `i` (a balanced object, array, string or expression up to , or a closer). */
function valueEnd(code, i) {
  let depth = 0;
  for (let j = i; j < code.length; j++) {
    const c = code[j];
    if (c === '"' || c === "'" || c === "`") {
      j = stringEnd(code, j);
      continue;
    }
    if (c === "{" || c === "[" || c === "(") depth++;
    else if (c === "}" || c === "]" || c === ")") {
      if (depth === 0) return j;
      depth--;
    } else if (c === "," && depth === 0) return j;
  }
  return code.length;
}

function stringEnd(code, i) {
  const q = code[i];
  for (let j = i + 1; j < code.length; j++) {
    if (code[j] === "\\") j++;
    else if (q === "`" && code[j] === "$" && code[j + 1] === "{") j = valueEnd(code, j + 2);
    else if (code[j] === q) return j;
  }
  return code.length;
}

/** Removes every `ru: …` property (and the shorthand `ru`) of object literals. */
export function stripRussian(code) {
  let out = code;
  for (let guard = 0; guard < 200; guard++) {
    const m = /([,{]\s*)ru\s*:\s*/.exec(out);
    if (!m) break;
    const start = m.index + m[1].length;
    let end = valueEnd(out, m.index + m[0].length);
    if (out[end] === ",") end++;
    // A trailing comma left before the closer is fine in TS; the leading one stays.
    out = out.slice(0, start) + out.slice(end).replace(/^\s*\n/, "\n");
  }
  return out.replace(/([,{]\s*)ru(\s*[,}])/g, (m, a, b) => (b.trim() === "," ? a : `${a.replace(/,\s*$/, "")}${b}`));
}

/** `ru ? "Меню" : "Menu"` and the like keep their English branch; the `ru` flags go. */
export function dropRussianBranches(code) {
  let out = code.replace(/useLocale\(\)\s*===\s*"ru"\s*\?\s*"ru"\s*:\s*"en"/g, '"en"');
  const COND = /(?:\bru\b|\blocale\s*===\s*"ru"|useLocale\(\)\s*===\s*"ru")\s*\?\s*/g;
  for (let guard = 0; guard < 200; guard++) {
    COND.lastIndex = 0;
    const m = COND.exec(out);
    if (!m) break;
    let depth = 0;
    let ternary = 0;
    let j = m.index + m[0].length;
    for (; j < out.length; j++) {
      const c = out[j];
      if (c === '"' || c === "'" || c === "`") j = stringEnd(out, j);
      else if ("{[(".includes(c)) depth++;
      else if ("}])".includes(c)) depth--;
      else if (c === "?" && depth === 0) ternary++;
      else if (c === ":" && depth === 0) {
        if (!ternary) break;
        ternary--;
      }
    }
    out = out.slice(0, m.index) + out.slice(j + 1).replace(/^\s+/, "");
  }
  out = out
    .replace(/^[ \t]*const ru = [^\n]*\n/gm, "")
    .replace(/^const ru\w+ = \{[^\n]*\}\n/gm, "")
    .replace(/"en" \| "ru"/g, '"en"')
    .replace(/: "en" = "en"/g, ' = "en" as const')
    .replace(/\s+labels=\{undefined\}/g, "")
    .replace(/\n{3,}/g, "\n\n");
  for (const [name, re] of [["useLocale", /\buseLocale\(/], ["Locale", /\bLocale\b(?![^\n]*from "[^"]*kit\/locale")/], ["Dict", /\bDict</]]) {
    if (!re.test(out.replace(/^import[^\n]*\n/gm, ""))) out = out.replace(new RegExp(`^import (?:type )?\\{\\s*${name}\\s*\\} from "[^"]*kit\\/locale"\\n`, "m"), "");
  }
  return out;
}

const KIT_LOCALE = `// The docs scenes were bilingual; Dahomey shows their English copy.
export type Locale = "en";
export type Dict<T> = Record<Locale, T>;
export function useLocale(): Locale {
  return "en";
}
`;

// The demos call the site's toasts: the kit shows them with GooseUI's own Toaster, mounted once.
const KIT_TOAST = `"use client";

import { createElement } from "react";
import { createRoot } from "react-dom/client";
import { Toaster, toast } from "@/registry/gooseui/ui/toast";

let mounted = false;
function mount() {
  if (mounted || typeof document === "undefined") return;
  mounted = true;
  const host = document.createElement("div");
  document.body.appendChild(host);
  createRoot(host).render(createElement(Toaster, { position: "bottom-right" }));
}

const show =
  <A extends unknown[], R>(fn: (...args: A) => R) =>
  (...args: A): R => {
    mount();
    return fn(...args);
  };

export const customToast = {
  success: show(toast.success),
  error: show(toast.error),
  warning: show(toast.warning),
  info: show(toast.info),
};
`;

const KIT_PATH = { locale: "registry/gooseui/previews/kit/locale.ts", toast: "registry/gooseui/previews/kit/toast.tsx" };

/** A docs scene as a file of the item: English copy, the kit's locale and toasts, Dahomey's media. */
function scene(code, slug, main = true) {
  let out = stripRussian(code);
  out = out
    .replace(/import\s*\{\s*useLocale\s*\}\s*from\s*"next-intl"/g, `import { useLocale } from "@/${KIT_PATH.locale.replace(/\.ts$/, "")}"`)
    .replace(/import type \{\s*Dict\s*\}\s*from\s*"@\/i18n\/dict"/g, `import type { Dict } from "@/${KIT_PATH.locale.replace(/\.ts$/, "")}"`)
    .replace(/import type \{\s*Locale\s*\}\s*from\s*"@\/i18n\/routing"/g, `import type { Locale } from "@/${KIT_PATH.locale.replace(/\.ts$/, "")}"`)
    .replace(/"@\/lib\/toast"/g, `"@/${KIT_PATH.toast.replace(/\.tsx$/, "")}"`);
  out = dropRussianBranches(out);
  for (const [from, to] of main ? (curation.scenePatches?.[slug] ?? []) : []) {
    if (!out.includes(from)) throw new Error(`gooseui scene ${slug}: patch no longer applies (${from.slice(0, 60)}…)`);
    out = out.split(from).join(to);
  }
  return media(neutral(out));
}

/** Sample people and the source's own name become neutral French ones. */
const neutral = (code) => Object.entries(curation.people ?? {}).reduce((out, [from, to]) => out.split(from).join(to), code);

// Stock media of the docs (not MIT) → Dahomey's own: CC0 photos, the Ganvié video, bot portraits.
const PHOTOS = ["ganvie-lac", "cotonou-plage", "ganvie-mangrove", "abomey-bougainvillier", "ouidah-tata", "kente-palmier", "ganvie-pirogue", "cotonou-fleurs"];
const BOTS = ["bot-orb", "bot-capsule", "bot-cube", "bot-blob", "bot-android", "bot-drone", "bot-kinetic", "bot-monitor"];
function hash(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}
function media(code) {
  return code.replace(/(["'`])(\/(?:demo|videos|stories|avatars|images|screenshots)\/[^"'`\s]+\.(mp4|webm|vtt|webp|jpe?g|png|svg))\1/g, (whole, q, path, ext) => {
    if (curation.mediaMap?.[path]) return `${q}${curation.mediaMap[path]}${q}`;
    if (/^\/demo\/(silhouette-reveal|hover-scroll-screenshot)\//.test(path)) return `${q}/demo-media/gooseui/${path.split("/").slice(2).join("/")}${q}`;
    if (ext === "mp4" || ext === "webm") return `${q}/demo-media/video/ganvie.mp4${q}`;
    if (ext === "vtt") return `${q}/demo-media/video/ganvie.vtt${q}`;
    if (/poster|video|\/videos\//.test(path) && !/avatar/.test(path)) return `${q}/demo-media/video/ganvie-poster.webp${q}`;
    if (/avatar|testimonial|teacher|\/avatars\//.test(path)) return `${q}/demo-media/avatars/${BOTS[hash(path) % BOTS.length]}.webp${q}`;
    if (ext === "svg" || ext === "png") return `${q}/demo-media/objets/${["headphones", "camera", "watch", "plant"][hash(path) % 4]}.webp${q}`;
    return `${q}/demo-media/photos/${PHOTOS[hash(path) % PHOTOS.length]}.webp${q}`;
  });
}

// ------------------------------------------------------------------ house style

/** Copy such as « #842 » is not a colour. */
const hold = (code) => code.replace(/#(\d{3,8})(?![0-9a-zA-Z_-])/g, (w, d) => (/^0+$/.test(d) ? w : `HASHNUM${d}HASHNUM`));
const release = (code) => code.replace(/HASHNUM(\d+)HASHNUM/g, "#$1");

/** Box shadows written in CSS strings (GooseUI's style blocks) go, as the classes do. */
const flatCss = (code) =>
  code
    .replace(/box-shadow\s*:\s*(?!none|inset 0 0 0|0 0 0 )[^;}"`]+;?/g, "box-shadow:none;")
    .replace(/backdrop-filter\s*:\s*[^;}"`]+;?/g, "")
    .replace(/-webkit-backdrop-filter\s*:\s*[^;}"`]+;?/g, "");

function themeFile(code, slug, rel) {
  let out = mapShapes(code);
  out = flattenSvgGradients(flattenGradients(out));
  out = flatCss(out);
  out = release(keepNeutrals(hold(out), (c) => mapTheme(c, { scheme: "light", file: rel })));
  out = out.replace(/\binterface (\w+)(<[^>{]*>)?\s+extends\s+([^{]+?)\s*\{\s*\}/g, (_, name, params, base) => `type ${name}${params ?? ""} = ${base.split(/,(?![^<]*>)/).map((b) => b.trim()).join(" & ")};`);
  out = out.replace(/<main(?=[\s>])/g, "<section").replace(/<\/main>/g, "</section>");
  for (const [from, to] of curation.filePatches?.[rel] ?? []) {
    if (!out.includes(from)) throw new Error(`gooseui ${rel}: patch no longer applies (${from.slice(0, 60)}…)`);
    out = out.split(from).join(to);
  }
  return out;
}

// ------------------------------------------------------------------ files

function importsOf(code) {
  const live = code.replace(/(["'`])(?:(?!\1)[^\\\n]|\\.)*\1/g, (s) => (/^["']/.test(s) && s.length < 200 && !/\s/.test(s.slice(1, -1)) ? s : '""'));
  return [...live.matchAll(/(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)(["'])([^"']+)\1/g)].map((m) => m[2]);
}

const read = (path) => fetchText(`${RAW}/${path.split("/").map(encodeURIComponent).join("/")}`, cache);

/** The demo component the docs page shows under « Preview », and the file that exports it. */
async function previewOf(slug) {
  const pick = curation.preview?.[slug];
  if (pick === null) return null;
  const dir = DOCS(slug);
  const page = await read(`${dir}/page.tsx`);
  const name = pick?.[1] ?? page.slice(page.indexOf('id="preview"')).match(/<([A-Z]\w*(?:Demo|Preview)\w*)/)?.[1];
  if (!name) return null;
  const spec = page.match(new RegExp(`import\\s*\\{[^}]*\\b${name}\\b[^}]*\\}\\s*from\\s*"(\\.\\/[\\w-]+)"`))?.[1];
  const file = pick?.[0] ?? (spec ? `${spec.slice(2)}.tsx` : null);
  if (!file) return null;
  return { name, path: `${dir}/${file}`, takesLocale: false };
}

const PRIVATE_ASSETS = ["silhouette-reveal/fox.svg", "silhouette-reveal/owl.svg", "silhouette-reveal/sneaker.svg", "silhouette-reveal/headphones.svg", "silhouette-reveal/whale.svg", "silhouette-reveal/trophy.svg", "silhouette-reveal/mug.svg", "silhouette-reveal/lamp.svg", "silhouette-reveal/bicycle.svg", "silhouette-reveal/backpack.svg", "silhouette-reveal/flame.svg", "silhouette-reveal/medal.svg", "hover-scroll-screenshot/landing.svg"];

export default {
  id: "gooseui",
  prefix: "gooseui",
  name: "GooseUI",
  homepage: "https://gooseui.pro",
  registryUrl: `${RAW}/registry.json`,
  namespace: "@gooseui",
  sourceUrls: ["https://gooseui.pro/r/"],
  updatedAt: "2026-12-07",
  licence: {
    spdx: "MIT",
    copyright: "Copyright (c) 2024 GooseUI",
    url: `${REPO}/blob/${SHA}/LICENSE`,
    thirdParty: [
      `- Source: https://gooseui.pro, GooseUI (/docs/components and /docs/effects; registry https://gooseui.pro/r/registry.json; repository ${REPO}, commit ${SHA}).`,
      "- Licence: MIT, LICENSE file of the repository (« MIT License  Copyright (c) 2024 GooseUI »). The site has no paid tier.",
      "- Used in: `registry/dahomey/gooseui/`, installed into `components/dahomey/gooseui/`: each listed item with the scene its docs page shows (`previews/…`, English copy) and GooseUI's own primitives it uses (`ui/`, `hooks/`, `lib/`), which install with it. GooseUI's drawings used by those scenes (silhouettes, a long landing wireframe) are in `apps/www/public/demo-media/gooseui/`.",
      "- Not taken: the docs' stock photos and videos (Unsplash, Mixkit, YouTube CC BY, not under MIT) — the scenes show Dahomey's CC0 photos, its Ganvié video and its bot portraits instead.",
      "- Changes: Dahomey paths and colour tokens, radii 6/8/12, no drop shadows or blurred backdrops, Russian copy removed, sample names made neutral.",
      "",
      'MIT License. Copyright (c) 2024 GooseUI. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.',
    ].join("\n"),
  },
  theme: false,
  page: {
    route: "gooseui",
    title: "GooseUI",
    section: "composants",
    icon: "gooseui",
    lead: "composants et effets qui misent sur le HTML natif (dialog, popover, details) et des animations CSS : vidéo, stories, carte à gratter, recherche en cinq variantes. Chaque élément s'installe avec la scène de sa documentation.",
  },
  preview: {
    size: "md",
    interactive: true,
    categoryWidth: curation.categoryWidth,
    categorySize: curation.categorySize,
    categoryFrame: curation.categoryFrame,
  },
  categories: curation.categories,
  category: (item) => LISTED[item.name] ?? "retours",
  rel: (file) => file.path.replace(/^registry\/gooseui\//, ""),
  title: (item) => curation.fr?.[item.name]?.[0] ?? item.name,
  describe: (d) => d,
  externals: { "@/lib/utils": "@/lib/utils" },

  async loadIndex({ fetcher }) {
    // GooseUI's own drawings the scenes show.
    const assets = join(www, "public/demo-media/gooseui");
    for (const rel of PRIVATE_ASSETS) {
      const path = join(assets, rel);
      // A gradient fill in a drawing takes its first stop: Dahomey draws no decorative gradient.
      const raw = await read(`public/demo/${rel}`);
      const first = Object.fromEntries([...raw.matchAll(/<linearGradient id="([^"]+)"[^>]*>\s*<stop[^>]*stop-color="([^"]+)"/g)].map((m) => [m[1], m[2]]));
      const text = raw.replace(/url\(#([^)]+)\)/g, (m, id) => first[id] ?? m);
      mkdirSync(dirname(path), { recursive: true });
      if (!existsSync(path) || readFileSync(path, "utf8") !== text) writeFileSync(path, text);
    }
    const registry = await fetcher.getJson(`${RAW}/registry.json`);
    const byName = new Map();
    const owner = new Map(); // repository path (no extension) → item name
    for (const entry of registry.items) {
      const item = await fetcher.getJson(`${RAW}/public/r/${entry.name}.json`);
      byName.set(entry.name, item);
      for (const f of item.files ?? []) owner.set(f.path.replace(/\.(tsx|ts)$/, ""), entry.name);
    }
    const scenes = new Map(); // item → scene files and extra registry dependencies
    for (const slug of Object.keys(LISTED)) {
      const found = await previewOf(slug);
      const files = [];
      const deps = new Set();
      if (found) {
        const queue = [{ path: `registry/gooseui/previews/${slug}.tsx`, from: found.path, content: await read(found.path) }];
        const seen = new Set();
        while (queue.length) {
          const file = queue.shift();
          if (seen.has(file.path)) continue;
          seen.add(file.path);
          if (!file.kit) file.content = scene(file.content, slug, file.path === `registry/gooseui/previews/${slug}.tsx`);
          files.push({ path: file.path, type: "registry:component", content: file.content });
          for (const spec of importsOf(file.content)) {
            if (spec === "@/lib/utils" || !(spec.startsWith("@/") || spec.startsWith("."))) continue;
            const key = spec.startsWith("@/") ? spec.slice(2) : posix.normalize(posix.join(posix.dirname(file.from), spec));
            if (key === KIT_PATH.locale.replace(/\.ts$/, "")) {
              if (!seen.has(KIT_PATH.locale)) queue.push({ path: KIT_PATH.locale, from: KIT_PATH.locale, content: KIT_LOCALE, kit: true });
              continue;
            }
            if (key === KIT_PATH.toast.replace(/\.tsx$/, "")) {
              deps.add("toast");
              if (!seen.has(KIT_PATH.toast)) queue.push({ path: KIT_PATH.toast, from: KIT_PATH.toast, content: KIT_TOAST, kit: true });
              continue;
            }
            if (owner.has(key)) {
              if (owner.get(key) !== slug) deps.add(owner.get(key));
              continue;
            }
            if (spec.startsWith("./")) {
              const neighbour = `${key}.tsx`;
              queue.push({ path: `registry/gooseui/previews/${slug}-${posix.basename(key)}.tsx`, from: neighbour, content: await read(neighbour), rename: [spec, `./${slug}-${posix.basename(key)}`] });
              continue;
            }
            throw new Error(`gooseui ${slug}: the scene imports ${spec}, which no item ships`);
          }
        }
        // Neighbour files of the scene are renamed after the item: imports follow.
        const main = files[0];
        for (const q of files) if (q.rename) main.content = main.content.split(`"${q.rename[0]}"`).join(`"${q.rename[1]}"`);
      }
      scenes.set(slug, { files, deps: [...deps], preview: found });
    }
    // Every item a listed one installs (its registry dependencies, its scene's), transitively.
    const keep = new Set(Object.keys(LISTED));
    const need = (name) => [...(byName.get(name)?.registryDependencies ?? []).map((d) => d.replace(/^@gooseui\//, "")), ...(scenes.get(name)?.deps ?? [])];
    for (let changed = true; changed; ) {
      changed = false;
      for (const name of [...keep]) for (const d of need(name)) if (!keep.has(d)) (keep.add(d), (changed = true));
    }
    this.keep = keep;
    const items = registry.items.map((entry) => {
      const item = byName.get(entry.name);
      const s = scenes.get(entry.name);
      const files = [...(item.files ?? []), ...(s?.files ?? []).map((f) => ({ path: f.path, type: f.type, content: f.content }))];
      const regDeps = [...new Set([...(item.registryDependencies ?? []), ...(s?.deps ?? []).map((d) => `@gooseui/${d}`)])];
      return {
        ...item,
        name: entry.name,
        title: entry.title ?? entry.name,
        description: curation.fr?.[entry.name]?.[1] ?? entry.description ?? "",
        type: entry.type === "registry:hook" ? "registry:hook" : entry.type === "registry:lib" ? "registry:lib" : "registry:ui",
        registryDependencies: regDeps,
        files,
        demoPath: s?.preview ? `registry/gooseui/previews/${entry.name}.tsx` : null,
        demoExport: s?.preview?.name ?? null,
      };
    });
    return { items };
  },

  skip(entry) {
    if (this.keep?.has(entry.name)) return null;
    const why = curation.exclude?.[entry.name];
    if (why) return `${curation.excludeReasons[why[0]]}${why[1] ? `: ${why[1]}` : ""}`;
    return curation.excludeReasons.helper;
  },
  listed: (item) => Boolean(LISTED[item.name]),

  transformSource: (code) => rosettes(code).code,
  extraFiles: [{ rel: "kit/rosette.tsx", title: "Rosette (Dahomey)", content: ROSETTE_KIT, addTo: (item) => item.files.some((f) => rosettes(f.content ?? "").used) }],
  transformFile: (code, { item, rel }) => (item ? themeFile(code, item.name, rel) : code),

  // The site's preview is the docs scene the item installs with.
  async demo(item) {
    if (!item.demoPath || !item.demoExport) return null;
    const spec = `@/${item.demoPath.replace(/\.tsx$/, "")}`;
    const props = /\(\s*\{\s*locale\b/.test(item.files.find((f) => f.path === item.demoPath)?.content.match(new RegExp(`function ${item.demoExport}\\s*\\([^)]*\\)`))?.[0] ?? "") ? ' locale="en"' : (curation.previewProps?.[item.name] ?? "");
    const width = curation.previewWidth?.[item.name];
    if (!width && !props) return `import { ${item.demoExport} } from "${spec}";\n\nexport default ${item.demoExport};\n`;
    const inner = `<${item.demoExport}${props} />`;
    if (!width) return `import { ${item.demoExport} } from "${spec}";\n\nexport default function Preview() {\n  return ${inner};\n}\n`;
    return `import { ${item.demoExport} } from "${spec}";\n\nexport default function Preview() {\n  return (\n    <div style={{ width: ${JSON.stringify(width)}, maxWidth: "100%" }}>\n      ${inner}\n    </div>\n  );\n}\n`;
  },

  reportNotes: [
    `Read at commit ${SHA} of ${REPO}: each item's files (public/r/<name>.json, what the site's registry serves) and the scene its docs page shows under « Preview » (app/[locale]/(docs)/docs/…).`,
    "The scenes' Russian copy is removed (English kept); next-intl's useLocale and the site's toasts are two small kit files in previews/kit/.",
    "Stock photos and videos of the docs (Unsplash, Mixkit, YouTube CC BY) are replaced by Dahomey's CC0 photos, Ganvié video and bot portraits.",
    "GooseUI primitives (button, input, badge, card, toast…) install with the listed items and are not listed: Dahomey lists its own primitive of each kind.",
  ],
};
