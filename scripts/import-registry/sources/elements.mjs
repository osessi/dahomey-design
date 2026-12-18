// Elements by Crafter Station (https://www.tryelements.dev): shadcn components for AI interfaces, developer
// tools and loaders (plus brand logos and service integrations, not imported), from its repository.
//
// - Licence: MIT, LICENSE of the public repository github.com/crafter-station/elements (« MIT License
//   Copyright (c) 2025 Crafter Station »), pinned below.
// - Every item is read from the repository at the pinned commit: public/r/<name>.json (the registry build)
//   and its documentation example (registry/default/examples/<demo>.tsx, as listed in registry/examples.ts).
// - Excluded by the licence verdict: anything tied to a brand or a service (Clerk, Polar, UploadThing,
//   Upstash, GitHub, the brand-logo collections, AI-vendor logos and SDK wrappers).
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { fetchText } from "../lib/fetch.mjs";
import { relPath } from "../lib/paths.mjs";
import { flattenGradients, flattenSvgGradients } from "./beui.mjs";
import { capRadii } from "./reactframe-kit.mjs";
import { flattenEffects } from "./aicanvas-shared.mjs";

export const SHA = "cb4d5283443a3b565893821257c886a0b6b6553b";
const REPO = "https://github.com/crafter-station/elements";
const RAW = `https://raw.githubusercontent.com/crafter-station/elements/${SHA}`;
const SITE = "https://www.tryelements.dev";
const here = dirname(fileURLToPath(import.meta.url));
const curation = JSON.parse(readFileSync(join(here, "elements.curation.json"), "utf8"));
const cache = join(here, "../.cache/elements");
const support = new Set(curation.support ?? []);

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

/** The documentation example of each item (registry/examples.ts: example → the item it shows). */
let EXAMPLES = null;
async function examples() {
  if (EXAMPLES) return EXAMPLES;
  const ts = await fetchText(`${RAW}/registry/examples.ts`, cache);
  EXAMPLES = {};
  for (const m of ts.matchAll(/registryDependencies:\s*\[([^\]]*)\][\s\S]*?path:\s*"([^"]+)"/g)) {
    for (const dep of m[1].split(",").map((s) => s.trim().replace(/["']/g, "")).filter(Boolean)) EXAMPLES[dep] ??= m[2];
  }
  return EXAMPLES;
}

export default {
  id: "elements",
  prefix: "elements",
  name: "Elements",
  homepage: SITE,
  registryUrl: `${RAW}/public/r/registry.json`,
  itemUrl: (name) => `${RAW}/public/r/${name}.json`,
  sourceUrls: [`${SITE}/r/`, "https://tryelements.dev/r/"],
  namespace: "@elements",
  folder: "elements",
  updatedAt: "2026-12-08",
  // registry/default/blocks/<group>/<item>/components/elements/x.tsx → x.tsx
  rel: (file) => relPath(file.path.replace(/^registry\/default\/blocks\/[\w-]+\/[\w-]+\/components\/elements\//, ""), {}),
  licence: {
    spdx: "MIT",
    copyright: "Copyright (c) 2025 Crafter Station",
    url: `${REPO}/blob/${SHA}/LICENSE`,
    thirdParty: [
      `- Source: ${SITE} (AI, developer-tool and loader components), read from the public repository ${REPO} at commit ${SHA} (public/r/<name>.json and the documentation examples).`,
      "- Licence: MIT, LICENSE of the repository (« MIT License  Copyright (c) 2025 Crafter Station »).",
      "- Used in: `registry/dahomey/elements/`, installed into `components/dahomey/elements/`.",
      "- Changes: Dahomey tokens in light and dark, radii 6/8/12, decorative gradients made flat, glows and blurred backdrops removed, sample brands and people made neutral. Brand logos and service integrations (Clerk, Polar, UploadThing, Upstash, GitHub, AI vendors) are not imported.",
      "",
      'MIT License. Copyright (c) 2025 Crafter Station. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.',
    ].join("\n"),
  },
  page: {
    route: "elements",
    title: "Elements",
    section: "composants",
    icon: "elements",
    lead: "composants pour interfaces d'IA et outils de développement : agents, plans, pipelines, garde-fous, inspection de requêtes, journaux de terminal, visionneuses JSON, et chargements. Chaque élément garde sa démo d'origine et suit le mode clair ou sombre et les thèmes du site.",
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
  equivalents: curation.equivalents ?? {},
  externals: Object.fromEntries(["button", "badge", "input", "label", "textarea", "tooltip"].map((n) => [`@/components/ui/${n}`, `@/components/dahomey/${n}`])),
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
    // The demo pages some items ship (routes/ → app/…) are the source's documentation, not the component.
    item.files = (item.files ?? []).filter((f) => !/\/routes\//.test(f.path));
    item.registryDependencies = (item.registryDependencies ?? []).filter((d) => d !== "utils");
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
  async demo(item) {
    if (support.has(item.name) || (curation.noDemo ?? []).includes(item.name)) return null;
    // The documentation example: registry/default/examples/<name>-demo.tsx (AI items are prefixed `ai-`).
    let code = null;
    let path = null;
    for (const candidate of [(await examples())[item.name], `registry/default/examples/${item.name}-demo.tsx`, `registry/default/examples/ai-${item.name}-demo.tsx`].filter(Boolean)) {
      try {
        code = await fetchText(`${RAW}/${candidate}`, cache);
        path = candidate;
        break;
      } catch {
        // next candidate
      }
    }
    if (!code) return null;
    code = applyPairs(code, curation.demoSource?.[item.name], `demo source ${item.name}`);
    if (!/^export default/m.test(code)) {
      const first = code.match(/export (?:function|const) ([A-Z]\w*)/)?.[1];
      if (first) code += `\nexport default ${first};\n`;
    }
    code = code.replace(/(\s\w+)="#(\d{3,6})"/g, '$1={"\\u0023$2"}');
    return { code: neutral(code), origin: path };
  },
  transformDemo(code, { item }) {
    let out = houseStyle(code);
    out = applyPairs(out, curation.demoPatches?.[item.name], `demo ${item.name}`);
    return out;
  },
  reportNotes: [
    `Read from the repository ${REPO} at commit ${SHA}: public/r/<name>.json and each item's documentation example.`,
    "Brand logos (14 collections, ~230 items), service integrations (Clerk, Polar, UploadThing, Upstash, GitHub) and Claude Code hooks are excluded.",
  ],
};
