// kavynUI (https://www.kavynui.com): 114 animated React components and page sections (Tailwind v4, Motion,
// WebGL backgrounds), monochrome and theme-aware, served as a public shadcn registry.
//
// - Licence: the site states « Open source, MIT » (homepage) and « License: MIT. Attribution appreciated,
//   not required. » (llms.txt). There is no public repository and no named copyright holder: the notice
//   names kavynUI. The paid templates the site also sells are not part of the library: none is read.
//   The SHA-256 of every JSON used (index and items), the statements and the date are recorded in
//   kavynui.provenance.json.
// - Items are .jsx/.tsx files on kavynUI's own tokens (--bg, --panel, --tx, --acc…), mapped onto Dahomey's;
//   the palette each item would install (its css and cssVars) is dropped.
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { relPath } from "../lib/paths.mjs";
import { flattenGradients, flattenSvgGradients } from "./beui.mjs";
import { capRadii } from "./reactframe-kit.mjs";
import { flattenEffects } from "./aicanvas-shared.mjs";

const SITE = "https://www.kavynui.com";
const here = dirname(fileURLToPath(import.meta.url));
const curation = JSON.parse(readFileSync(join(here, "kavynui.curation.json"), "utf8"));
const support = new Set(curation.support ?? []);

/** kavynUI's tokens onto Dahomey's: its accent becomes the theme's primary. */
const CSS_VARS = { bg: "background", panel: "surface-1", panel2: "surface-2", line: "border", line2: "border", tx: "foreground", mute: "muted-foreground", faint: "muted-foreground", acc: "primary", "acc-fg": "primary-foreground" };

const NEUTRAL = Object.entries(curation.neutral ?? {}).sort((a, b) => b[0].length - a[0].length);
const neutral = (code) => NEUTRAL.reduce((out, [from, to]) => out.split(from).join(to), code);

// ------------------------------------------------------------------ demo pictures
// Stock photos (Unsplash) are not used: landscapes and interiors become Dahomey's own photographs of
// Benin (public/demo-media/photos), portraits become Dahomey's bot portraits (public/demo-media/avatars).
// The same photo id always gets the same picture.
const media = join(here, "../../../apps/www/public/demo-media");
const PHOTOS = readdirSync(join(media, "photos")).filter((f) => /\.webp$/.test(f) && !/-brut\./.test(f)).sort().map((f) => `/demo-media/photos/${f}`);
const AVATARS = readdirSync(join(media, "avatars")).filter((f) => /\.webp$/.test(f)).sort().map((f) => `/demo-media/avatars/${f}`);
function hash(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}
const pick = (list, key) => list[hash(key) % list.length];
export function swapMedia(code, { portraits = false } = {}) {
  const faces = (url) => portraits || /crop=faces|[?&]w=160\b/.test(url);
  // Generated avatars of a third-party service (avatar.vercel.sh/<name>): Dahomey's bot portraits.
  code = code.replace(/https:\/\/avatar\.vercel\.sh\/([\w-]+)/g, (_, name) => pick(AVATARS, name));
  let out = code.replace(/https:\/\/images\.unsplash\.com\/(photo-[\w-]+)[^"'`\s)]*/g, (url, id) => pick(faces(url) ? AVATARS : PHOTOS, id));
  // `https://images.unsplash.com/${id}?…`: the id strings become the pictures themselves.
  let templated = null;
  out = out.replace(/`https:\/\/images\.unsplash\.com\/\$\{(\w+)\}[^`]*`/g, (tpl, name) => ((templated = faces(tpl) ? "faces" : "photos"), `\`\${${name}}\``));
  if (templated) out = out.replace(/(["'])(photo-\d+-[0-9a-f]+)\1/g, (_, q, id) => `${q}${pick(templated === "faces" ? AVATARS : PHOTOS, id)}${q}`);
  return out;
}

/** Blurred backdrops (glass) go: the tint underneath stays. */
function dropGlass(code) {
  return code
    .replace(/(?<![\w-])(?:[\w-]+:)*backdrop-(?:blur|saturate|brightness|contrast)(?:-[\w.[\]()/%-]+)?(?![\w-])/g, "")
    .replace(/(\bbackdropFilter\s*:\s*)(["'`])[^"'`]*\2/g, '$1"none"')
    .replace(/(\bWebkitBackdropFilter\s*:\s*)(["'`])[^"'`]*\2/g, '$1"none"');
}

/** Coloured glows in Tailwind classes: `shadow-[0_0_24px_rgba(…)]`, `drop-shadow-[…]`, `shadow-primary/40`. */
function dropGlowClasses(code) {
  return code
    .replace(/(?<![\w-])(?:[\w-]+:)*(?:shadow|drop-shadow)-\[[^\]\s]*\](?![\w-])/g, (cls) => (/0_0_|rgba?\(|#|var\(/.test(cls) ? "" : cls))
    .replace(/(?<![\w-])(?:[\w-]+:)*shadow-(?:primary|brand-2|brand-3|destructive)(?:\/[\d.]+)?(?![\w-])/g, "");
}

/**
 * Radix's `asChild` on shadcn's Button → Base UI's `render` on Dahomey's: `<Button asChild><a …>x</a></Button>`
 * becomes `<Button nativeButton={false} render={<a … />}>x</Button>`. Radix Accordion's `type="single"
 * collapsible` is Base UI's default (one open item, closable).
 */
function baseUiPrimitives(code) {
  const attrs = String.raw`((?:[^>{]|\{(?:[^{}]|\{[^{}]*\})*\})*?)`;
  const re = new RegExp(String.raw`<Button\b${attrs}\s+asChild\b${attrs}>\s*<a\b${attrs}>([\s\S]*?)<\/a>\s*<\/Button>`, "g");
  return code.replace(re, (_, a, b, link, children) => `<Button${a}${b} nativeButton={false} render={<a${link} />}>${children}</Button>`).replace(/<Accordion type="single" collapsible\b/g, "<Accordion");
}

function houseStyle(code) {
  return flattenEffects(dropGlowClasses(dropGlass(flattenSvgGradients(flattenGradients(capRadii(code))))));
}

function applyPairs(code, pairs, where) {
  let out = code;
  for (const [from, to] of pairs ?? []) {
    if (!out.includes(from)) throw new Error(`patch for ${where} no longer applies: ${from.slice(0, 80)}`);
    out = out.split(from).join(to);
  }
  return out;
}

export default {
  id: "kavynui",
  prefix: "kavynui",
  name: "kavynUI",
  homepage: SITE,
  registryUrl: `${SITE}/r/registry.json`,
  itemUrl: (name) => `${SITE}/r/${name}.json`,
  sourceUrls: [`${SITE}/r/`],
  namespace: "@kavynui",
  folder: "kavynui",
  rel: (file) => relPath(file.path, { strip: ["src/kavyn/"] }),
  updatedAt: "2026-12-08",
  cssVars: CSS_VARS,
  licence: {
    spdx: "MIT",
    copyright: "Copyright (c) kavynUI (kavynui.com)",
    url: `${SITE}/llms.txt`,
    thirdParty: [
      `- Source: ${SITE} (components, sections and backgrounds), read from its public shadcn registry ${SITE}/r/registry.json on 2026-12-08. No public repository: the SHA-256 of each JSON used is in scripts/import-registry/sources/kavynui.provenance.json.`,
      "- Licence: MIT, as the site states (« Open source, MIT » on the homepage; « License: MIT. Attribution appreciated, not required. » in llms.txt). No copyright holder is named beyond kavynUI. The templates sold on the site are not part of the library: none is used, fetched or read.",
      "- Used in: `registry/dahomey/kavynui/`, installed into `components/dahomey/kavynui/`.",
      "- Changes: kavynUI's tokens mapped onto Dahomey's in light and dark (its palette is not installed; its accent becomes the theme's primary), radii 6/8/12, decorative gradients made flat, glows and blurred backdrops removed, sample brands and people made neutral.",
      "",
      'MIT License. Copyright (c) kavynUI. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.',
    ].join("\n"),
  },
  page: {
    route: "kavynui",
    title: "kavynUI",
    section: "composants",
    icon: "kavynui",
    lead: "composants animés et sections de page monochromes : boutons qui répondent au curseur, navigation, textes, données en direct, chargements et effets de défilement. Chaque élément suit le mode clair ou sombre et les thèmes du site.",
  },
  preview: {
    size: "md",
    interactive: true,
    width: 640,
    categorySize: curation.categorySize ?? {},
    categoryWidth: curation.categoryWidth ?? {},
    categoryFrame: curation.categoryFrame ?? {},
    ...(curation.perItem ? { perItem: curation.perItem } : {}),
  },
  categories: curation.categories,
  category: (item) => curation.category[item.name] ?? "pieces",
  title: (item) => curation.fr?.[item.name]?.[0] ?? item.title ?? item.name,
  describe: (d) => d,
  listed: (item) => !support.has(item.name),
  skip(entry) {
    if (support.has(entry.name) || curation.category[entry.name]) return null;
    if (curation.duplicates[entry.name]) return `duplicate: ${curation.duplicates[entry.name]}`;
    return curation.exclude[entry.name] ? null : "not kept after review";
  },
  exclude: curation.exclude,
  prepare(item) {
    // kavynUI's palette is not installed: the items read Dahomey's tokens.
    delete item.css;
    delete item.cssVars;
    item.dependencies = (item.dependencies ?? []).map((d) => d.replace(/@[\^~]?[\d.]+$/, ""));
    item.description = curation.fr?.[item.name]?.[1] ?? item.description ?? "";
    return null;
  },
  transformSource: (code) => neutral(code),
  transformFile(code, { item }) {
    if (!item) return code;
    let out = houseStyle(swapMedia(code, { portraits: (curation.portraits ?? []).includes(item.name) }));
    out = applyPairs(out, curation.patches?.[item.name], item.name);
    return out;
  },
  reportNotes: [
    `Index: ${SITE}/r/registry.json (114 items, all free); licence statements and the SHA-256 of every JSON used in sources/kavynui.provenance.json.`,
    "kavynUI's palette (css/cssVars of each item) is not installed; its tokens map onto Dahomey's.",
  ],
};
