// Glint UI: 369 components with their demos. Components marked with a credit keep another
// library's licence and are left out, whatever that licence is.
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { fetchText } from "../lib/fetch.mjs";

const SHA = "10dc2f1dca1b19ee1a355b02c50ce09bd7c5eb85";
const RAW = `https://raw.githubusercontent.com/gabbygab18/glint-ui/${SHA}`;
const cache = join(dirname(fileURLToPath(import.meta.url)), "../.cache/glint/repo");
const metas = new Map(); // name → { category, credit }

async function metaOf(name) {
  if (!metas.has(name)) {
    const text = await fetchText(`${RAW}/src/registry/items/${name}/meta.ts`, cache);
    metas.set(name, {
      category: text.match(/category:\s*"([\w-]+)"/)?.[1] ?? "components",
      credit: /\bcredit\s*:/.test(text) ? (text.match(/credit:\s*\{\s*label:\s*"([^"]+)"/)?.[1] ?? "credited") : null,
      defaults: propDefaults(text),
    });
  }
  return metas.get(name);
}

/**
 * The kit's sample images came from picsum.photos (Unsplash photographs, not free to redistribute).
 * They become Dahomey's own media: CC0 photographs and product shots of Dahomey's 3D objects for
 * pictures, Dahomey's 3D bots for small square ones (avatars). See THIRD_PARTY.md.
 */
function swapDemoImages(kit) {
  const re = /export const demoImages = \(count: number, w = 600, h = 800\) =>\n  Array\.from\(\{ length: count \}, \(_, i\) => `https:\/\/picsum\.photos\/seed\/glint-\$\{i \+ 1\}\/\$\{w\}\/\$\{h\}`\);/;
  if (!re.test(kit)) throw new Error("glint demo-kit: demoImages changed, look again");
  return kit.replace(
    /\/\*\* Stable remote sample images[^\n]*\n/,
    "/** Sample images: Dahomey's demo media (CC0 photographs, renders of Dahomey's 3D objects and bots). */\n",
  ).replace(re, `const LANDSCAPE = ${JSON.stringify(DEMO_MEDIA.landscape)};
const PORTRAIT = ${JSON.stringify(DEMO_MEDIA.portrait)};
const FACES = ${JSON.stringify(DEMO_MEDIA.faces)};
const media = (name: string) => \`/demo-media/\${name}.webp\`;

export const demoImages = (count: number, w = 600, h = 800) => {
  // Small squares are faces; tall frames take the portrait set first, wide ones the landscapes.
  const list = Math.max(w, h) <= 240 && Math.abs(w - h) < 40 ? FACES : h > w ? [...PORTRAIT, ...LANDSCAPE] : [...LANDSCAPE, ...PORTRAIT];
  return Array.from({ length: count }, (_, i) => media(list[i % list.length]));
};`);
}

const DEMO_MEDIA = {
  landscape: ["photos/ganvie-maison", "photos/kente-tafi", "photos/ouidah-fresque", "photos/ganvie-pirogue", "photos/cotonou-plage", "photos/kente-variete", "photos/ganvie-restaurant", "photos/cotonou-fleurs", "photos/ouidah-tata", "photos/kente-metier", "photos/ganvie-mangrove", "photos/kente-bandes", "photos/ganvie-lac", "photos/ouidah-boutique"],
  portrait: ["produits/djembe", "photos/kente-motifs", "produits/kora", "photos/pervenche", "produits/mask", "photos/kente-palmier", "produits/calabash", "photos/abomey-bougainvillier", "produits/stool", "produits/jar", "produits/headphones", "produits/camera", "produits/cowrie", "produits/watch", "produits/speaker", "produits/plant", "produits/bell", "produits/cup", "produits/trophy", "produits/gift"],
  faces: ["avatars/bot-orb", "avatars/bot-capsule", "avatars/bot-cube", "avatars/bot-android", "avatars/bot-blob", "avatars/bot-drone", "avatars/bot-kinetic", "avatars/bot-monitor"],
};

/**
 * The defaults of the docs' playground controls (meta.ts `props`). Glint's demos take their
 * text and settings from those controls (`text=""` in the demo itself): without them a
 * preview renders empty. Colour defaults are left to the component (they are literal colours).
 */
function propDefaults(meta) {
  const out = {};
  for (const m of meta.matchAll(/\{\s*name:\s*"(\w+)",\s*type:\s*"(string|number|boolean|select)"[^{}]*?default:\s*("(?:[^"\\]|\\.)*"|-?[\d.]+|true|false)/g)) {
    out[m[1]] = JSON.parse(m[3]);
  }
  return out;
}

const ASCII = ["ascii-text", "glyph-storm", "glyph-hover", "glyph-spill"];

export default {
  id: "glint",
  prefix: "glint",
  name: "Glint UI",
  homepage: "https://glintui.vercel.app",
  registryUrl: "https://glintui.vercel.app/r/registry.json",
  itemUrl: (name) => `https://glintui.vercel.app/r/${name}.json`,
  namespace: "@glint",
  sourceUrls: ["https://glintui.vercel.app/r/"],
  licence: {
    spdx: "MIT",
    copyright: "Copyright (c) 2026 gabbygab18 (Glint UI)",
    url: "https://github.com/gabbygab18/glint-ui",
    thirdParty: [
      `- Source: https://glintui.vercel.app/components (repository https://github.com/gabbygab18/glint-ui, commit ${SHA.slice(0, 7)}).`,
      "- Licence: MIT. « All code here is original and MIT licensed, except components marked with a credit, which keep their original license. » Every component with a `credit` in its meta.ts is left out.",
      "- Used in: `registry/dahomey/glint/`, installed into `components/dahomey/glint/`; demos in `components/imported/demos/glint/` (site previews only).",
      "- Changes: Dahomey paths and colour tokens.",
      "",
      "MIT License. Copyright (c) 2026 gabbygab18. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the \"Software\"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED \"AS IS\", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.",
    ].join("\n"),
  },
  scheme: "light",
  page: {
    route: "glint",
    title: "Glint",
    section: "composants",
    icon: "glint",
    lead: "composants animés : texte, fonds, boutons, micro-interactions, primitives et widgets. Code original, sans dépendance cachée.",
  },
  // Backgrounds fill their container: a fixed frame gives them one (without it they collapse to a strip).
  preview: { size: "md", interactive: true, width: 480, categorySize: { backgrounds: "lg" }, categoryFrame: { backgrounds: [1000, 560] } },
  categories: {
    ascii: "Effets ASCII",
    "text-animations": "Texte animé",
    animations: "Animations",
    backgrounds: "Fonds",
    components: "Composants",
    buttons: "Boutons",
    "micro-interactions": "Micro-interactions",
    primitives: "Primitives",
    widgets: "Widgets",
  },
  category: (item) => (ASCII.includes(item.name) ? "ascii" : item.glintCategory),
  async prepare(item) {
    const meta = await metaOf(item.name);
    item.glintCategory = meta.category;
    if (Object.keys(meta.defaults).length) (this.preview.perItem ??= {})[item.name] = meta.defaults;
    return meta.credit ? `credited to another library (${meta.credit}): keeps its own licence` : null;
  },
  async demo(item) {
    const code = await fetchText(`${RAW}/src/registry/items/${item.name}/demo.tsx`, cache).catch(() => null);
    if (!code) return null;
    // The demos share sample content from demo-kit; inline nothing, import it from the demo folder.
    // In the repository a demo sits next to its component (./accordion); the registry serves it as registry/ui/accordion.
    const fixed = code.replace(/from ["']\.\.\/\.\.\/demo-kit["']/g, 'from "./_demo-kit"').replace(/from ["']\.\/([a-z][\w-]*)["']/g, 'from "@/registry/ui/$1"');
    return { code: fixed, origin: `src/registry/items/${item.name}/demo.tsx` };
  },
  // The kit re-exports brand logos (Glint's site component) that no demo uses: left out.
  demoFiles: async () => ({
    "_demo-kit.tsx": swapDemoImages((await fetchText(`${RAW}/src/registry/demo-kit.tsx`, cache)).replace(/^export \{ stackLogos as logos \} from "@\/components\/stack-logo";\n/m, "")),
  }),
  demoOnly: true,
  reportNotes: [
    "Credits were read from each component's meta.ts in the repository (pinned commit): every component with a `credit` (all from Calamansi UI) is excluded, whatever its licence.",
    "Previews are Glint's own demos. Some show sample photos from picsum.photos (loaded at view time, demo only, never shipped with an item) and sample brand names in mock lists; the components themselves carry neither.",
    "Components needing npm packages the site does not carry (react-use-measure, matter-js) were left out rather than adding dependencies for them.",
    "A few previews look empty on the contact sheet because they start on scroll or on hover; they play on their page.",
  ],
  exclude: {},
};
