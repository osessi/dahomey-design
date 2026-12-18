// BJORK UI (https://ui.isaiahbjork.com): an MIT shadcn registry of 188 items (charts, AI
// pieces, cards, tables, text motion, HUD, galleries, controls, blocks, primitives).
//
// - Licence: MIT, LICENSE of the repository github.com/isaiahbjork/ui (« MIT License  Copyright (c)
//   2026 Isaiah Bjork »), pinned below. The site has no paid tier.
// - Every item is read at the pinned commit: its files from public/r/<name>.json (the registry the
//   site serves), its scene from the demo page the site shows (app/<collection>/<slug>/page.tsx).
//   The page's gallery chrome (option panels, code tabs, capture frames) is replaced by a small kit
//   that renders the scene alone (previews/demo-shell.tsx); everything the scene shows is BJORK's own.
// - BJORK's tokens (--bjork-*) are defined from Dahomey's (tokens.ts): the components keep their
//   names, the values follow Dahomey's surfaces, text and --primary in all ten themes. Canvas and
//   WebGL colours read the same tokens at run time (_core/palette.ts). Shadows go, radii stop at 12.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, posix } from "node:path";
import { fileURLToPath } from "node:url";
import { renderFor, swapPictures } from "../lib/demo-media.mjs";
import { fetchText } from "../lib/fetch.mjs";
import { mapTheme } from "../lib/theme.mjs";
import { ROSETTE_KIT, rosettes } from "../lib/rosette.mjs";
import { bjorkCss, cssText, dahomeyCardTokens, mapBjorkLiterals, neutralPeople, dahomeyPalette, dahomeySurface, demoShell, haptics, themeHook } from "./bjork-kit.mjs";
import { flattenGradients, flattenSvgGradients, keepNeutrals, mapShapes } from "./beui.mjs";

const SHA = "c49285c9694bc25175183ee4dbeaedf5aba1644e";
const REPO = "https://github.com/isaiahbjork/ui";
const RAW = `https://raw.githubusercontent.com/isaiahbjork/ui/${SHA}`;
const here = dirname(fileURLToPath(import.meta.url));
const cache = join(here, "../.cache/bjork/text");
const curation = JSON.parse(readFileSync(join(here, "bjork.curation.json"), "utf8"));

// ------------------------------------------------------------------ code transforms

/** BJORK's display font and its own type helpers become Dahomey's Geist. */
const mapFonts = (code) => code.replace(/(?<![\w-])font-bjork-(?:alpha|display)(?![\w-])/g, "font-sans");

/** Radii stop at 12px (rounded-[14px] → rounded-[12px]); pills and circles stay. */
export function capRadii(code) {
  return code
    .replace(/(?<![\w-])((?:[\w-]+:)*rounded(?:-[trblse]{1,2})?)-\[(\d+(?:\.\d+)?)px\]/g, (whole, util, px) => (Number(px) > 12 && Number(px) < 100 ? `${util}-[12px]` : whole))
    .replace(/(\bborderRadius\s*:\s*)(\d+(?:\.\d+)?)(?=\s*[,}\n])/g, (whole, head, px) => (Number(px) > 12 && Number(px) < 100 ? `${head}12` : whole));
}

/** BJORK's shadow tokens (raised surfaces, menus, inset fields) are not drawn. */
export function dropShadows(code) {
  return code
    .replace(/(?<![\w-])!?(?:[\w-]+:)*!?shadow-\[var\(--bjork-(?:shadow-[\w-]+|raised-shadow)\)\]/g, "")
    .replace(/(\bboxShadow\s*:\s*)(["'`])var\(--bjork-(?:shadow-[\w-]+|raised-shadow)\)\2/g, '$1"none"');
}

/** Inline shadows (raised buttons, coloured glows) are not drawn: any `…Shadow: "…"` value becomes none. */
export function dropInlineShadows(code) {
  return code.replace(/(\b(?:box|text|hover|raised|drop)?[sS]hadow\s*:\s*)(["'`])(?:(?!\2)[\s\S])*?\2(?!\s*\|)/g, (whole, head) => (/\|\s*$/.test(head) ? whole : `${head}"none"`));
}

/** Imports the page's gallery chrome by: the kit stands in for it. */
const SHELL_SPECS = ["@/components/bjork-ui/component-demo-shell", "@/lib/bjork-gallery", "@/components/marketing-block-demo", "../app-block-frame", "@/lib/component-metadata"];

/** Rewrites that make BJORK's code run on Dahomey's packages. */
function packages(code) {
  return literalMotion(code)
    .replace(/(["'])framer-motion\1/g, '"motion/react"')
    .replace(/(["'])next-themes\1/g, '"@/components/bjork-ui/_core/dahomey-theme"')
    .replace(/(["'])web-haptics(?:\/react)?\1/g, '"@/components/bjork-ui/_core/haptics"');
}

/**
 * framer-motion's old types took `type: "spring"` and `ease: [0.2, 0, 0, 1]` from plain objects; motion's
 * Variants want the literal types: the values are marked `as const`, nothing else changes.
 */
export function literalMotion(code) {
  if (!/(?:framer-motion|motion\/react)/.test(code)) return code;
  // Type declarations (`type X = { type: "spring" }`) keep their literal types as written.
  return code.split("\n").map((line) => (/^\s*(?:export\s+)?(?:type|interface)\s+\w|^\s*\w+\??:\s*"[^"]+"(?:\s*\|\s*"[^"]+")*;\s*$/.test(line) ? line : line
    .replace(/(\btype:\s*)("(?:spring|tween|inertia|keyframes|decay)")(?!\s*as\b)/g, "$1$2 as const")
    .replace(/(\bease:\s*)(\[[\d.,\s-]+\]|"(?:linear|easeIn|easeOut|easeInOut|circIn|circOut|circInOut|backIn|backOut|backInOut|anticipate)")(?!\s*as\b)/g, "$1$2 as const")
    .replace(/(\brepeatType:\s*)("(?:loop|reverse|mirror)")(?!\s*as\b)/g, "$1$2 as const"))).join("\n");
}

/** Copy such as « #842 » is not a colour. */
const holdNumbers = (code) => code.replace(/#(\d{3,8})(?![0-9a-zA-Z_-])/g, (whole, digits) => (/^0+$/.test(digits) ? whole : `HASHNUM${digits}HASHNUM`));
const releaseNumbers = (code) => code.replace(/HASHNUM(\d+)HASHNUM/g, "#$1");

const usedPatches = new Set();
/** Patches that matched nothing (the source changed): checked once the import is done. */
export const unusedPatches = () => Object.entries(curation.patches ?? {}).flatMap(([name, list]) => list.map(([from]) => `${name}:${from}`)).filter((k) => !usedPatches.has(k) && !curation.exclude?.[k.split(":")[0]]);

/** The house style on one file. */
/** Files BJORK copied from other MIT libraries keep their origin in a comment under the notice. */
const ORIGIN = {
  "components/ui/hyper-text.tsx": "HyperText from Magic UI (https://magicui.design), MIT, Copyright (c) 2023 Magic UI",
};
const originOf = (rel) => ORIGIN[rel] ?? (rel.startsWith("components/ui/") ? "shadcn/ui (https://ui.shadcn.com), MIT, Copyright (c) 2023 shadcn" : null);

export function themeFile(code, { name, rel }) {
  const origin = originOf(rel);
  if (origin) code = `// Originally ${origin}; shipped by BJORK UI.\n${code}`;
  if (rel === "_core/palette.ts") return dahomeyPalette;
  if (rel === "_core/surface.ts") return dahomeySurface(code);
  if (rel === "cards/card-kit.tsx") code = dahomeyCardTokens(code);
  let out = mapBjorkLiterals(dropInlineShadows(dropShadows(capRadii(mapFonts(mapShapes(code))))));
  if (!curation.keepGradients?.includes(name)) out = flattenSvgGradients(flattenGradients(out));
  const keep = curation.keepColours?.includes(name) || curation.keepColoursFiles?.includes(rel);
  out = holdNumbers(out);
  if (!keep) out = keepNeutrals(out, (c) => mapTheme(c, { scheme: "dark", file: rel }));
  out = releaseNumbers(out);
  // Stock photos and BJORK's demo plates become Dahomey renders; stock videos keep their items out (skip).
  out = swapPictures(out).replace(/(["'`])\/images\/[^"'`\s]+\.(?:webp|png|jpe?g|avif)\1/g, (whole, q) => `${q}${renderFor(whole)}${q}`);
  out = neutralPeople(out);
  out = out.replace(/<main(?=[\s>])/g, "<section").replace(/<\/main>/g, "</section>");
  // An item's patches go through each of its files (the sample lives in the component or its scene).
  for (const [from, to] of curation.patches?.[name] ?? []) {
    if (out.includes(from)) usedPatches.add(`${name}:${from}`);
    out = out.split(from).join(to);
  }
  for (const [from, to] of curation.filePatches?.[rel] ?? []) {
    if (!out.includes(from)) throw new Error(`bjork patch for ${rel} no longer applies: ${from.slice(0, 60)}`);
    out = out.split(from).join(to);
  }
  return out;
}

// ------------------------------------------------------------------ files and scenes

/** The specifiers a file imports (not the ones inside code samples written as strings). */
function importsOf(code) {
  const live = code.replace(/(["'`])(?:(?!\1)[^\\\n]|\\.)*\1/g, (s) => (/^["']/.test(s) && s.length < 200 && !/\s/.test(s.slice(1, -1)) ? s : '""'));
  return [...live.matchAll(/(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)(["'])([^"']+)\1/g)].map((m) => m[2]);
}

/** Where a specifier points, as a repository path without extension, or null for a package. */
function target(spec, from) {
  if (spec.startsWith("@/")) return spec.slice(2);
  if (spec.startsWith(".")) return posix.normalize(posix.join(posix.dirname(from), spec));
  return null;
}

/** `import { BjorkButton, BjorkCard } from "@/components/bjork-ui/primitives"` → one import per primitive file. */
async function splitBarrel(code, read) {
  const BARREL = "@/components/bjork-ui/primitives";
  if (!code.includes(`"${BARREL}"`)) return code;
  const barrel = (await read("components/bjork-ui/primitives/index.ts")).content;
  const owner = new Map();
  for (const m of barrel.matchAll(/export\s+(\*|\{[^}]*\})\s+from\s+"\.\/([\w-]+)"/g)) {
    const file = m[2];
    const names = m[1] === "*" ? [...(await read(`components/bjork-ui/primitives/${file}.tsx`)).content.matchAll(/export\s+(?:declare\s+)?(?:async\s+)?(?:function|const|class|type|interface|enum)\s+(\w+)/g)].map((x) => x[1]) : m[1].slice(1, -1).split(",").map((n) => n.trim().replace(/^type\s+/, "")).filter(Boolean);
    for (const n of names) owner.set(n, file);
  }
  return code.replace(new RegExp(`import\\s*(type\\s*)?\\{([^}]*)\\}\\s*from\\s*"${BARREL}";?`, "g"), (whole, typeOnly, list) => {
    const byFile = new Map();
    for (const raw of list.split(",").map((n) => n.trim()).filter(Boolean)) {
      const name = raw.replace(/^type\s+/, "").split(/\s+as\s+/)[0];
      const file = owner.get(name);
      if (!file) throw new Error(`bjork: ${name} is not exported by the primitives barrel`);
      byFile.set(file, [...(byFile.get(file) ?? []), raw]);
    }
    return [...byFile].map(([file, names]) => `import ${typeOnly ?? ""}{ ${names.join(", ")} } from "${BARREL}/${file}";`).join("\n");
  });
}

const KIT = [
  { path: "components/bjork-ui/previews/demo-shell.tsx", content: demoShell },
  { path: "components/bjork-ui/_core/dahomey-theme.ts", content: themeHook },
  { path: "components/bjork-ui/_core/haptics.ts", content: haptics },
];

const categoryOf = (item) => curation.category[item.name] ?? curation.collection[item.collection] ?? "interactions";

// ------------------------------------------------------------------ the source

export default {
  id: "bjork",
  prefix: "bjork",
  name: "BJORK UI",
  homepage: "https://ui.isaiahbjork.com",
  registryUrl: "https://ui.isaiahbjork.com/registry.json",
  sourceUrls: ["https://ui.isaiahbjork.com/r/", "https://ui.isaiahbjork.com/"],
  updatedAt: "2026-12-07",
  licence: {
    spdx: "MIT",
    copyright: "Copyright (c) 2026 Isaiah Bjork",
    url: `${REPO}/blob/${SHA}/LICENSE`,
    thirdParty: [
      `- Source: https://ui.isaiahbjork.com, BJORK UI (registry https://ui.isaiahbjork.com/registry.json; repository ${REPO}, commit ${SHA}).`,
      "- Licence: MIT, LICENSE file of the repository (« MIT License  Copyright (c) 2026 Isaiah Bjork »). The site has no paid tier.",
      "- Files BJORK UI itself copied keep their origin: `components/ui/select.tsx` and `components/ui/avatar.tsx` are shadcn/ui (MIT, Copyright (c) 2023 shadcn), `components/ui/hyper-text.tsx` is Magic UI's HyperText (MIT, Copyright (c) 2023 Magic UI).",
      "- Used in: `registry/dahomey/bjork/`, installed into `components/dahomey/bjork/`; each item with the demo scene ui.isaiahbjork.com shows for it (`previews/…`), which is also the site's preview.",
      "- Changes: Dahomey paths; BJORK's `--bjork-*` tokens defined from Dahomey's (surfaces, text, --primary), canvas colours read from them at run time; `framer-motion` reads `motion/react`, `next-themes` reads Dahomey's mode, `web-haptics` becomes a `navigator.vibrate` call; radii up to 12px, no shadows, glows or blurred backdrops, gradient fills made flat, the BJORK Grotesk font replaced by Geist, stock photos replaced by Dahomey renders, sample names and brands made neutral.",
      "",
      'MIT License. Copyright (c) 2026 Isaiah Bjork. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.',
    ].join("\n"),
  },
  theme: false,
  page: {
    route: "bjork",
    title: "BJORK UI",
    section: "composants",
    icon: "bjork",
    lead: "graphiques d'analyse, pièces d'interface IA, cartes et tableaux d'application, textes animés, contrôles tactiles et blocs, chacun avec la scène d'exemple de BJORK UI.",
  },
  preview: {
    size: "md",
    interactive: true,
    categorySize: curation.categorySize,
    categoryWidth: curation.categoryWidth,
    categoryFrame: curation.categoryFrame,
  },
  categories: curation.categories,
  category: categoryOf,
  rel: (file) => file.path.replace(/^components\/bjork-ui\//, ""),
  title: (item) => curation.fr?.[item.name]?.[0] ?? item.title,
  describe: (d) => d,
  exclude: curation.exclude ?? {},

  async loadIndex({ fetcher }) {
    // The site's copy of the stylesheet every item ships (tokens, range thumb, layered buttons).
    const css = `/*\n * BJORK UI tokens and shared styles (each bjork-* item ships them in its css), from BJORK UI (https://ui.isaiahbjork.com).\n * Copyright (c) 2026 Isaiah Bjork. MIT licence. Generated by scripts/import-registry/sources/bjork.mjs. See THIRD_PARTY.md.\n */\n${cssText()}\n`;
    const cssFile = join(here, "../../../apps/www/styles/bjork.css");
    if (!existsSync(cssFile) || readFileSync(cssFile, "utf8") !== css) writeFileSync(cssFile, css);
    const registry = await fetcher.getJson(`${RAW}/registry.json`);
    const pool = new Map(KIT.map((k) => [k.path, { path: k.path, type: "registry:component", content: k.content }]));
    /** A repository file the scenes import, read at the pinned commit. */
    const read = async (path) => {
      if (pool.has(path)) return pool.get(path);
      // A helper next to a demo page (app/charts/_demo/controls.tsx) ships under previews/.
      const from = path.startsWith("components/bjork-ui/previews/") ? `app/${path.slice("components/bjork-ui/previews/".length)}` : path;
      try {
        const file = { path, type: path.startsWith("lib/") ? "registry:lib" : "registry:component", content: await fetchText(`${RAW}/${from}`, cache) };
        pool.set(path, file);
        return file;
      } catch {
        return null;
      }
    };
    const resolve = async (spec, from) => {
      const base = target(spec, from);
      if (!base) return null;
      for (const p of [`${base}.tsx`, `${base}.ts`, `${base}/index.tsx`, `${base}/index.ts`]) {
        const hit = pool.get(p) ?? (await read(p));
        if (hit) return hit;
      }
      return null;
    };

    const items = [];
    for (const entry of registry.items) {
      if (curation.exclude?.[entry.name]) {
        items.push({ name: entry.name, title: entry.title, files: [] });
        continue;
      }
      const item = await fetcher.getJson(`${RAW}/public/r/${entry.name}.json`);
      for (const f of item.files) if (!pool.has(f.path)) pool.set(f.path, { ...f });
      const files = item.files.filter((f) => f.path !== "lib/utils.ts").map((f) => pool.get(f.path));
      const [collection, slug] = new URL(entry.homepage).pathname.split("/").filter(Boolean);
      // The scene the site shows: the demo page of the item, its gallery chrome swapped for the kit.
      const pagePath = curation.page?.[entry.name] ?? `app/${collection}/${slug}/page.tsx`;
      const page = await read(pagePath);
      let demo = null;
      if (page) {
        const scenePath = `components/bjork-ui/previews/${collection}/${slug}.tsx`;
        let content = page.content;
        for (const spec of SHELL_SPECS) content = content.split(`"${spec}"`).join('"@/components/bjork-ui/previews/demo-shell"');
        // The primitives barrel pulls every primitive (calendar, toaster…): import each name from its own file.
        content = await splitBarrel(content, read);
        // Imports relative to the page (../_demo/controls) read from the page's folder.
        content = content.replace(/(["'])\.\.\/(_demo\/[\w-]+)\1/g, `"@/components/bjork-ui/previews/${collection}/$2"`);
        demo = { path: scenePath, type: "registry:component", content };
        pool.set(scenePath, demo);
      }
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
      // The kit files the item's own code needs (next-themes and web-haptics stand-ins).
      for (const file of [...files]) {
        for (const spec of importsOf(packages(file.content))) {
          const hit = spec.startsWith("@/components/bjork-ui/_core/") ? pool.get(`${spec.slice(2)}.ts`) : null;
          if (hit && !files.includes(hit)) files.push(hit);
        }
      }
      const code = files.map((f) => f.content).join("\n");
      const packagesUsed = new Set();
      for (const spec of importsOf(packages(code))) {
        if (spec.startsWith("@/") || spec.startsWith(".") || spec === "react" || spec === "react-dom" || spec.startsWith("next/")) continue;
        packagesUsed.add(spec.startsWith("@") ? spec.split("/").slice(0, 2).join("/") : spec.split("/")[0]);
      }
      items.push({
        name: entry.name,
        title: entry.title,
        description: curation.fr?.[entry.name]?.[1] ?? entry.description,
        collection,
        type: entry.type,
        dependencies: [...packagesUsed].sort(),
        demoPath: demo?.path ?? null,
        // The item's stylesheet (range thumbs, layered buttons) in Dahomey's flat style.
        css: bjorkCss,
        files: files.map((f) => ({ path: f.path, type: f.type === "registry:block" ? "registry:component" : f.type === "registry:lib" ? "registry:lib" : "registry:component", content: f.content })),
      });
    }
    return { items };
  },

  skipItem(item) {
    const code = item.files.map((f) => f.content).join("\n");
    if (/["'`]\/videos\/[^"'`]+\.(?:mp4|webm|mov)/.test(code)) return "plays a stock video, with no Dahomey stand-in";
    return null;
  },

  // A check mark is Dahomey's rosette: lucide's check icons become the kit's Rosette (same props).
  transformSource: (code) => rosettes(packages(code)).code,
  extraFiles: [{ rel: "kit/rosette.tsx", title: "Rosette (Dahomey)", content: ROSETTE_KIT, addTo: (item) => item.files.some((f) => rosettes(f.content ?? "").used) }],
  transformFile: (code, { item, rel }) => (item ? themeFile(code, { name: item.name, rel }) : code),

  // The site's preview is the scene the item installs with.
  async demo(item) {
    if (!item.demoPath) return null;
    const spec = `@/${item.demoPath.replace(/\.tsx$/, "")}`;
    // A scene that fills its parent gets the box BJORK's stage gave it: a width, or [width, height].
    const box = curation.previewWidth?.[item.name];
    if (!box) return `import Scene from "${spec}";\n\nexport default Scene;\n`;
    const [width, height] = Array.isArray(box) ? box : [box, null];
    const style = `{ width: ${JSON.stringify(width)}, maxWidth: "100%"${height ? `, height: ${height}, display: "flex"` : ""} }`;
    return `import Scene from "${spec}";\n\nexport default function Preview() {\n  return (\n    <div style={${style}}>\n      <Scene />\n    </div>\n  );\n}\n`;
  },

  reportNotes: [
    `Read at commit ${SHA} of ${REPO}: each item's files (public/r/<name>.json, what the site's registry serves) and its demo page (app/<collection>/<slug>/page.tsx).`,
    "The demo pages' gallery chrome (option panels, code tabs, capture frames, the gallery index) is replaced by previews/demo-shell.tsx, which renders the scene alone with its default state.",
    "BJORK's --bjork-* tokens are defined from Dahomey's (item cssVars, and styles/bjork.css for the site); canvas colours read them at run time (_core/palette.ts). Shadow tokens are none, radii stop at 12px, BJORK Grotesk becomes Geist.",
    "framer-motion → motion/react; next-themes → _core/dahomey-theme.ts (Dahomey's data-theme); web-haptics → _core/haptics.ts (navigator.vibrate).",
  ],
};
