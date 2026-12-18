// snapcn (https://snapcn.dev): Remotion compositions for product videos (titles, captions, AI
// prompts, logo reveals, device frames, scenes), read from the free registry of the repository.
//
// - Licence: MIT, LICENSE of github.com/shadcn-labs/snapcn (« MIT License  Copyright (c) 2026 Sri
//   Nath (snap-cn) »), pinned below. Only the free registry is read: registry/snap-cn/registry.json
//   (63 items) and registry/snap-cn-ui/registry.json (the shared core, caret and input). The 84 Pro
//   items live in a private registry that is not in the repository; nothing of them is fetched.
// - Remotion (`remotion`, `@remotion/player`) is a dependency under its own licence: free for
//   individuals and companies of up to 3 people, a company licence beyond. Noted in THIRD_PARTY.md
//   and on the catalogue page. Previews play each composition in the in-browser Player only.
// - Fonts: the compositions loaded Google Fonts at run time (`@remotion/google-fonts`). They paint
//   with the project's Geist instead (lib/local-fonts.ts), so no request leaves for Google.
// - Colours: the core theme's literal palette becomes Dahomey's (dark and light); previews pass the
//   page's live tokens, so they follow the mode and the ten themes.
// - Demo media: snapcn's hosted pictures and videos (media.snapcn.dev, its logo) are not taken:
//   Dahomey's own photographs, renders, video and Ifa mark stand in. Sample copy is neutral French.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { fetchText } from "../lib/fetch.mjs";

const SHA = "050a8fa6f2ffac04a6a44903244ea65ef4f1f1a8";
const REPO = "https://github.com/shadcn-labs/snapcn";
const RAW = `https://raw.githubusercontent.com/shadcn-labs/snapcn/${SHA}`;
const here = dirname(fileURLToPath(import.meta.url));
const cache = join(here, "../.cache/snapcn/text");
const curation = JSON.parse(readFileSync(join(here, "snapcn.curation.json"), "utf8"));
const ITEMS = curation.items;
const PARTS = new Set(["snap-cn-ui", "caret", "input"]);

const raw = (path) => fetchText(`${RAW}/${path}`, cache);

// ------------------------------------------------------------------ media and copy swaps

/** Hosted pictures and videos of snapcn.dev → Dahomey's own media (same key, same stand-in). */
const PHOTOS = [
  "ganvie-lac", "ouidah-fresque", "kente-motifs", "cotonou-plage", "abomey-bougainvillier", "ganvie-pirogue", "kente-metier", "ouidah-tata",
  "cotonou-fleurs", "ganvie-maison", "kente-bandes", "ouidah-boutique", "ganvie-mangrove", "kente-palmier", "pervenche", "ganvie-restaurant",
].map((n) => `/demo-media/photos/${n}.webp`);
function hash(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}
const photoFor = (key) => PHOTOS[hash(key) % PHOTOS.length];
export const VIDEO = "/demo-media/video/ganvie.mp4";
export const LOGO = "/brand/ifa-96.png";

export function swapMedia(code) {
  return code
    .replace(/https:\/\/media\.snapcn\.dev\/[^"'`\s)]*\.(?:mp4|webm|mov)/g, VIDEO)
    .replace(/https:\/\/media\.snapcn\.dev\/[^"'`\s)]*\.(?:webp|jpe?g|png)/g, (u) => photoFor(u))
    .replace(/(["'`])(?:https:\/\/snapcn\.dev)?\/showcase-assets\/[^"'`]*\.(?:webp|jpe?g|png)\1/g, (m, q) => `${q}${photoFor(m)}${q}`)
    .replace(/(["'`])(?:https:\/\/snapcn\.dev)?\/logo\/snapcn[\w-]*\.png\1/g, (m, q) => `${q}${LOGO}${q}`)
    .replace(/`\$\{(?:SHOWCASE|POSTERS)\}\/[^`]*`/g, (m) => JSON.stringify(photoFor(m)))
    .replace(/`\/avatars\/\$\{[^`]*\}\.jpg`/g, '"/demo-media/avatars/bot-orb.webp"')
    .replace(/"remotion@snapcn\.dev"/g, '"aicha@example.com"')
    // The source's lint plugin (@remotion/eslint-plugin) is not in Dahomey: its directives name Next's rule.
    .replace(/eslint-disable(-next)?-line @remotion\/warn-native-media-tag/g, "eslint-disable$1-line @next/next/no-img-element");
}

/** Third-party names in visible defaults (platforms, products, people) → neutral words. */
const WORDS = [
  [/X\/Twitter/g, "réseau social"],
  [/\bHormozi\b/g, "Bold"],
  [/\bMrBeast\b/g, "Punch"],
  [/AirPods Connected/g, "Casque connecté"],
  [/"X, YouTube, LinkedIn, Instagram, TikTok, Product Hunt"/g, '"le site, la boutique, le blog, la lettre, le salon, la radio"'],
];
export const neutralWords = (code) => WORDS.reduce((c, [re, to]) => c.replace(re, to), code);

/** Faces fetched from a CDN at run time (jsDelivr) are not loaded: the scene falls back to the project's Geist. */
export const noCdnFonts = (code) =>
  code
    .replace(/const FACE_URL =\s*"https:\/\/cdn\.jsdelivr\.net\/[^"]*";/g, '// Dahomey: no font is fetched from a CDN; the project\'s Geist paints the scene.\nconst FACE_URL: string = "";')
    .replace(/  if \(typeof FontFace === "undefined"\) \{\n    faceLoad = Promise\.resolve\(\);/g, '  if (!FACE_URL || typeof FontFace === "undefined") {\n    faceLoad = Promise.resolve();');

/** `@remotion/google-fonts/<Family>` → the local Geist shim (Geist Mono for monospaced families). */
export function localFonts(code) {
  return code.replace(/import\s*\{([^}]*)\}\s*from\s*"@remotion\/google-fonts\/(\w+)";/g, (m, names, family) => {
    const mono = /Mono/.test(family);
    const spec = names
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .map((s) => (mono ? s.replace(/^loadFont\b/, "loadMonoFont") : s))
      .join(", ");
    return `import { ${spec} } from "@/lib/local-fonts";`;
  });
}

const FONT_SHIM = `"use client";

/**
 * Fonts of the compositions: they paint with the project's Geist (next/font's --font-geist-sans and
 * --font-geist-mono, else the Geist family by name), the same face as the rest of the interface.
 * Same shape as @remotion/google-fonts' loadFont(), so a composition keeps its code: nothing is
 * downloaded from Google. Load Geist in your Remotion root if you render videos outside the page.
 */

type Loaded = { fontFamily: string; fonts: Record<string, Record<string, Record<string, string>>>; unicodeRanges: Record<string, string>; waitUntilDone: () => Promise<undefined> };

function family(variable: string, fallback: string): string {
  if (typeof document === "undefined") return fallback;
  const value = getComputedStyle(document.documentElement).getPropertyValue(variable).trim();
  return value ? \`\${value}, \${fallback}\` : fallback;
}

const ready = (): Promise<undefined> =>
  typeof document === "undefined" || !document.fonts ? Promise.resolve(undefined) : document.fonts.ready.then(() => undefined);

const loaded = (fontFamily: string): Loaded => ({ fontFamily, fonts: {}, unicodeRanges: {}, waitUntilDone: ready });

/** Geist (sans). The arguments of @remotion/google-fonts are accepted and ignored. */
export function loadFont(..._args: unknown[]): Loaded {
  return loaded(family("--font-geist-sans", "Geist, ui-sans-serif, system-ui, sans-serif"));
}

/** Geist Mono. */
export function loadMonoFont(..._args: unknown[]): Loaded {
  return loaded(family("--font-geist-mono", "'Geist Mono', ui-monospace, monospace"));
}

/** What @remotion/google-fonts' getInfo() gives, without font files: the face is the project's. */
export function getInfo(): { fontFamily: string; fonts: Record<string, Record<string, Record<string, string>>> } {
  return { fontFamily: loadFont().fontFamily, fonts: {} };
}
`;

// ------------------------------------------------------------------ the core theme, in Dahomey's colours

const THEMES = {
  defaultLightTheme: {
    background: "#f8f8f5", foreground: "#171714", card: "#ffffff", cardForeground: "#171714", popover: "#ffffff", popoverForeground: "#171714",
    primary: "#c4521a", primaryForeground: "#ffffff", secondary: "#efeee8", secondaryForeground: "#171714", muted: "#efeee8", mutedForeground: "#5f6058",
    accent: "#e6e4dc", accentForeground: "#171714", destructive: "#d93036", destructiveForeground: "#ffffff", border: "#e4e4df", input: "#dcdcd6", ring: "#c4521a",
  },
  defaultDarkTheme: {
    background: "#0d0e0b", foreground: "#f5f6f0", card: "#151610", cardForeground: "#f5f6f0", popover: "#151610", popoverForeground: "#f5f6f0",
    primary: "#c4521a", primaryForeground: "#ffffff", secondary: "#1d1f18", secondaryForeground: "#f5f6f0", muted: "#1d1f18", mutedForeground: "#9da095",
    accent: "#25271f", accentForeground: "#f5f6f0", destructive: "#e5484d", destructiveForeground: "#ffffff", border: "#22231e", input: "#2a2b25", ring: "#c4521a",
  },
};

export function dahomeyTheme(code) {
  let out = code;
  for (const [name, values] of Object.entries(THEMES)) {
    const start = out.indexOf(`export const ${name}: SnapCnTheme = {`);
    if (start < 0) throw new Error(`snapcn theme: ${name} not found`);
    const end = out.indexOf("\n};", start);
    let body = out.slice(start, end);
    for (const [key, hex] of Object.entries(values)) {
      const re = new RegExp(`(\\n  ${key}: )"#[0-9a-fA-F]{3,8}"`);
      if (!re.test(body)) throw new Error(`snapcn theme: ${name}.${key} not found`);
      body = body.replace(re, `$1"${hex}"`);
    }
    body = body.replace(/\n  radius: \d+,/, "\n  radius: 12,");
    out = out.slice(0, start) + body + out.slice(end);
  }
  return out;
}

// ------------------------------------------------------------------ index

let measured = null;
async function demoInfo(name) {
  measured ??= JSON.parse(await raw("registry/__measured__.json")).components;
  const config = await raw(`registry/snap-cn/${name}/config.ts`).catch(() => "");
  const frames = Number(config.match(/durationInFrames:\s*(\d+)/)?.[1] ?? measured[name]?.durationInFrames ?? 0) || measured[name]?.durationInFrames || 150;
  const fps = Number(config.match(/\n  fps:\s*(\d+)/)?.[1] ?? 30) || 30;
  const component = config.match(/componentName:\s*"(\w+)"/)?.[1] ?? null;
  const modeProp = /\n    mode: \{/.test(config) ? "mode" : null;
  return { frames, fps, component, modeProp, settle: measured[name]?.settle?.base ?? null };
}

async function loadIndex() {
  const ui = JSON.parse(await raw("registry/snap-cn-ui/registry.json")).items;
  const main = JSON.parse(await raw("registry/snap-cn/registry.json")).items;
  const items = [];
  for (const entry of [...ui.map((e) => ({ ...e, dir: "registry/snap-cn-ui" })), ...main.map((e) => ({ ...e, dir: "registry/snap-cn" }))]) {
    const files = await Promise.all(
      entry.files.map(async (f) => {
        const path = f.path.startsWith("registry/") ? f.path : `${entry.dir}/${f.path}`;
        return { ...f, path, content: await raw(path) };
      }),
    );
    const item = { ...entry, files };
    if (!PARTS.has(entry.name)) item.snap = await demoInfo(entry.name);
    item.description = ITEMS[entry.name]?.description ?? curation.parts[entry.name] ?? entry.description;
    // The compositions paint with the project's Geist: no Google Fonts package.
    item.dependencies = (entry.dependencies ?? []).filter((d) => d !== "@remotion/google-fonts");
    items.push(item);
  }
  return { items };
}

const rel = (file) =>
  (file.target ?? file.path)
    .replace(/^components\/snap-cn\//, "")
    .replace(/^lib\/snap-cn-ui\//, "lib/");

// ------------------------------------------------------------------ demos

function demoCode(item) {
  const c = ITEMS[item.name];
  const info = item.snap;
  const exportName = info.component ?? item.name.replace(/(^|-)(\w)/g, (_, __, ch) => ch.toUpperCase());
  const props = JSON.stringify(c.props ?? {}, null, 2)
    .replace(/\n/g, "\n  ")
    .replace(/"\$(ROSETTE_PATH|ROSETTE_LOGO)"/g, "$1");
  const kit = ["SnapPlayer", ...["ROSETTE_PATH", "ROSETTE_LOGO"].filter((k) => props.includes(k))];
  const settle = c.settle ?? info.settle ?? Math.round(info.frames * 0.7);
  return `import { ${kit.join(", ")} } from "./snapcn-player";
import { ${exportName} as Composition } from "@/components/snap-cn/${item.name}";

const props = ${props};

export default function Demo() {
  return <SnapPlayer component={Composition} props={props} durationInFrames={${info.frames}} fps={${info.fps}} settleFrame={${Math.min(settle, info.frames - 1)}}${info.modeProp ? ` modeProp="${info.modeProp}"` : ""}${c.themeProps ? ` themeProps={${JSON.stringify(c.themeProps)}}` : ""} title=${JSON.stringify(c.title)} />;
}
`;
}

const PLAYER = readFileSync(join(here, "snapcn-player.tsx"), "utf8");

export default {
  id: "snapcn",
  prefix: "snapcn",
  name: "snapcn",
  homepage: "https://snapcn.dev",
  registryUrl: `${REPO}/blob/${SHA}/registry/snap-cn/registry.json`,
  namespace: "@snapcn",
  sourceUrls: ["https://snapcn.dev/r/"],
  folder: "snapcn",
  updatedAt: "2026-12-07",
  licence: {
    spdx: "MIT",
    copyright: "Copyright (c) 2026 Sri Nath (snap-cn)",
    url: REPO,
    thirdParty: [
      `- Source: https://snapcn.dev (repository ${REPO}, commit ${SHA}); free registry only (registry/snap-cn, registry/snap-cn-ui). The Pro items are not in the repository and were not used.`,
      "- Licence: MIT, LICENSE file of the repository (« MIT License  Copyright (c) 2026 Sri Nath (snap-cn) »).",
      "- Used in: `registry/dahomey/snapcn/`, installed into `components/dahomey/snapcn/`.",
      "- Changes: Dahomey paths; the core theme's palette set to Dahomey's; Google Fonts replaced by the project's Geist (lib/local-fonts.ts); hosted demo pictures, videos and logo replaced by Dahomey's own media; brand words in defaults made neutral; items with forbidden effects left out.",
      "- Remotion (`remotion`, `@remotion/player`, https://www.remotion.dev) is a dependency of these compositions, never copied, under its own licence (https://www.remotion.dev/license): free for individuals and for companies of up to 3 people (also non-profits and evaluation); a paid company licence is required for for-profit organisations with more than 3 people. Dahomey Design uses only the in-browser Player for its previews (no rendering server, no Lambda).",
      "",
      "MIT License. Copyright (c) 2026 Sri Nath (snap-cn). Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the \"Software\"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED \"AS IS\", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.",
    ].join("\n"),
  },
  // Colours are props and theme values a composition interpolates (oklch mixes): handled by the
  // core theme (dahomeyTheme) and the preview kit, not by class rewriting.
  theme: false,
  loadIndex,
  rel,
  skip: (entry) => (ITEMS[entry.name] || PARTS.has(entry.name) ? null : curation.excluded[entry.name] ?? "not curated"),
  transformSource: (code, { file, item }) => {
    let out = noCdnFonts(localFonts(neutralWords(swapMedia(code))));
    if (/core\/theme\.ts$/.test(file.path)) out = dahomeyTheme(out);
    // Defaults that drew a forbidden effect (glow, neon accent, the source's logo wipe), flattened.
    for (const [from, to] of ITEMS[item?.name]?.code ?? []) {
      if (!/index\.tsx$/.test(file.path)) continue;
      if (!out.includes(from)) throw new Error(`snapcn ${item.name}: code patch no longer applies: ${from}`);
      out = out.split(from).join(to);
    }
    return out;
  },
  extraFiles: [{ rel: "lib/local-fonts.ts", content: FONT_SHIM, title: "snapcn local fonts", addTo: (item) => item.files.some((f) => f.content.includes("@remotion/google-fonts")) }],
  title: (item) => ITEMS[item.name]?.title ?? item.title,
  describe: (text) => text,
  listed: (item) => !PARTS.has(item.name) && !ITEMS[item.name]?.unlisted,
  category: (item) => (PARTS.has(item.name) ? "outils" : ITEMS[item.name].category),
  async demo(item) {
    if (PARTS.has(item.name) || ITEMS[item.name]?.unlisted) return null;
    return { code: demoCode(item), origin: `registry/snap-cn/${item.name}/demo.tsx` };
  },
  demoFiles: async () => ({ "snapcn-player.tsx": PLAYER }),
  demoOnly: true,
  page: {
    route: "snapcn",
    title: "snapcn",
    section: "video",
    icon: "snapcn",
    lead: "compositions Remotion pour des vidéos de produit : titres et texte animés, sous-titres, consignes d'IA, génériques de logo, maquettes d'appareils et scènes. Chaque aperçu joue la composition dans le lecteur Remotion, en boucle.",
    notice: {
      text: "Ces compositions s'appuient sur Remotion, sous sa propre licence : gratuit pour les particuliers et les entreprises jusqu'à 3 personnes, licence entreprise payante au-delà pour une entreprise à but lucratif.",
      href: "https://www.remotion.dev/license",
      link: "Lire la licence Remotion",
    },
  },
  preview: { size: "md", frame: [640, 360] },
  categories: curation.categories,
  reportNotes: [
    `Pinned commit ${SHA}. Free registry only; the 84 Pro items are not in the repository and were never fetched.`,
    "Previews play each composition in Remotion's in-browser Player (1280×720), paused off screen (unmounted) and on a still, settled frame under reduced motion.",
    "Google Fonts calls replaced by the project's Geist; the core theme set to Dahomey's palette; previews pass the page's live tokens.",
  ],
};
