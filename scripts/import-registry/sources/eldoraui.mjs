// Eldora UI (https://www.eldoraui.site): animated React components and page blocks (Tailwind v4,
// Motion), served as a public shadcn registry built from its repository.
//
// - Licence: MIT, LICENSE.md of the public repository github.com/karthikmudunuri/eldoraui (« MIT License
//   Copyright (c) Mudunuri Bhaskara Karthikeya Varma »), pinned below. Everything in it is free.
// - Every item is read from the repository at the pinned commit: `apps/www/public/r/<name>.json`, and the
//   preview is the item's own example (`apps/www/registry/example/<name>-demo.tsx`) when it has one;
//   blocks render as they are.
// - Excluded by the owner's verdict: branded device mockups (iPhone, MacBook, Safari, iPad) and brand
//   logos or integrations (Clerk, GitHub and the logo clouds).
// - Adaptation: Dahomey tokens in light and dark, radii 6/8/12, decorative gradients flat, glows,
//   coloured shadows and blurred backdrops removed, react-icons swapped for lucide-react, next-themes
//   for a small kit that reads the page's mode, sample brands and people made neutral, stock photos
//   replaced by Dahomey's own photographs and bot portraits.
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { fetchText } from "../lib/fetch.mjs";
import { relPath } from "../lib/paths.mjs";
import { flattenGradients, flattenSvgGradients } from "./beui.mjs";
import { capRadii } from "./reactframe-kit.mjs";
import { flattenEffects } from "./aicanvas-shared.mjs";

export const SHA = "6bb8fd211ecbdfa983f5780bead27d9f3890f20a";
const REPO = "https://github.com/karthikmudunuri/eldoraui";
const RAW = `https://raw.githubusercontent.com/karthikmudunuri/eldoraui/${SHA}`;
const SITE = "https://www.eldoraui.site";
const here = dirname(fileURLToPath(import.meta.url));
const curation = JSON.parse(readFileSync(join(here, "eldoraui.curation.json"), "utf8"));
const cache = join(here, "../.cache/eldoraui");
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

/** react-icons the items use → their lucide-react equivalents (Dahomey ships no other icon package). */
const ICONS = curation.icons ?? {};
function swapIcons(code) {
  let out = code;
  const used = new Set();
  out = out.replace(/import\s*\{([^}]+)\}\s*from\s*["']react-icons\/\w+["'];?\n?/g, (_, names) => {
    for (const n of names.split(",").map((x) => x.trim()).filter(Boolean)) {
      if (!ICONS[n]) throw new Error(`no lucide equivalent for ${n}`);
      used.add(n);
    }
    return "";
  });
  if (!used.size) return out;
  const lucide = [...new Set([...used].map((n) => ICONS[n]))];
  for (const n of used) out = out.replace(new RegExp(`(?<![\\w.])${n}(?![\\w])`, "g"), ICONS[n]);
  return out.replace(/^((?:["']use client["'];?\s*\n)?)/, `$1import { ${lucide.join(", ")} } from "lucide-react";\n`);
}

/** next-themes is not a dependency: `useTheme` comes from a small kit that reads and sets the page's mode. */
const THEME_KIT = `"use client";

import { useCallback, useSyncExternalStore } from "react";

type Mode = "dark" | "light";

/** The page's mode: a data-theme attribute, else a \`dark\` class, else the system setting. */
function read(): Mode {
  const root = document.documentElement;
  const attr = root.getAttribute("data-theme");
  if (attr === "dark" || attr === "light") return attr;
  if (root.classList.contains("dark")) return "dark";
  if (root.classList.contains("light")) return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "class"] });
  return () => observer.disconnect();
}

/** The same shape as next-themes' \`useTheme\`, on the page's own mode. */
export function useTheme() {
  const mode = useSyncExternalStore(subscribe, read, () => "dark" as Mode);
  const setTheme = useCallback((next: string) => {
    const value: Mode = next === "light" ? "light" : next === "dark" ? "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    const root = document.documentElement;
    root.setAttribute("data-theme", value);
    root.classList.toggle("dark", value === "dark");
  }, []);
  return { theme: mode, resolvedTheme: mode, systemTheme: mode, setTheme };
}
`;

export default {
  id: "eldoraui",
  prefix: "eldoraui",
  name: "Eldora UI",
  homepage: SITE,
  registryUrl: `${RAW}/apps/www/registry.json`,
  itemUrl: (name) => `${RAW}/apps/www/public/r/${name}.json`,
  sourceUrls: [`${SITE}/r/`],
  folder: "eldoraui",
  // Blocks install as pages (`app/<x>/page.tsx`): in Dahomey each keeps its own folder.
  rel: (file) => relPath(file.path, { folder: "eldoraui" }),
  updatedAt: "2026-12-08",
  licence: {
    spdx: "MIT",
    copyright: "Copyright (c) Mudunuri Bhaskara Karthikeya Varma",
    url: `${REPO}/blob/${SHA}/LICENSE.md`,
    thirdParty: [
      `- Source: ${SITE} (components and blocks), read from the public repository ${REPO} at commit ${SHA} (apps/www/public/r/<name>.json and the example files).`,
      "- Licence: MIT, LICENSE.md of the repository (« MIT License  Copyright (c) Mudunuri Bhaskara Karthikeya Varma »).",
      "- Used in: `registry/dahomey/eldoraui/`, installed into `components/dahomey/eldoraui/`.",
      "- Changes: Dahomey tokens in light and dark, radii 6/8/12, decorative gradients made flat, glows, coloured shadows and blurred backdrops removed, react-icons replaced by lucide-react, sample brands and people made neutral, stock photos replaced by Dahomey's own photographs of Benin and bot portraits. Branded device mockups and brand logos are not imported.",
      "",
      'MIT License. Copyright (c) Mudunuri Bhaskara Karthikeya Varma. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.',
    ].join("\n"),
  },
  page: {
    route: "eldoraui",
    title: "Eldora UI",
    section: "composants",
    icon: "eldoraui",
    lead: "composants animés et blocs de page : textes qui apparaissent lettre par lettre, terminal qui s'écrit, carte aux repères, fonds animés, boutons et sections de site. Chaque élément garde sa démo d'origine et suit le mode clair ou sombre et les thèmes du site.",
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
    if (entry.type === "registry:example" || entry.type === "registry:style" || entry.name === "utils") return "an example, the style or utils (not an item)";
    return curation.exclude[entry.name] ? null : "not kept after review";
  },
  exclude: curation.exclude,
  prepare(item) {
    item.registryDependencies = (item.registryDependencies ?? []).filter((d) => d !== "utils");
    item.dependencies = (item.dependencies ?? []).filter((d) => !/^(react|next-themes|react-icons(\/\w+)?|motion\/react)$/.test(d)).map((d) => d);
    if ((item.files ?? []).some((f) => /from ["']motion\/react["']/.test(f.content ?? "")) && !item.dependencies.includes("motion")) item.dependencies.push("motion");
    if ((item.files ?? []).some((f) => /react-icons/.test(f.content ?? "")) && !item.dependencies.includes("lucide-react")) item.dependencies.push("lucide-react");
    item.description = curation.fr?.[item.name]?.[1] ?? item.description ?? "";
    return null;
  },
  transformSource(code) {
    return swapIcons(neutral(code)).replace(/(["'])next-themes\1/g, '"@/kit/use-theme"');
  },
  transformFile(code, { item }) {
    if (!item) return code;
    let out = baseUiPrimitives(houseStyle(swapMedia(code, { portraits: (curation.portraits ?? []).includes(item.name) })));
    out = applyPairs(out, curation.patches?.[item.name], item.name);
    return out;
  },
  extraFiles: [{ rel: "kit/use-theme.ts", title: "next-themes stand-in (Dahomey)", content: THEME_KIT, addTo: (item) => item.files.some((f) => /next-themes/.test(f.content ?? "")) }],
  // The item's own example in the repository (blocks render as they are).
  async demo(item) {
    if (support.has(item.name) || (curation.noDemo ?? []).includes(item.name)) return null;
    const name = curation.demoName?.[item.name] ?? `${item.name}-demo`;
    const path = `apps/www/registry/example/${name}.tsx`;
    let code;
    try {
      code = await fetchText(`${RAW}/${path}`, cache);
    } catch {
      return null;
    }
    if (!code || /^404/.test(code)) return null;
    const named = code.match(/export const ([A-Z]\w*)\s*=/)?.[1];
    if (named && !/export default/.test(code)) code += `\nexport default ${named};\n`;
    code = applyPairs(code, curation.demoSource?.[item.name], `demo source ${item.name}`);
    code = code.replace(/(\s\w+)="#(\d{3,6})"/g, '$1={"\\u0023$2"}');
    return { code: swapIcons(neutral(code)).replace(/(["'])next-themes\1/g, '"@/kit/use-theme"'), origin: path };
  },
  transformDemo(code, { item }) {
    let out = houseStyle(swapMedia(code, { portraits: (curation.portraits ?? []).includes(item.name) }));
    out = applyPairs(out, curation.demoPatches?.[item.name], `demo ${item.name}`);
    return out;
  },
  reportNotes: [
    `Read from the repository ${REPO} at commit ${SHA}: apps/www/public/r/<name>.json and each component's example file.`,
    "Branded device mockups (iPhone, MacBook, Safari, iPad) and brand logos or integrations are excluded by the licence verdict.",
  ],
};
