// AI Canvas (https://aicanvas.me): the free, MIT component library. 78 finished components and
// blocks, each one folder of the repository (components-workspace/<folder>/index.tsx), listed by
// the catalogue index app/lib/component-registry.tsx (slug, name, categories).
//
// - Licence: MIT, LICENSE of github.com/aicanvas-me/aicanvas (« MIT License  Copyright (c) 2026
//   AI Canvas »), pinned in aicanvas-shared.mjs. Only the free library is read. AI Canvas Premium
//   (premium standalones, the AI Agent UI category, Andromeda Pro and its templates, the AI Brain)
//   lives in a private repository that is never read: the public tree only pins its commit id
//   (premium.lock.json) and holds no premium source.
// - The Line icons are not MIT (served from AI Canvas's private source): every icon is swapped for
//   its lucide-react equivalent. Photos hosted on AI Canvas's image CDN are not in the repository
//   either: they become Dahomey's own photographs.
// - Each component is its own preview: it fills the frame it is given (the root's min-h-screen
//   becomes h-full) on Dahomey's stage colour, in light and dark.
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { fetchText } from "../lib/fetch.mjs";
import { flattenSvgGradients } from "./devl.mjs";
import { mapFonts, mapTailwindColors, tidyClassStrings } from "../lib/theme.mjs";
import { COPYRIGHT, MIT_TEXT, RAW, REPO, SHA, flattenEffects, packagesOf, readDarkTheme, readMotion, swapIcons } from "./aicanvas-shared.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const cache = join(here, "../.cache/aicanvas/text");
const curation = JSON.parse(readFileSync(join(here, "aicanvas.curation.json"), "utf8"));

// ------------------------------------------------------------------ the catalogue index

/** Free entries of app/lib/component-registry.tsx: slug, name, accent categories and the folder they render. */
export function parseCatalogue(src) {
  const body = src.slice(src.indexOf("const COMPONENTS_RAW"), src.indexOf("// Newest first"));
  return body
    .split(/\n {2}\{\n/)
    .slice(1)
    .map((b) => `\n${b}`)
    .map((b) => ({
      slug: b.match(/\n {4}slug: '([^']+)'/)?.[1],
      name: b.match(/\n {4}name: '([^']+)'/)?.[1],
      folder: b.match(/code: componentCodes\['([^']+)'\]/)?.[1],
      tags: [...b.matchAll(/\{ label: '([^']+)', accent: true \}/g)].map((m) => m[1]),
      badge: b.match(/\n {4}badge: '([^']+)'/)?.[1],
    }))
    .filter((e) => e.slug && e.folder);
}

// ------------------------------------------------------------------ pictures

// AI Canvas's photos (its image CDN, Unsplash) are not in the repository: Dahomey's own pictures
// stand in for them. Each item draws from the pool that fits it (curation.imagePool): photographs
// of Benin by default, 3D objects for products, the bot portraits for people and characters.
const media = join(here, "../../../apps/www/public/demo-media");
const POOLS = {
  photos: [...readdirSync(join(media, "photos")).map((f) => `/demo-media/photos/${f}`), ...readdirSync(join(media, "benin")).map((f) => `/demo-media/benin/${f}`)].sort(),
  objets: readdirSync(join(media, "objets")).map((f) => `/demo-media/objets/${f}`).sort(),
  avatars: readdirSync(join(media, "avatars")).map((f) => `/demo-media/avatars/${f}`).sort(),
};
const REMOTE = /https:\/\/(?:ik\.imagekit\.io|images\.unsplash\.com)\/[^'"`\s]*/g;

export function swapPictures(code, slug) {
  const pool = curation.images?.[slug] ?? POOLS[curation.imagePool?.[slug] ?? "photos"];
  const seen = new Map();
  return code.replace(REMOTE, (url) => {
    if (!seen.has(url)) seen.set(url, pool[seen.size % pool.length]);
    return seen.get(url);
  });
}

// ------------------------------------------------------------------ code transforms

/** The neutral sand backdrops AI Canvas draws behind a component: Dahomey's stage surface instead. */
const CHROME = [
  /bg-\[#E8E8DF\] dark:bg-\[#1A1A19\]/g,
  /bg-\[#E3E3E8\] dark:bg-\[#0E0E0F\]/g,
  /bg-\[#EFEFEA\] dark:bg-\[#0E0E0F\]/g,
  /bg-\[#F2F1EC\] dark:bg-black/g,
  /bg-sand-100 dark:bg-sand-950/g,
];

export function transformComponent(code, slug) {
  let out = readDarkTheme(readMotion(code));
  // qrcode.react is not a dependency of the site: the kit's QRCodeSVG draws with `qrcode`.
  out = out.replace(/import \{ QRCodeSVG \} from ['"]qrcode\.react['"]/, 'import { QRCodeSVG } from "./kit/qr-code-svg"');
  for (const re of CHROME) out = out.replace(re, "bg-surface-2");
  // The component fills the frame it is given rather than the viewport.
  out = out.replace(/(?<![\w-])min-h-screen(?![\w-])/g, "h-full");
  // Only the hue utilities follow the theme (violet → brand-2…): AI Canvas puts white and neutral
  // ink on its own coloured or photographic surfaces, where a theme token would vanish.
  const kept = [];
  out = out.replace(/(?<![\w-])((?:[\w-]+:)*(?:bg|text|border|ring|fill|stroke|from|via|to|shadow|divide|outline)-(?:white|black|(?:slate|gray|zinc|neutral|stone)-\d{2,3}))(?![\w-])/g, (m) => `__NEUTRAL_${kept.push(m) - 1}__`);
  out = mapTailwindColors(out, { scheme: "light" }).replace(/__NEUTRAL_(\d+)__/g, (_, i) => kept[i]);
  out = tidyClassStrings(mapFonts(flattenSvgGradients(out)));
  out = flattenEffects(out, { glass: curation.category[slug] === "verre" });
  out = swapPictures(out, slug);
  for (const [from, to] of curation.patches?.[slug] ?? []) {
    if (!out.includes(from)) throw new Error(`aicanvas patch for ${slug} no longer applies: ${from.slice(0, 80)}`);
    out = out.split(from).join(to);
  }
  return out;
}

// ------------------------------------------------------------------ the source

const FRAMES = curation.frames;

export default {
  id: "aicanvas",
  prefix: "aicanvas",
  name: "AI Canvas",
  homepage: "https://aicanvas.me",
  registryUrl: `${REPO}/tree/${SHA}/components-workspace`,
  updatedAt: "2026-12-07",
  licence: {
    spdx: "MIT",
    copyright: COPYRIGHT,
    url: `${REPO}/blob/${SHA}/LICENSE`,
    thirdParty: [
      `- Source: https://aicanvas.me (repository ${REPO}, commit ${SHA}).`,
      "- Licence: MIT, LICENSE file of the repository (« MIT License  Copyright (c) 2026 AI Canvas »). It covers the free library (`components-workspace/`) and the free design system Andromeda Legacy (`design-systems/andromeda/`).",
      "- Not used: AI Canvas Premium (premium standalones, Andromeda Pro and its templates, the AI Brain), which is proprietary and lives outside the repository; AI Canvas's Line icons (not MIT), swapped for lucide-react; the photos of AI Canvas's image CDN, replaced by Dahomey's own.",
      "- Used in: `registry/dahomey/aicanvas/` (installed into `components/dahomey/aicanvas/`) and `registry/dahomey/andromeda/` (installed into `components/dahomey/andromeda/`).",
      "- Changes: Dahomey paths, `motion/react` for framer-motion, lucide-react icons, Dahomey's dark mode attribute, Dahomey colour tokens and fonts, decorative gradients, glows and gold flattened, neutral French sample content.",
      "",
      MIT_TEXT,
    ].join("\n"),
  },
  theme: false,
  page: {
    route: "aicanvas",
    title: "AI Canvas",
    section: "composants",
    icon: "aicanvas",
    lead: "composants finis et animés : arrière-plans interactifs, typographie cinétique, piles de cartes, widgets et une collection en verre. Chaque élément s'affiche tel qu'il s'installe, avec son contenu d'exemple.",
  },
  preview: { size: "md", interactive: true, categorySize: curation.categorySize },
  categories: curation.categories,
  category: (item) => curation.category[item.name],
  rel: (file, item) => `${item.name}.tsx`,
  title: (item) => curation.fr[item.name]?.[0] ?? item.title,
  describe: (d) => d,

  async loadIndex() {
    const index = await fetchText(`${RAW}/app/lib/component-registry.tsx`, cache);
    const entries = parseCatalogue(index);
    const items = await Promise.all(
      entries.map(async (e) => {
        const path = `components-workspace/${e.folder}/index.tsx`;
        const code = await fetchText(`${RAW}/${path}`, cache);
        const blocks = e.tags.includes("Blocks");
        return {
          name: e.slug,
          folder: e.folder,
          title: e.name,
          description: curation.fr[e.slug]?.[1] ?? e.name,
          tags: e.tags,
          premium: e.badge === "Premium",
          type: blocks ? "registry:block" : "registry:ui",
          dependencies: [...packagesOf(transformComponent(swapIcons(code), null)), ...(/qrcode\.react/.test(code) ? ["qrcode"] : [])].sort(),
          devDependencies: [...(/from ['"]three['"]/.test(code) ? ["@types/three"] : []), ...(/qrcode\.react/.test(code) ? ["@types/qrcode"] : []), ...(/['"]matter-js['"]/.test(code) ? ["@types/matter-js"] : [])],
          files: [{ path, type: "registry:component", content: code }],
        };
      }),
    );
    return { items };
  },

  skip(entry) {
    if (entry.premium) return "AI Canvas Premium (proprietary), never read";
    return null;
  },
  exclude: curation.exclude,
  // Twins of items already on the site stay installable but are not listed.
  listed: (item) => !curation.duplicates[item.name],

  // The kit's files, each added to the items that import it.
  extraFiles: [{ rel: "kit/qr-code-svg.tsx", content: readFileSync(join(here, "aicanvas-kit/qr-code-svg.tsx"), "utf8"), title: "QR code (Dahomey)", addTo: (item) => /from ['"]qrcode\.react['"]/.test(item.files[0].content) }],

  // Icons first, so the import rewriting never sees AI Canvas's private icon paths.
  transformSource: (code) => swapIcons(code),
  transformFile: (code, { item }) => (item ? transformComponent(code, item.name) : code),

  // The preview is the component itself, in the frame AI Canvas's own preview box gives it.
  async demo(item) {
    const [w, h] = curation.frame?.[item.name] ?? FRAMES[curation.category[item.name]] ?? [640, 480];
    // A component AI Canvas only shows on dark is previewed in a dark frame, as on aicanvas.me.
    const dark = curation.darkOnly.includes(item.name) ? ' data-theme="dark" data-card-theme="dark" className="dark bg-surface-2 text-foreground"' : "";
    return `import Component from "@/components-workspace/${item.folder}/index";\n\nexport default function Preview() {\n  return (\n    <div${dark} style={{ width: ${w}, height: ${h} }}>\n      <Component />\n    </div>\n  );\n}\n`;
  },

  reportNotes: [
    `Duplicates, installable but not listed: ${Object.entries(curation.duplicates).map(([k, v]) => `${k} (${v})`).join("; ")}.`,
    `Read from the repository at commit ${SHA}: the catalogue index (app/lib/component-registry.tsx) and every free component folder (components-workspace/<folder>/index.tsx). Nothing of AI Canvas Premium is in the repository or read.`,
    "Icons: AI Canvas's Line icons are not MIT; each one is swapped for its lucide-react equivalent (aicanvas.icons.json).",
    "framer-motion reads motion/react; the dark-mode checks read Dahomey's data-theme as well as a .dark class.",
    "Neutral sand backdrops become Dahomey's stage surface; Tailwind palette classes map to Dahomey tokens. A component's own drawn palette (canvas, inline colours) is kept as its art; forbidden effects (decorative gradients, glows, gold, coloured shadows) are flattened by per-item patches.",
  ],
};
