// mangacn (https://mangacn.romain-sonnet.fr): an MIT shadcn registry that draws interfaces as a manga —
// ink and paper, screentones instead of grey, speed lines, stepped motion, one accent colour.
//
// - Licence: MIT, LICENSE of github.com/Romcharted/mangacn (« Copyright (c) 2026 Romcharted »), pinned below.
//   Everything is read from the repository at that commit (registry.json, the files it lists, the demos).
// - Kept: the manga pieces (signature/) and the one block built only from them, with the kit's stylesheet,
//   its gestures and the three wrappers they install (Button, Badge, Spinner) as unlisted parts. The
//   restyled shadcn primitives are not listed: Dahomey ships its own, and most of them wrap shadcn
//   components the site does not have (field, popover, sheet…), which also leaves out the blocks built on them.
// - Tokens: ink = --foreground, paper = --background, accent = the theme's --primary; the stylesheet is
//   rewritten so it no longer repaints the page (mangacn-css.mjs). The OFL faces (Patrick Hand SC, Dela
//   Gothic One, Atkinson Hyperlegible) are not added: lettering and sound effects use Geist.
// - Previews: each piece's « Preview » from the showcase (site/src/demos/<name>.tsx), cut down to what it
//   uses. Its pictures are the showcase's own demo series « Mapless » (AI-generated for the repository,
//   invented characters, no existing work), copied to public/demo-media/mangacn/.
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { fetchText } from "../lib/fetch.mjs";
import { extractPreview } from "../lib/preview-extract.mjs";
import { dahomeyMangaCss, mapTokens } from "./mangacn-css.mjs";

export const SHA = "7b482e7df4f3cb93089ca9706f3f5401d56961b3";
const REPO = "https://github.com/Romcharted/mangacn";
const RAW = `https://raw.githubusercontent.com/Romcharted/mangacn/${SHA}`;
const here = dirname(fileURLToPath(import.meta.url));
const www = join(here, "../../../apps/www");
const cache = join(here, "../.cache/mangacn/text");
const get = (path) => fetchText(`${RAW}/${path}`, cache);
const curation = JSON.parse(readFileSync(join(here, "mangacn.curation.json"), "utf8"));
const LISTED = curation.listed;
const PARTS = new Set(curation.parts);
const HOMEPAGE = JSON.parse(readFileSync(join(www, "registry.json"), "utf8")).homepage;
/** shadcn base items the kept wrappers dress, and Dahomey's equivalent. */
const DAHOMEY_BASE = { button: "button", badge: "badge" };

/** Class names: ink flats and ink lines on Dahomey's foreground, paper on its background. */
export function mapClasses(code) {
  return mapTokens(code)
    .replace(/(?<![\w-])((?:[\w-]+:)*)(text|bg|border|outline|ring|fill|stroke|decoration|divide)-primary-foreground(?![\w-])/g, "$1$2-background")
    .replace(/(?<![\w-])((?:[\w-]+:)*)(text|bg|border|outline|ring|fill|stroke|decoration|divide)-primary(?![\w-])/g, "$1$2-foreground")
    .replace(/(?<![\w-])((?:[\w-]+:)*)(border|divide|outline)-(border|input)(?![\w-])/g, "$1$2-foreground")
    // mangacn's destructive is its accent (the one colour of the kit): the theme's primary here.
    .replace(/(?<![\w-])((?:[\w-]+:)*)(text|bg|border|outline|ring|fill|stroke|decoration)-destructive(?![\w-])/g, "$1$2-accent-ink")
    .replace(/var\(--destructive\)/g, "var(--mg-accent)")
    // Dahomey's dark mode is [data-theme=dark], not .dark.
    .replace(/\[\.dark_&\]/g, "[[data-theme=dark]_&]");
}

/** Sample people and places in copy become neutral ones (curation.people). */
const neutral = (code) => Object.entries(curation.people ?? {}).reduce((out, [from, to]) => out.split(from).join(to), code);

// ------------------------------------------------------------------ the demo series (pictures)

/** Copies the Mapless pictures the previews use (pinned commit) into public/demo-media/mangacn/. */
async function copyArt(sizes) {
  const dir = join(www, "public/demo-media/mangacn");
  mkdirSync(dir, { recursive: true });
  const artCache = join(here, "../.cache/mangacn/art");
  mkdirSync(artCache, { recursive: true });
  for (const [name, { widths }] of Object.entries(sizes)) {
    for (const w of widths) {
      const file = `${name}-${w}.webp`;
      const cached = join(artCache, file);
      if (!existsSync(cached)) {
        const res = await fetch(`${RAW}/site/public/art/${file}`);
        if (!res.ok) throw new Error(`mangacn art ${file}: ${res.status}`);
        writeFileSync(cached, Buffer.from(await res.arrayBuffer()));
      }
      copyFileSync(cached, join(dir, file));
    }
  }
}

/** site/src/mapless.tsx for the previews: pictures served from /demo-media/mangacn/, sizes inlined. */
function maplessKit(code, sizes) {
  return code
    .replace(/import type \{ ImgHTMLAttributes \} from "react"\nimport sizes from "\.\/mapless-art\.json"/, `import type { ImgHTMLAttributes } from "react"\n\nconst sizes = ${JSON.stringify(sizes, null, 2)} as const`)
    .replace(/const BASE = import\.meta\.env\.BASE_URL/, 'const BASE = "/demo-media/mangacn/"')
    .replace(/\$\{BASE\}art\//g, "${BASE}");
}

// ------------------------------------------------------------------ the source

const SHOWCASE_ONLY = /^\.\.\/(registry|state-grid|force-inside|playground|router|brands|copy|pages\/)|^\.\/font-sample/;

export default {
  id: "mangacn",
  prefix: "mangacn",
  name: "mangacn",
  homepage: "https://mangacn.romain-sonnet.fr",
  registryUrl: `${RAW}/registry.json`,
  namespace: "Romcharted/mangacn",
  updatedAt: "2026-12-08",
  licence: {
    spdx: "MIT",
    copyright: "Copyright (c) 2026 Romcharted",
    url: `${REPO}/blob/${SHA}/LICENSE`,
    thirdParty: [
      `- Source: https://mangacn.romain-sonnet.fr, mangacn by Romcharted (shadcn registry; repository ${REPO}, commit ${SHA}).`,
      "- Licence: MIT, LICENSE file of the repository (« MIT License  Copyright (c) 2026 Romcharted »).",
      "- Used in: `registry/dahomey/mangacn/`, installed into `components/dahomey/mangacn/`: the manga pieces (signature/), the story landing block, the kit's gestures, its Button, Badge and Spinner wrappers, and its stylesheet `styles/mangacn.css` (imported by the site's globals.css).",
      "- Changes: Dahomey paths; ink drawn with --foreground, paper with --background, the accent with the theme's --primary; the stylesheet no longer repaints shadcn's tokens, the body font, dialog overlays or every animation; lettering and sound effects use Geist (the kit's SIL OFL faces Patrick Hand SC, Dela Gothic One and Atkinson Hyperlegible Next are not shipped).",
      "- Demo pictures: « Mapless », the showcase's own demo series, AI-generated for the mangacn repository (invented characters; credits in site/public/art/CREDITS.md of the repository), copied unchanged to `public/demo-media/mangacn/`. The registry items ship no picture.",
      "",
      'MIT License. Copyright (c) 2026 Romcharted. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.',
    ].join("\n"),
  },
  theme: false,
  page: {
    route: "mangacn",
    title: "mangacn",
    section: "composants",
    icon: "mangacn",
    lead: "l'interface dessinée comme un manga : encre et papier, trames, lignes de vitesse, bulles, onomatopées et mouvements par images. Encre, papier et accent suivent les couleurs du thème.",
  },
  preview: {
    size: "md",
    interactive: true,
    categoryWidth: curation.categoryWidth,
    categorySize: curation.categorySize,
    categoryFrame: curation.categoryFrame,
  },
  categories: curation.categories,
  category: (item) => LISTED[item.name] ?? "effets",
  title: (item) => curation.fr?.[item.name]?.[0] ?? item.title ?? item.name,
  rel: (file) => file.path.replace(/^registry\/manga\//, "").replace(/^src\//, ""),
  describe: (d) => d,
  externals: { cn: "@/lib/utils", "@/components/dahomey/button": "@/components/dahomey/button", "@/components/dahomey/badge": "@/components/dahomey/badge" },

  async loadIndex() {
    const registry = JSON.parse(await get("registry.json"));
    const items = [];
    for (const entry of registry.items) {
      if (!LISTED[entry.name] && !PARTS.has(entry.name)) {
        items.push({ name: entry.name, files: [] });
        continue;
      }
      const files = [];
      if (entry.name === "base") {
        const css = dahomeyMangaCss(await get("registry/manga/base/mangacn.css"));
        files.push({ path: "styles/mangacn.css", type: "registry:file", target: "@components/mangacn/styles/mangacn.css", content: css });
      }
      for (const f of entry.files ?? []) files.push({ path: f.path, type: f.type === "registry:lib" ? "registry:lib" : "registry:ui", target: f.target?.replace(/^@ui\//, "@components/ui/"), content: await get(f.path) });
      items.push({
        name: entry.name,
        title: entry.title ?? entry.name,
        description: curation.fr?.[entry.name]?.[1] ?? entry.description ?? "",
        type: entry.type === "registry:block" ? "registry:block" : entry.type === "registry:lib" ? "registry:lib" : "registry:ui",
        dependencies: [...new Set((entry.dependencies ?? []).filter((d) => d !== "cn").map((d) => d.replace(/@\^?[\d.]+$/, "")))],
        // The shadcn Button and Badge the wrappers dress are Dahomey's (same API); fonts are not shipped.
        registryDependencies: (entry.registryDependencies ?? []).filter((d) => !/\/font-[a-z]+$/.test(d)).map((d) => (DAHOMEY_BASE[d] ? `${HOMEPAGE}/r/${DAHOMEY_BASE[d]}.json` : d)),
        files,
        ...(entry.name === "base" ? { docs: 'Import it once in your Tailwind entry file, after `@import "tailwindcss";`: `@import "../components/dahomey/mangacn/styles/mangacn.css";` (adjust the path to your stylesheet).' } : {}),
      });
    }
    const sizes = JSON.parse(await get("site/src/mapless-art.json"));
    await copyArt(sizes);
    this._sizes = sizes;
    return { items };
  },

  skip(entry) {
    if (LISTED[entry.name] || PARTS.has(entry.name)) return null;
    const why = curation.exclude?.[entry.name];
    if (why) return `${curation.excludeReasons[why[0]] ?? why[0]}${why[1] ? `: ${why[1]}` : ""}`;
    return "not listed";
  },
  listed: (item) => Boolean(LISTED[item.name]),

  transformSource: (code) => neutral(code).replace(/(["'])@\/components\/ui\/(button|badge)\1/g, (_, q, n) => `${q}@/components/dahomey/${DAHOMEY_BASE[n]}${q}`),
  transformFile: (code, { item, rel }) => {
    let out = rel.endsWith(".css") ? code : mapClasses(code);
    for (const [from, to] of curation.filePatches?.[rel] ?? []) {
      if (!out.includes(from)) throw new Error(`mangacn ${rel}: patch no longer applies (${from.slice(0, 60)}…)`);
      out = out.split(from).join(to);
    }
    return item ? out : out;
  },

  // The site's preview: the showcase's Preview of the piece (or the example named in curation.demoEntry).
  async demo(item) {
    const src = await get(`site/src/demos/${item.name}.tsx`).catch(() => null);
    if (!src) return null;
    let source = neutral(src);
    for (const [from, to] of curation.demoSourcePatches?.[item.name] ?? []) {
      if (!source.includes(from)) throw new Error(`mangacn demo source ${item.name}: patch no longer applies (${from.slice(0, 60)}…)`);
      source = source.split(from).join(to);
    }
    const r = extractPreview(source, {
      entry: curation.demoEntry?.[item.name] ?? "Preview",
      dropModules: (s) => SHOWCASE_ONLY.test(s),
      mapModule: (s) => s.replace(/^@registry\//, "@/registry/").replace(/^\.\.\/mapless$/, "./mapless").replace(/^\.\/reader-(art|json)$/, "./reader-$1").replace(/^@\/components\/ui\/manga\//, "@/registry/manga/ui/").replace(/^@\/components\/manga\//, "@/registry/manga/signature/"),
    });
    if (!r?.code) throw new Error(`no preview (${r?.missing?.join(", ") ?? "no Preview"})`);
    let code = r.code;
    for (const [from, to] of curation.demoPatches?.[item.name] ?? []) {
      if (!code.includes(from)) throw new Error(`mangacn demo ${item.name}: patch no longer applies (${from.slice(0, 60)}…)`);
      code = code.split(from).join(to);
    }
    return { code, origin: "registry/manga/__demo__/x.tsx" };
  },
  transformDemo: (code) => mapClasses(code),
  async demoFiles() {
    const sizes = this._sizes ?? JSON.parse(await get("site/src/mapless-art.json"));
    const kit = maplessKit(neutral(await get("site/src/mapless.tsx")), sizes);
    const readerArt = neutral(await get("site/src/demos/reader-art.ts")).replace(/from "\.\.\/mapless"/g, 'from "./mapless"');
    const readerJson = neutral(await get("site/src/demos/reader-json.ts")).replace(/from "\.\.\/mapless"/g, 'from "./mapless"');
    const reg = (code) => code.replace(/(["'])@registry\/manga\//g, "$1@/registry/dahomey/mangacn/");
    return { "mapless.tsx": mapClasses(kit), "reader-art.tsx": reg(readerArt), "reader-json.tsx": reg(readerJson) };
  },

  reportNotes: [
    `Read at commit ${SHA} of ${REPO} (registry.json, the files it lists, site/src/demos for the previews).`,
    "Kept: the manga pieces and the story landing block; the restyled shadcn primitives are Dahomey primitives already, and most need shadcn components the site does not ship.",
    "Stylesheet rewritten onto Dahomey tokens (mangacn-css.mjs); OFL faces not added (Geist).",
    "Preview pictures: the showcase's AI-generated « Mapless » series, copied to public/demo-media/mangacn/.",
  ],
};
