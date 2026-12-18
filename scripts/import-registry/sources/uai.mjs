// Uai (https://uaiblocks.dev): shadcn components and blocks with motion and micro-interactions built in
// (Tailwind v4, Radix), published from its repository.
//
// - Licence: MIT, LICENSE of the public repository github.com/victor-teles/uai (« MIT License
//   Copyright (c) 2026 Victor Mesquita »), pinned below. Everything in it is free.
// - The repository keeps one JSON per item (src/registry/uai/{components,blocks,lib}/<name>.json) and its
//   source files; the index is built here from the repository tree at the pinned commit. The preview of an
//   item is the site's own preview of it (src/components/registry/<group>/<name>-preview.tsx).
// - The shadcn/ui primitives the items import (toggle, collapsible, dropdown-menu…) are Uai's own copies
//   (src/components/ui, Radix), shipped with the items in primitives/ on the individual @radix-ui packages.
// - Uai's theme item (its palette) is not installed: the items read Dahomey's tokens; its motion utilities
//   (keyframes, animation and easing variables, the shimmer text) travel with uai-utils as CSS.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { fetchText } from "../lib/fetch.mjs";
import { relPath } from "../lib/paths.mjs";
import { spreadAsChild } from "../lib/as-child.mjs";
import { flattenGradients, flattenSvgGradients } from "./beui.mjs";
import { capRadii } from "./reactframe-kit.mjs";
import { flattenEffects } from "./aicanvas-shared.mjs";

export const SHA = "ab6847e2c32033a487025c9b2c178ea7c83ed224";
const REPO = "https://github.com/victor-teles/uai";
const RAW = `https://raw.githubusercontent.com/victor-teles/uai/${SHA}`;
const SITE = "https://uaiblocks.dev";
const here = dirname(fileURLToPath(import.meta.url));
const curation = JSON.parse(readFileSync(join(here, "uai.curation.json"), "utf8"));
const cache = join(here, "../.cache/uai");
const support = new Set(curation.support ?? []);

const NEUTRAL = Object.entries(curation.neutral ?? {}).sort((a, b) => b[0].length - a[0].length);
const neutral = (code) => NEUTRAL.reduce((out, [from, to]) => out.split(from).join(to), code);

/** Uai's own tokens onto Dahomey's (variables and the Tailwind classes made from them). */
const CSS_VARS = {
  "subtle-foreground": "muted-foreground",
  success: "brand-3",
  "success-ink": "brand-3",
  warning: "primary",
  "warning-ink": "primary",
  "destructive-ink": "destructive",
  "primary-ink": "primary",
  "border-strong": "border",
  // The site's own preview variables (its previews draw with them).
  "uai-accent": "primary",
  "uai-accent-foreground": "primary-foreground",
  "uai-border": "border",
  "uai-border-strong": "border",
  "uai-danger": "destructive",
  "uai-muted": "muted-foreground",
  "uai-subtle": "muted-foreground",
  "uai-success": "brand-3",
  "uai-surface": "surface-1",
  "uai-surface-raised": "surface-2",
  "uai-text": "foreground",
};
/** Pictures drawn as SVG data URIs keep their literal greys (CSS variables do not reach an image). */
const hideHex = (code) => code.replace(/#([0-9a-fA-F]{6})\b/g, "__KEEPHEX_$1__");
const showHex = (code) => code.replace(/__KEEPHEX_([0-9a-fA-F]{6})__/g, "#$1");

// ------------------------------------------------------------------ primitives
/** `import { Toggle as TogglePrimitive } from "radix-ui"` → the individual @radix-ui package. */
const RADIX = {
  Accordion: "accordion", AlertDialog: "alert-dialog", Avatar: "avatar", Checkbox: "checkbox", Collapsible: "collapsible", Dialog: "dialog",
  DropdownMenu: "dropdown-menu", Label: "label", Popover: "popover", Progress: "progress", RadioGroup: "radio-group", Select: "select",
  Separator: "separator", Slot: "slot", Tabs: "tabs", Toggle: "toggle", ToggleGroup: "toggle-group",
};
function unbundleRadix(code) {
  const pkgs = new Set();
  const out = code.replace(/import \{ (\w+)(?: as (\w+))? \} from "radix-ui";?/g, (_, name, alias) => {
    const pkg = `@radix-ui/react-${RADIX[name]}`;
    if (!RADIX[name]) throw new Error(`no @radix-ui package for ${name}`);
    pkgs.add(pkg);
    return `import * as ${alias ?? name} from "${pkg}";`;
  });
  return { code: out, pkgs: [...pkgs] };
}
/** Uai's primitives (src/components/ui), read at the pinned commit, with the primitives each one imports. */
const PRIMITIVES = new Map();
async function loadPrimitive(name) {
  if (PRIMITIVES.has(name)) return;
  PRIMITIVES.set(name, null);
  const raw = await fetchText(`${RAW}/src/components/ui/${name}.tsx`, cache);
  const { code, pkgs } = unbundleRadix(raw);
  const needs = [...code.matchAll(/from "@\/components\/ui\/([a-z-]+)"/g)].map((m) => m[1]);
  PRIMITIVES.set(name, { code: code.replace(/from "@\/components\/ui\/([a-z-]+)"/g, 'from "./$1"'), pkgs, needs });
  for (const n of needs) await loadPrimitive(n);
}
/** Every primitive an item's files import, with the ones those import. */
function primitivesOf(files) {
  const seen = new Set();
  const visit = (n) => {
    if (seen.has(n) || !PRIMITIVES.get(n)) return;
    seen.add(n);
    for (const m of PRIMITIVES.get(n).needs) visit(m);
  };
  for (const f of files) for (const m of (f.content ?? "").matchAll(/from "@\/components\/ui\/([a-z-]+)"/g)) visit(m[1]);
  return [...seen];
}

// ------------------------------------------------------------------ house style
function dropGlass(code) {
  return code
    .replace(/(?<![\w-])(?:[\w-]+:)*backdrop-(?:blur|saturate|brightness|contrast)(?:-[\w.[\]()/%-]+)?(?![\w-])/g, "")
    .replace(/(\bbackdropFilter\s*:\s*)(["'`])[^"'`]*\2/g, '$1"none"');
}
function dropGlowClasses(code) {
  return code
    .replace(/(?<![\w-])(?:[\w-]+:)*(?:shadow|drop-shadow)-\[[^\]\s]*\](?![\w-])/g, (cls) => (/0_0_|rgba?\(|#|var\(/.test(cls) ? "" : cls))
    .replace(/(?<![\w-])(?:[\w-]+:)*shadow-(?:primary|brand-2|brand-3|destructive)(?:\/[\d.]+)?(?![\w-])/g, "");
}
const houseStyle = (code) => flattenEffects(dropGlowClasses(dropGlass(flattenSvgGradients(flattenGradients(capRadii(code))))));

function applyPairs(code, pairs, where) {
  let out = code;
  for (const [from, to] of pairs ?? []) {
    if (!out.includes(from)) throw new Error(`patch for ${where} no longer applies: ${from.slice(0, 80)}`);
    out = out.split(from).join(to);
  }
  return out;
}

/** Imports as the importer resolves them: Uai's components by their repository path, primitives from primitives/. */
let COMPONENT_NAMES = new Set();
function aliases(code) {
  return code
    .replace(/(["'])@\/components\/ui\/uai\/([a-z0-9-]+)\1/g, (_, q, n) => `${q}@/src/registry/uai/${COMPONENT_NAMES.has(n) ? "components" : "blocks"}/${n}${q}`)
    .replace(/(["'])@\/components\/uai\/([a-z0-9-]+)\1/g, (_, q, n) => `${q}@/src/registry/uai/${COMPONENT_NAMES.has(n) ? "components" : "blocks"}/${n}${q}`)
    .replace(/(["'])@\/components\/ui\/([a-z-]+)\1/g, (_, q, n) => `${q}@/primitives/${n}${q}`);
}

/** The theme's motion utilities (keyframes, utilities) as CSS the uai-utils item installs. */
let THEME = null;

export default {
  id: "uai",
  prefix: "uai",
  name: "Uai",
  homepage: SITE,
  registryUrl: `${REPO}/tree/${SHA}/src/registry/uai`,
  folder: "uai",
  sourceUrls: [`${SITE}/r/`],
  updatedAt: "2026-12-08",
  rel: (file) => relPath(file.path, { folder: "uai" }),
  cssVars: CSS_VARS,
  licence: {
    spdx: "MIT",
    copyright: "Copyright (c) 2026 Victor Mesquita",
    url: `${REPO}/blob/${SHA}/LICENSE`,
    thirdParty: [
      `- Source: ${SITE} (components and blocks), read from the public repository ${REPO} at commit ${SHA} (src/registry/uai: each item's JSON and files; src/components/registry: the site's previews; src/components/ui: the shadcn/ui primitives Uai ships, Radix flavour).`,
      "- Licence: MIT, LICENSE of the repository (« MIT License  Copyright (c) 2026 Victor Mesquita »). The shadcn/ui primitives in `primitives/` keep shadcn/ui's MIT licence (Copyright (c) 2023 shadcn).",
      "- Used in: `registry/dahomey/uai/`, installed into `components/dahomey/uai/`; the motion utilities of Uai's theme in `styles/uai.css`.",
      "- Changes: Dahomey tokens in light and dark (Uai's own palette is not installed; its success, warning and ink tokens map onto Dahomey's), radii 6/8/12, decorative gradients made flat, glows and blurred backdrops removed, the `radix-ui` bundle replaced by the individual @radix-ui packages, sample brands and people made neutral. Brazil-specific payment and document items are not imported.",
      "",
      'MIT License. Copyright (c) 2026 Victor Mesquita. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.',
    ].join("\n"),
  },
  page: {
    route: "uai",
    title: "Uai",
    section: "composants",
    icon: "uai",
    lead: "composants et blocs d'application finis jusqu'au détail : agents et validation humaine, formulaires, commerce, données et écrans complets, avec de vraies micro-interactions. Chaque élément garde sa démo d'origine et suit le mode clair ou sombre et les thèmes du site.",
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
  equivalents: {},
  async loadIndex({ fetcher }) {
    const tree = await fetcher.getJson(`https://api.github.com/repos/victor-teles/uai/git/trees/${SHA}?recursive=1`);
    const paths = tree.tree.map((t) => t.path);
    const defs = paths.filter((p) => /^src\/registry\/uai\/(components|blocks|lib)\/[\w-]+\.json$/.test(p));
    COMPONENT_NAMES = new Set(defs.filter((p) => p.includes("/components/")).map((p) => p.match(/([\w-]+)\.json$/)[1]));
    this.previews = Object.fromEntries(paths.filter((p) => /^src\/components\/registry\/[\w-]+\/[\w-]+-preview\.tsx$/.test(p)).map((p) => [p.match(/([\w-]+)-preview\.tsx$/)[1], p]));
    const theme = await fetcher.getJson(`${RAW}/src/registry/uai/uai-theme.json`);
    const animations = Object.fromEntries(Object.entries(theme.cssVars.theme).filter(([k]) => !k.startsWith("color-")).map(([k, v]) => [`--${k}`, v]));
    THEME = { css: theme.css, animations };
    // The site's copy of those utilities (the items install them with uai-utils).
    const block = (sel, body, pad = "") => `${pad}${sel} {\n${Object.entries(body).map(([k, v]) => (typeof v === "object" ? block(k, v, `${pad}  `) : `${pad}  ${k}: ${v};`)).join("\n")}\n${pad}}`;
    const cssText = [
      [
      "/*",
      ` * Uai's motion utilities (keyframes, animation and easing variables, the shimmer text), from Uai (${SITE}),`,
      ` * repository ${REPO}, commit ${SHA}: src/registry/uai/uai-theme.json, without its palette (Dahomey's tokens instead).`,
      " * Copyright (c) 2026 Victor Mesquita. MIT licence. Generated by scripts/import-registry/sources/uai.mjs. See THIRD_PARTY.md.",
      " */",
      ].join("\n"),
      block("@theme inline", animations),
      ...Object.entries(theme.css).map(([sel, body]) => block(sel, body).replace(/var\(--subtle-foreground\)/g, "var(--muted-foreground)")),
      "",
    ].join("\n\n");
    const cssFile = join(here, "../../../apps/www/styles/uai.css");
    if (!existsSync(cssFile) || readFileSync(cssFile, "utf8") !== cssText) writeFileSync(cssFile, cssText);
    const items = [];
    for (const def of defs) {
      const item = await fetcher.getJson(`${RAW}/${def}`);
      for (const file of item.files) file.content = await fetchText(`${RAW}/${file.path}`, cache);
      items.push(item);
    }
    // Every primitive Uai ships (the previews use some the items do not).
    for (const p of paths.filter((x) => /^src\/components\/ui\/[a-z-]+\.tsx$/.test(x))) await loadPrimitive(p.match(/([a-z-]+)\.tsx$/)[1]);
    return { items };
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
    // The theme (Uai's palette) is not installed; primitives travel in primitives/, not from shadcn.
    const prims = [...new Set([...primitivesOf(item.files), ...(curation.demoPrimitives?.[item.name] ?? [])])];
    item.registryDependencies = (item.registryDependencies ?? []).filter((d) => !/uai-theme\.json$/.test(d) && !PRIMITIVES.has(d));
    item.dependencies = [...new Set([...(item.dependencies ?? []), ...prims.flatMap((p) => PRIMITIVES.get(p).pkgs)])];
    if (prims.some((p) => /from "lucide-react"/.test(PRIMITIVES.get(p).code)) && !item.dependencies.includes("lucide-react")) item.dependencies.push("lucide-react");
    if (prims.some((p) => /class-variance-authority/.test(PRIMITIVES.get(p).code)) && !item.dependencies.includes("class-variance-authority")) item.dependencies.push("class-variance-authority");
    item.primitives = prims;
    if (item.name === "uai-utils") {
      // The theme's animation and easing variables as utilities (a project gets the same classes).
      const utilities = Object.fromEntries(Object.entries(THEME.animations).map(([k, v]) => k.startsWith("--animate-")
        ? [`@utility ${k.slice(2)}`, { animation: v }]
        : [`@utility ${k.slice(2)}`, { "transition-timing-function": v }]));
      item.css = { ...JSON.parse(JSON.stringify(THEME.css).replace(/var\(--subtle-foreground\)/g, "var(--muted-foreground)")), ...utilities };
    }
    item.description = curation.fr?.[item.name]?.[1] ?? item.description ?? "";
    return null;
  },
  get extraFiles() {
    return [...PRIMITIVES.entries()].filter(([, p]) => p).map(([name, p]) => ({
      rel: `primitives/${name}.tsx`,
      title: `shadcn/ui ${name} (as shipped by Uai)`,
      content: spreadAsChild(aliasesUtils(p.code)),
      // Also the primitives an item's preview uses (a variant switcher), so the demo compiles.
      addTo: (item) => (item.primitives ?? []).includes(name) || (curation.demoPrimitives?.[item.name] ?? []).includes(name),
    }));
  },
  transformSource(code) {
    // Arbitrary font-family classes become Geist (the generic font mapping reads up to the next semicolon).
    return aliases(neutral(code)).replace(/\[font-family:[^\]\s]*\]/g, (m) => (/mono/i.test(m) ? "font-mono" : "font-sans"));
  },
  transformFile(code, { item }) {
    if (!item) return code;
    // Written as a spread, Radix's asChild survives the shadcn CLI in a Base UI project.
    let out = spreadAsChild(houseStyle(code));
    out = applyPairs(out, curation.patches?.[item.name], item.name);
    return out;
  },
  async demo(item) {
    if (support.has(item.name) || (curation.noDemo ?? []).includes(item.name)) return null;
    const path = this.previews?.[item.name];
    if (!path) return null;
    let code = await fetchText(`${RAW}/${path}`, cache);
    code = applyPairs(code, curation.demoSource?.[item.name], `demo source ${item.name}`);
    const first = code.match(/export function ([A-Z]\w*)/)?.[1];
    // The preview fills the stage's width, as the site's own stage does (blocks lay out with container queries).
    if (first && !/^export default/m.test(code)) code += `\nexport default function UaiStage() {\n  return (\n    <div className="w-full">\n      <${first} />\n    </div>\n  );\n}\n`;
    code = code.replace(/(\s\w+)="#(\d{3,6})"/g, '$1={"\\u0023$2"}');
    if ((curation.keepColours ?? []).includes(item.name)) code = hideHex(code);
    return { code: aliases(neutral(code)).replace(/\[font-family:[^\]\s]*\]/g, (m) => (/mono/i.test(m) ? "font-mono" : "font-sans")), origin: path };
  },
  transformDemo(code, { item }) {
    let out = houseStyle(showHex(code));
    out = applyPairs(out, curation.demoPatches?.[item.name], `demo ${item.name}`);
    return out;
  },
  reportNotes: [
    `Index built from the repository tree at commit ${SHA} (src/registry/uai/**/<name>.json); previews are the site's own (src/components/registry/<group>/<name>-preview.tsx).`,
    "Uai's theme item is not installed: its palette gives way to Dahomey's tokens, its motion utilities ship with uai-utils and in styles/uai.css on the site.",
    "Brazil-specific items (Pix, Boleto, CPF/CNPJ and CEP fields, Brazilian address form, installments) are excluded: national payment brands and documents.",
  ],
};

/** Primitives import the class merge helper as `@/lib/uai-utils`; it ships next to them. */
function aliasesUtils(code) {
  return code.replace(/(["'])@\/lib\/uai-utils\1/g, '"../lib/uai-utils"');
}
