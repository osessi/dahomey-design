// Devsloka UI (https://ui.devsloka.in): animated React components, page blocks and backgrounds
// (Tailwind v4, Motion, Radix), served as a public shadcn registry built from its repository.
//
// - Licence: MIT, LICENSE of the public repository github.com/devsloka/ui-devsloka (« MIT License
//   Copyright (c) 2025 devsloka »), pinned below. Devsloka UI Pro is announced as a paid edition
//   (« coming soon »): it has no code in the repository and nothing of it is read. The three templates
//   live in separate repositories and are not imported.
// - Every item is read from the repository at the pinned commit: `public/r/<name>.json` (the registry
//   build, checked identical to `src/registry/…`), and the preview is the item's own demo file
//   (`src/components/devsloka-components/demo/<name>-demo.tsx`) when it has one; blocks render as they are.
// - Adaptation: Dahomey tokens in light and dark (Devsloka blue → --primary), radii 6/8/12, decorative
//   gradients flat, glows, coloured shadows and blurred backdrops removed, sample brands and people made
//   neutral, stock photos replaced by Dahomey's own photographs of Benin and bot portraits. The Fuzzy Mascot is an illustration: its own
//   colours and shading stay exactly as the source draws them.
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { fetchText } from "../lib/fetch.mjs";
import { flattenGradients, flattenSvgGradients } from "./beui.mjs";
import { capRadii } from "./reactframe-kit.mjs";
import { flattenEffects } from "./aicanvas-shared.mjs";

export const SHA = "618711592fa361df29b798eded8aee74a6087cbb";
const REPO = "https://github.com/devsloka/ui-devsloka";
const RAW = `https://raw.githubusercontent.com/devsloka/ui-devsloka/${SHA}`;
const SITE = "https://ui.devsloka.in";
const here = dirname(fileURLToPath(import.meta.url));
const curation = JSON.parse(readFileSync(join(here, "devsloka.curation.json"), "utf8"));
const cache = join(here, "../.cache/devsloka");
const support = new Set(curation.support ?? []);
/** Items whose colours are their drawing (an illustration): no theme mapping, no effect flattening. */
const ART = new Set(curation.art ?? []);

const NEUTRAL = Object.entries(curation.neutral ?? {}).sort((a, b) => b[0].length - a[0].length);
const neutral = (code) => NEUTRAL.reduce((out, [from, to]) => out.split(from).join(to), code);

/** The source's `@/` alias points at `src/`: its registry files are imported as `@/registry/…`. */
const srcAlias = (code) =>
  (curation.primitives ?? []).reduce((out, n) => out.split(`"@/components/ui/${n}"`).join(`"@/primitives/${n}"`), code.replace(/(["'])@\/registry\//g, "$1@/src/registry/"));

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
  let out = code.replace(/https:\/\/images\.unsplash\.com\/(photo-[\w-]+)[^"'`\s)]*/g, (url, id) => pick(faces(url) ? AVATARS : PHOTOS, id));
  // `https://images.unsplash.com/${id}?…`: the id strings become the pictures themselves.
  let templated = null;
  out = out.replace(/`https:\/\/images\.unsplash\.com\/\$\{(\w+)\}[^`]*`/g, (tpl, name) => ((templated = faces(tpl) ? "faces" : "photos"), `\`\${${name}}\``));
  if (templated) out = out.replace(/(["'])(photo-\d+-[0-9a-f]+)\1/g, (_, q, id) => `${q}${pick(templated === "faces" ? AVATARS : PHOTOS, id)}${q}`);
  return out;
}

/** Literal colours of an illustration, hidden from the theme mapping and given back afterwards. */
const hideColours = (code) => code.replace(/#([0-9a-fA-F]{3,8})\b/g, "__ARTHEX_$1__").replace(/\brgba?\(/g, "__ARTRGB__(");
const showColours = (code) => code.replace(/__ARTHEX_([0-9a-fA-F]{3,8})__/g, "#$1").replace(/__ARTRGB__\(/g, "rgba(").replace(/rgba\(([^,()]+,[^,()]+,[^,()]+)\)/g, "rgb($1)");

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

/** shadcn/ui primitives some items import and Dahomey has no equivalent for: the repository's own copy. */
const PRIMITIVES = Object.fromEntries(
  await Promise.all((curation.primitives ?? []).map(async (name) => [name, await fetchText(`${RAW}/src/components/ui/${name}.tsx`, cache)])),
);

export default {
  id: "devsloka",
  prefix: "devsloka",
  name: "Devsloka UI",
  homepage: SITE,
  registryUrl: `${RAW}/public/r/registry.json`,
  itemUrl: (name) => `${RAW}/public/r/${name}.json`,
  sourceUrls: [`${SITE}/r/`],
  folder: "devsloka",
  updatedAt: "2026-12-08",
  licence: {
    spdx: "MIT",
    copyright: "Copyright (c) 2025 devsloka",
    url: `${REPO}/blob/${SHA}/LICENSE`,
    thirdParty: [
      `- Source: ${SITE} (components, blocks and backgrounds), read from the public repository ${REPO} at commit ${SHA} (public/r/<name>.json and the demo files).`,
      "- Licence: MIT, LICENSE of the repository (« MIT License  Copyright (c) 2025 devsloka »). Devsloka UI Pro (announced, paid) has no code in the repository: nothing of it is used, fetched or read.",
      "- Used in: `registry/dahomey/devsloka/`, installed into `components/dahomey/devsloka/`. The shadcn/ui input-otp primitive shipped with the two code-entry screens (`primitives/input-otp.tsx`, copied from the repository) keeps shadcn/ui's MIT licence (Copyright (c) 2023 shadcn).",
      "- Changes: Dahomey tokens in light and dark (Devsloka blue becomes the theme's primary), radii 6/8/12, decorative gradients made flat, glows, coloured shadows and blurred backdrops removed, sample brands and people made neutral, stock photos replaced by Dahomey's own photographs of Benin and bot portraits. The Fuzzy Mascot keeps its own colours and shading (an illustration).",
      "",
      'MIT License. Copyright (c) 2025 devsloka. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.',
    ].join("\n"),
  },
  page: {
    route: "devsloka",
    title: "Devsloka UI",
    section: "composants",
    icon: "devsloka",
    lead: "composants animés et blocs de page au style éditorial : mascottes en peluche qui suivent le curseur, cartes et widgets vivants, effets de défilement, sections de site et écrans de connexion. Chaque élément garde son contenu d'exemple et suit le mode clair ou sombre et les thèmes du site.",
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
  equivalents: curation.equivalents,
  // Demos import shadcn primitives their item does not declare.
  externals: {
    ...Object.fromEntries(["button", "badge", "input", "label", "textarea"].map((n) => [`@/components/ui/${n}`, `@/components/dahomey/${n}`])),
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
    // Primitives that travel with the item (primitives/) are not installed again from shadcn.
    item.registryDependencies = (item.registryDependencies ?? []).filter((d) => !(curation.primitives ?? []).includes(d));
    item.description = curation.fr?.[item.name]?.[1] ?? item.description ?? "";
    return null;
  },
  transformSource(code, { item }) {
    let out = srcAlias(neutral(code));
    if (item && ART.has(item.name)) out = hideColours(out);
    return out;
  },
  transformFile(code, { item }) {
    if (!item) return code;
    let out = ART.has(item.name) ? showColours(code) : baseUiPrimitives(houseStyle(swapMedia(code, { portraits: (curation.portraits ?? []).includes(item.name) })));
    out = applyPairs(out, curation.patches?.[item.name], item.name);
    return out;
  },
  // The item's own demo file in the repository (blocks and backgrounds render as they are).
  async demo(item) {
    if (support.has(item.name) || (curation.noDemo ?? []).includes(item.name)) return null;
    const path = `src/components/devsloka-components/demo/${item.name}-demo.tsx`;
    let code;
    try {
      code = await fetchText(`${RAW}/${path}`, cache);
    } catch {
      return null;
    }
    if (!code || /^404/.test(code)) return null;
    // `export const XDemo = () =>`: the preview needs a default export.
    const named = code.match(/export const ([A-Z]\w*)\s*=/)?.[1];
    if (named && !/export default/.test(code)) code += `\nexport default ${named};\n`;
    code = applyPairs(code, curation.demoSource?.[item.name], `demo source ${item.name}`);
    // « #4471 » is an order number, not a colour: kept out of the colour mapping.
    code = code.replace(/(\s\w+)="#(\d{3,6})"/g, '$1={"\\u0023$2"}');
    return { code: srcAlias(neutral(code)), origin: path };
  },
  transformDemo(code, { item }) {
    let out = houseStyle(swapMedia(code, { portraits: (curation.portraits ?? []).includes(item.name) }));
    out = applyPairs(out, curation.demoPatches?.[item.name], `demo ${item.name}`);
    return out;
  },
  extraFiles: Object.entries(PRIMITIVES).map(([name, content]) => ({
    rel: `primitives/${name}.tsx`,
    title: `shadcn/ui ${name} (as shipped by Devsloka UI)`,
    content,
    addTo: (item) => item.files.some((f) => (f.content ?? "").includes(`@/components/ui/${name}"`)),
  })),
  reportNotes: [
    `Read from the repository ${REPO} at commit ${SHA}: public/r/<name>.json (identical to src/registry at that commit) and each component's demo file.`,
    "Devsloka UI Pro is announced (paid, « coming soon ») with no code in the repository: nothing of it is read. The 16 hooks are utilities with nothing to show; the templates live in other repositories.",
    "The Fuzzy Mascot is an illustration: its colours and shading are the source's own; its demo panel follows Dahomey's tokens.",
  ],
};
