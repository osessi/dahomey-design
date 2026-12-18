// Cojeev UI (000h by Cojeev): 172 components of a whole design system, served as a shadcn
// registry at https://cojeev.com/ui/r. Every component reads the system's CSS variables
// (`--v-*`, spacing, radii, motion) from one base item and styles itself with its own stylesheet.
//
// How it lands in Dahomey:
//   - the base item becomes `cojeev-core`; its tokens.css is rewritten as a bridge: every colour
//     variable points at a Dahomey token (so the components follow --primary, --brand-2/3, the
//     surfaces and the ten themes, light and dark), the shadcn role names are left to Dahomey, the
//     dark block goes (the tokens already flip), the bundled fonts go (Geist instead), and the
//     global element resets of base.css go (they would restyle the host page);
//   - each component imports its stylesheets (and the base ones) from its own file, as AtomLoader
//     does, instead of asking for lines in the project's globals.css;
//   - the 1,703 icons are out of scope; the design handoff folder (reference/) is never copied;
//   - demos come from the repository's own examples, pinned; their sketch images become real ones.
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { spreadAsChild } from "../lib/as-child.mjs";
import { fetchText } from "../lib/fetch.mjs";

const SHA = "81f1bc0331189b3d9729ed63609752332074228c";
const RAW = `https://raw.githubusercontent.com/luv-jeri/cojeev-ui/${SHA}`;
const cache = join(dirname(fileURLToPath(import.meta.url)), "../.cache/cojeev/repo");

const manifestSource = await fetchText(`${RAW}/components/examples/manifest.ts`, cache);
// Example files of the repository, and the `<Name>Example` functions each exports: items the
// manifest does not list (button, card, tabs…) have one there too.
const tree = JSON.parse(await fetchText(`https://api.github.com/repos/luv-jeri/cojeev-ui/git/trees/${SHA}?recursive=1`, cache));
const EXAMPLE_FILES = tree.tree.map((t) => t.path).filter((p) => /^components\/examples\/[\w-]+\.tsx$/.test(p));
const EXAMPLES = new Map(); // lower-case function name → { file, name }
for (const path of EXAMPLE_FILES) {
  const code = await fetchText(`${RAW}/${path}`, cache);
  const file = path.replace(/^components\/examples\/|\.tsx$/g, "");
  for (const [, name] of code.matchAll(/export function (\w+Example)\b/g)) if (!EXAMPLES.has(name.toLowerCase())) EXAMPLES.set(name.toLowerCase(), { file, name });
}
const exampleFor = (item) => MANIFEST[item] ?? EXAMPLES.get(`${item.replace(/-/g, "")}example`);
const MANIFEST = Object.fromEntries([...manifestSource.matchAll(/"([\w-]+)": \{ file: "([\w-]+)", name: "(\w+)"/g)].map(([, id, file, name]) => [id, { file, name }]));

// ---------------------------------------------------------------- the token bridge
// Cojeev colour variable → its Dahomey value. Every colour the source defines must be listed:
// an unlisted one stops the import (no grey or black fallback reaches the site).
const mix = (a, share, b = "var(--surface-1)") => `color-mix(in srgb, ${a} ${share}%, ${b})`;
const COLOURS = {
  "--v-pink": "var(--primary)",
  "--v-blue": "var(--brand-2)",
  "--v-olive": "var(--brand-3)",
  "--v-yellow": mix("var(--primary)", 55, "var(--background)"),
  "--v-canvas": "var(--background)",
  "--v-paper": "var(--surface-1)",
  "--v-beige": "var(--surface-3)",
  "--v-beige-2": "var(--surface-2)",
  "--v-cream-pill": "var(--surface-1)",
  "--v-ink": "var(--foreground)",
  "--v-structure": "var(--foreground)",
  "--on-structure": "var(--background)",
  "--structure-quiet": mix("var(--foreground)", 86, "var(--background)"),
  "--structure-line": mix("var(--foreground)", 62, "var(--background)"),
  "--structure-text": mix("var(--background)", 90, "var(--foreground)"),
  "--v-ink-soft": "var(--muted-foreground)",
  "--v-on-ink": "var(--background)",
  "--v-text": "var(--foreground)",
  "--v-text-2": "var(--muted-foreground)",
  "--v-text-3": "var(--faint)",
  "--v-skel-face": "var(--surface-2)",
  "--v-skel-sheen": "var(--surface-1)",
  "--v-skel-edge": "var(--border)",
  "--v-disabled-ink": "var(--faint)",
  "--v-disabled-face": "var(--surface-2)",
  "--v-disabled-edge": mix("var(--foreground)", 22, "transparent"),
  "--v-danger": "var(--destructive)",
  "--v-danger-ink": "var(--destructive)",
  "--v-danger-fill": "var(--destructive)",
  "--v-olive-ink": mix("var(--brand-3)", 78, "var(--foreground)"),
  "--v-accent-ink": mix("var(--primary)", 82, "var(--foreground)"),
  "--v-brand": "var(--primary)",
  "--v-border": "var(--border)",
  "--v-edge": mix("var(--foreground)", 30, "transparent"),
  "--switch-knob": "var(--surface-1)",
  "--switch-knob-on": "var(--primary-foreground)",
  "--surface-quiet": "var(--surface-1)",
  "--surface-work": mix("var(--brand-2)", 10),
  "--surface-automation": mix("var(--brand-3)", 10),
  "--surface-memory": mix("var(--brand-3)", 8),
  "--surface-library": mix("var(--primary)", 9),
  "--surface-ai": mix("var(--brand-2)", 8),
  "--surface-alert": mix("var(--destructive)", 10),
  "--sel-bg": mix("var(--primary)", 16),
  "--sel-edge": "var(--primary)",
  "--sel-ink": "var(--foreground)",
  "--status-ok-bg": mix("var(--brand-3)", 14),
  "--status-ok-ink": mix("var(--brand-3)", 70, "var(--foreground)"),
  "--status-warn-bg": mix("var(--primary)", 14),
  "--status-warn-ink": mix("var(--primary)", 70, "var(--foreground)"),
  "--status-danger-bg": mix("var(--destructive)", 14),
  "--status-danger-ink": mix("var(--destructive)", 75, "var(--foreground)"),
  "--status-info-bg": mix("var(--brand-2)", 14),
  "--status-info-ink": mix("var(--brand-2)", 70, "var(--foreground)"),
  "--status-pending-bg": "var(--surface-3)",
  "--status-pending-ink": "var(--muted-foreground)",
  "--v-scrim": mix("var(--background)", 72, "transparent"),
  "--v-disabled-fill": "var(--surface-2)",
  "--v-pink-deep": mix("var(--primary)", 84, "var(--foreground)"),
  "--v-olive-deep": mix("var(--brand-3)", 84, "var(--foreground)"),
  "--v-blue-deep": mix("var(--brand-2)", 84, "var(--foreground)"),
  "--v-yellow-deep": mix(mix("var(--primary)", 55, "var(--background)"), 84, "var(--foreground)"),
  "--v-pink-soft": mix("var(--primary)", 16),
  "--v-olive-soft": mix("var(--brand-3)", 16),
  "--v-blue-soft": mix("var(--brand-2)", 16),
  "--v-yellow-soft": mix(mix("var(--primary)", 55, "var(--background)"), 16),
  "--v-danger-soft": mix("var(--destructive)", 14),
  "--glide-bg": "var(--foreground)",
  "--glide-fg": "var(--background)",
  "--v-on-accent": "var(--primary-foreground)",
  "--ink-fixed": "var(--foreground)",
  "--cream-fixed": "var(--background)",
  "--mask-ink": "var(--foreground)",
  "--unavail-ink": "var(--faint)",
  "--alert-ink": "var(--muted-foreground)",
  "--btn-disabled-ink": "var(--faint)",
  "--nav-group-ink": "var(--faint)",
  "--muted-foreground-ink": "var(--muted-foreground)",
  "--muted-foreground-tinted": "var(--muted-foreground)",
  "--danger-deep": mix("var(--destructive)", 40),
  "--legacy-on-brand": "var(--primary-foreground)",
  "--legacy-accent-5": "var(--primary)",
  "--legacy-success": "var(--brand-3)",
  "--legacy-warning": "var(--primary)",
  "--legacy-info": "var(--brand-2)",
  "--legacy-danger-fill": "var(--destructive)",
  "--legacy-success-fill": "var(--brand-3)",
  "--rail-sel": mix("var(--foreground)", 10, "transparent"),
  "--rail-hover": mix("var(--foreground)", 6, "transparent"),
  "--shadow-float": "0 12px 32px -12px rgb(0 0 0 / 0.28)",
  "--shadow-lift": "0 1px 0 rgb(0 0 0 / 0.06)",
  "--font-display": "var(--font-geist-sans), ui-sans-serif, system-ui, sans-serif",
  "--font-text": "var(--font-geist-sans), ui-sans-serif, system-ui, sans-serif",
};
// shadcn role names: Dahomey (and any shadcn project) defines them already.
const ROLES = /^--(background|foreground|card|card-foreground|popover|popover-foreground|primary|primary-foreground|secondary|secondary-foreground|accent|accent-foreground|muted|muted-foreground|border|input|ring|destructive|destructive-foreground)$/;
// shadcn names Cojeev gives its own meaning: renamed everywhere so a project's values stay.
const RENAMED = {
  "--chart-1": "--v-chart-1",
  "--chart-2": "--v-chart-2",
  "--chart-3": "--v-chart-3",
  "--chart-4": "--v-chart-4",
  "--chart-5": "--v-chart-5",
  "--sidebar": "--v-sidebar",
  "--sidebar-foreground": "--v-sidebar-foreground",
  "--sidebar-muted": "--v-sidebar-muted",
  "--sidebar-primary": "--v-sidebar-primary",
  "--font-mono": "--v-font-mono",
};
const RENAMED_VALUES = {
  "--v-chart-1": "var(--primary)",
  "--v-chart-2": "var(--brand-2)",
  "--v-chart-3": "var(--brand-3)",
  "--v-chart-4": mix("var(--primary)", 55, "var(--background)"),
  "--v-chart-5": "var(--foreground)",
  "--v-sidebar": "var(--v-structure)",
  "--v-sidebar-foreground": "var(--on-structure)",
  "--v-sidebar-muted": mix("var(--background)", 70, "var(--foreground)"),
  "--v-sidebar-primary": "var(--primary)",
  "--v-font-mono": "var(--font-geist-mono), ui-monospace, monospace",
};
const isColour = (value) => /#[\da-f]{3,8}\b|\brgba?\(|\bhsla?\(|\boklch\(/i.test(value);

/** Cojeev's tokens.css as a bridge onto Dahomey's tokens. */
export function bridgeTokens(css) {
  const root = css.slice(css.indexOf(":root{") + 6, css.indexOf("/* dark */"));
  const motion = css.slice(css.indexOf("@media (prefers-reduced-motion:reduce)"));
  const decls = [...root.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/(--[\w-]+)\s*:\s*([^;]*);/g)].map(([, name, value]) => [name, value.trim()]);
  const out = [];
  const missing = [];
  for (const [name, value] of decls) {
    if (ROLES.test(name)) continue;
    const own = RENAMED[name] ?? name;
    const next = RENAMED_VALUES[own] ?? COLOURS[own] ?? value;
    if (isColour(next) && !/^0 1/.test(next)) missing.push(`${name}: ${value}`);
    out.push(`  ${own}: ${next};`);
  }
  for (const [name, value] of Object.entries(COLOURS)) if (!decls.some(([n]) => n === name)) out.push(`  ${name}: ${value};`);
  if (missing.length) throw new Error(`cojeev: colours without a Dahomey token:\n${missing.join("\n")}`);
  return [
    "/* Cojeev's tokens, bridged onto Dahomey's: every colour is a Dahomey token, so the components",
    "   follow the theme (light and dark, the ten presets). Spacing, radii, type and motion are Cojeev's. */",
    ":root {",
    ...out,
    "}",
    motion.trim(),
    "",
  ].join("\n");
}

/** base.css without its global element resets (body, headings, links, images): they would restyle the host page. */
export function scopedBase(css) {
  const start = css.indexOf("@layer base {");
  if (start < 0) throw new Error("cojeev: base.css has no @layer base");
  let depth = 0;
  let end = start;
  for (let i = css.indexOf("{", start); i < css.length; i++) {
    if (css[i] === "{") depth++;
    if (css[i] === "}" && --depth === 0) {
      end = i + 1;
      break;
    }
  }
  return `${css.slice(0, start)}${css.slice(end)}`.replace(/\n{3,}/g, "\n\n");
}

// Decorative gradients (washes, two-hue fills, glossy shading) become the flat colour they fade
// from: the house style has no decorative gradients. Functional ones (masks, hatching, dot
// patterns, the pigment and contour fields whose look is the wash itself) are kept and flagged.
const FLATTEN = [
  ["linear-gradient(180deg, var(--v-beige-2), var(--v-beige))", "var(--v-beige)"],
  ["radial-gradient(ellipse at 36% 22%, var(--v-paper), var(--v-beige))", "var(--v-beige)"],
  ["radial-gradient(ellipse at 36% 22%, var(--background), var(--primary) 65%, var(--primary))", "var(--primary)"],
  ["linear-gradient(var(--v-yellow-soft), transparent 55%)", "transparent"],
  ["radial-gradient(ellipse at 30% 15%, var(--v-pink-soft), transparent 70%),\n    var(--v-canvas)", "var(--v-canvas)"],
  ["linear-gradient(150deg,var(--v-pink),var(--v-blue))", "var(--v-pink)"],
  ["radial-gradient(ellipse at center,var(--v-paper),transparent 65%)", "transparent"],
  ["linear-gradient(135deg,color-mix(in oklab,var(--v-pink) 20%,var(--v-canvas)),var(--v-canvas))", "var(--v-canvas)"],
];
const flatten = (code, path) => {
  let out = code;
  for (const [from, to] of FLATTEN) out = out.split(from).join(to);
  // The 3D fallback's glossy shading: a flat face in the scene colour.
  if (path.endsWith("shape-scene.css")) out = out.replace(/background: linear-gradient\(145deg, color-mix\(in srgb, var\(--scene-color\) 65%, white\)[^;]*;/, "background: var(--scene-color);");
  return out;
};

// The stylesheets every component needs, from the base item.
const BASE_STYLES = ["styles/tokens.css", "styles/base.css", "styles/morph.css", "styles/flow-press.css"];
const DROPPED_BASE = [/styles\/fonts\.css$/, /scripts\/materialize-fonts\.mjs$/, /^reference\//, /styles\/theme\.css$/];

const CATEGORIES = {
  Actions: "actions",
  Forms: "formulaires",
  Layout: "mise-en-page",
  Navigation: "navigation",
  "Data display": "affichage",
  Feedback: "retours",
  Conversation: "conversation",
  Charts: "graphiques",
  Typography: "typographie",
  Effects: "effets",
  "Visual effects": "effets",
  Motion: "effets",
  Backgrounds: "fonds",
  "Subtle backgrounds": "fonds",
  "3D": "sculptures",
  Creative: "creatif",
  Composition: "compositions",
  Tools: "outils",
};

// The examples draw sketch images (pastel SVG washes) for their galleries, avatars and dialogs:
// the demos show real photographs of Benin instead (CC0, public/demo-media/benin, THIRD_PARTY.md).
const PHOTOS = [
  ["fort-ouidah", "Le fort portugais de Ouidah, ses murs rouges sous les arbres"],
  ["vodoun-ouidah", "Danseurs et costumes à la fête du Vodoun de Ouidah"],
  ["tete-royale", "Tête royale en bronze du royaume du Bénin"],
  ["place-maro", "La place Maro à Ouidah, son nom en mosaïque"],
  ["masque", "Masque yoruba en bois sculpté, Bénin"],
  ["mosquee-ouidah", "La mosquée de Ouidah, minaret ocre sur ciel clair"],
  ["leopard", "Léopard en ivoire du royaume du Bénin"],
  ["vendeur-ouidah", "Un vendeur de chapeaux de paille à Ouidah"],
  ["cite-ouidah", "L'entrée de la cité historique de Ouidah"],
];
const MEDIA_FILE = [
  "/** Photographs of Benin for the demos (CC0, see THIRD_PARTY.md). */",
  `const PHOTOS = ${JSON.stringify(PHOTOS.map(([file, alt]) => ({ src: `/demo-media/benin/${file}.jpg`, alt })), null, 2)};`,
  "",
  "export const demoPhoto = (n: number) => PHOTOS[((n % PHOTOS.length) + PHOTOS.length) % PHOTOS.length].src;",
  "export const demoPhotoAlt = (n: number) => PHOTOS[((n % PHOTOS.length) + PHOTOS.length) % PHOTOS.length].alt;",
  "",
].join("\n");

/** Swaps the examples' sketch images for photographs, and their alt texts with them. */
export function withPhotos(code) {
  let n = 0;
  let out = code
    .replace(/function portrait\(index: number\) \{[\s\S]*?\n\}/, "function portrait(index: number) {\n  return demoPhoto(index);\n}")
    .replace(/`data:image\/svg\+xml,\$\{encodeURIComponent\(([`'])[\s\S]*?\1\)\}`/g, (lit) => {
      const index = lit.match(/\[(\w+) % \d\]/)?.[1];
      return index ? `demoPhoto(${index} + ${n++})` : `demoPhoto(${n++})`;
    })
    .replace(/alt: `\$\{name\.replaceAll\("-", " "\)\} [^`]*`/g, (m, at, all) => `alt: demoPhotoAlt(${[...all.slice(0, at).matchAll(/\(\[name, path\], (\w+)\)/g)].pop()?.[1] ?? 0})`)
    .replace(/alt="[^"]*(?:sun|hills|contours)[^"]*"/g, "alt={demoPhotoAlt(0)}")
    .replace(/const alts = \[[\s\S]*?\];/, "const alts = [demoPhotoAlt(0), demoPhotoAlt(1), demoPhotoAlt(2)];");
  if (/demoPhoto/.test(out) && !/from "\.\/media"/.test(out)) out = out.replace(/^(import [^\n]*\n)/m, `import { demoPhoto, demoPhotoAlt } from "./media";\n$1`);
  return out;
}

const MIT = "MIT License. Copyright (c) 2026 Sanjay Kumar. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the \"Software\"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED \"AS IS\", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.";

/**
 * An example file without what it shows of excluded items: their imports, and every top-level
 * declaration that uses them (an example file holds the examples of several components).
 */
export function withoutExcluded(code, excluded) {
  let out = code;
  const names = [];
  out = out.replace(/^import \{([^}]*)\} from "@\/registry\/cojeev\/ui\/([\w-]+)";?\n/gm, (line, ids, item) => {
    if (!excluded.includes(item)) return line;
    names.push(...ids.split(",").map((s) => s.trim().replace(/^type\s+/, "").split(/\s+as\s+/).pop()).filter(Boolean));
    return "";
  });
  if (!names.length) return out;
  // Top-level blocks: from one line starting a declaration to the next.
  const parts = out.split(/\n(?=(?:export )?(?:default )?(?:function|const|type|interface|class) )/);
  const uses = new RegExp(`\\b(${names.join("|")})\\b`);
  return parts.filter((part) => !uses.test(part)).join("\n");
}

export default {
  id: "cojeev",
  prefix: "cojeev",
  name: "Cojeev UI",
  homepage: "https://cojeev.com/ui",
  registryUrl: "https://cojeev.com/ui/r/registry.json",
  itemUrl: (name) => `https://cojeev.com/ui/r/${name}.json`,
  namespace: "@cojeev",
  sourceUrls: ["https://cojeev.com/ui/r/", "https://luv-jeri.github.io/cojeev-ui/r/"],
  licence: {
    spdx: "MIT",
    copyright: "Copyright (c) 2026 Sanjay Kumar",
    url: "https://github.com/luv-jeri/cojeev-ui",
    thirdParty: [
      `- Source: https://cojeev.com/ui (registry https://cojeev.com/ui/r, repository https://github.com/luv-jeri/cojeev-ui, demos at commit ${SHA.slice(0, 7)}).`,
      "- Licence: MIT, LICENCE file of the repository (« MIT License  Copyright (c) 2026 Sanjay Kumar »). The notices the library ships (NOTICES.txt: MIT, and the Lucide ISC and Feather MIT notices of the icon geometry) are installed with `cojeev-core`.",
      "- Used in: `registry/dahomey/cojeev/`, installed into `components/dahomey/cojeev/`; the demos in `components/imported/demos/cojeev/` (site previews only).",
      "- Changes: Dahomey paths; the colour tokens bridged onto Dahomey's (`styles/tokens.css`); `data-mode` read as Dahomey's `data-theme`; the shadcn names `--chart-*`, `--sidebar*` and `--font-mono` renamed `--v-*`; the global resets of base.css removed; each component imports its stylesheets. The 1,703 icons and the design handoff folder (`reference/`) are not imported.",
      "- Fonts: Cojeev bundles DM Sans and Bricolage Grotesque (SIL Open Font License 1.1, « Copyright 2014 The DM Sans Project Authors », « Copyright 2022 The Bricolage Grotesque Project Authors »). Dahomey does not ship them: the components use Geist. The notices are kept here as the library asks.",
      "- Icons: the icon geometry Cojeev derives from Lucide (ISC License, Copyright (c) for portions of Lucide are held by Cole Bemis 2013-2022 as part of Feather (MIT). All other copyright (c) for Lucide are held by Lucide Contributors 2022) and Feather (MIT License, Copyright (c) 2013-2023 Cole Bemis) keeps those notices in `lib/icon-data.ts`, `lib/lucide-icon-data.ts` and NOTICES.txt.",
      "",
      MIT,
    ].join("\n"),
  },
  scheme: "light",
  cssVars: RENAMED,
  skip: (entry) => (entry.type === "registry:component" ? "out of scope: icon (the 1,703 Lucide and Feather derived icons)" : null),
  slug: (name) => (name === "cojeev" ? "core" : name),
  title: (item) => (item.name === "cojeev" ? "Cojeev core" : item.title),
  rel: (file) => file.path.replace(/^registry\/cojeev\//, ""),
  async prepare(item) {
    // Styles reach a component through its own imports, not through lines in globals.css.
    delete item.css;
    delete item.cssVars;
    if (item.name !== "cojeev") return null;
    item.files = item.files
      .filter((f) => !DROPPED_BASE.some((re) => re.test(f.path)))
      .map((f) => {
        if (f.path.endsWith("styles/tokens.css")) return { ...f, content: bridgeTokens(f.content) };
        if (f.path.endsWith("styles/base.css")) return { ...f, content: scopedBase(f.content) };
        if (f.path.endsWith("NOTICES.txt")) return { ...f, type: "registry:file", target: "components/dahomey/cojeev/NOTICES.txt" };
        return f;
      });
    if (item.files.some((f) => /reference\/|fonts\.css/.test(f.path))) throw new Error("cojeev: handoff or font files left in the core item");
    return null;
  },
  transformSource(code, { file, item }) {
    let out = spreadAsChild(flatten(code, file.path))
      .replace(/data-mode/g, "data-theme")
      .replace(/dataset\.mode\b/g, "dataset.theme")
      // Tailwind utilities from Cojeev's @theme bridge, which Dahomey does not ship.
      .replace(/(?<![\w-])font-(display|text)(?![\w-])(?=[^"'`]*["'`])/g, "font-sans");
    // The component's stylesheets, then the core ones, imported by the component itself.
    if (/registry\/cojeev\/ui\/[^/]+\.tsx$/.test(file.path)) {
      const own = item.files.filter((f) => f.path.endsWith(".css")).map((f) => f.path.replace(/^registry\/cojeev\//, ""));
      const sheets = [...BASE_STYLES, ...own.filter((p) => !BASE_STYLES.includes(p))];
      const imports = sheets.map((p) => `import "../${p}";`).join("\n");
      out = /^\s*["']use client["'];?/.test(out) ? out.replace(/^(\s*["']use client["'];?[^\n]*\n)/, `$1${imports}\n`) : `${imports}\n${out}`;
    }
    return out;
  },
  page: {
    route: "cojeev",
    title: "Cojeev",
    section: "composants",
    icon: "cojeev",
    lead: "Un système complet aux gestes vivants : formulaires, superpositions, graphiques, typographie animée, fonds et sculptures. Ses jetons pointent sur ceux de Dahomey : chaque composant suit ton thème, en clair comme en sombre.",
  },
  preview: { size: "md", interactive: true, width: 520 },
  categories: {
    actions: "Actions",
    formulaires: "Formulaires",
    "mise-en-page": "Mise en page",
    navigation: "Navigation",
    affichage: "Affichage",
    retours: "Retours",
    conversation: "Conversation",
    graphiques: "Graphiques",
    typographie: "Typographie",
    effets: "Effets",
    fonds: "Fonds",
    sculptures: "Sculptures 3D",
    creatif: "Créatif",
    compositions: "Compositions",
    outils: "Outils",
    fondations: "Fondations",
  },
  category: (item) => (item.name === "cojeev" ? "fondations" : (CATEGORIES[item.meta?.category] ?? "affichage")),
  demoOnly: true,
  async demo(item) {
    const entry = exampleFor(item.name);
    if (!entry) return null;
    const excluded = [...Object.keys(this.exclude), "preview"];
    const code = withoutExcluded(await fetchText(`${RAW}/components/examples/${entry.file}.tsx`, cache), excluded);
    if (!code.includes(`function ${entry.name}`)) return null;
    return { code: `${code}\nexport default ${entry.name};\n`, origin: `components/examples/${entry.file}.tsx` };
  },
  async demoFiles() {
    const types = await fetchText(`${RAW}/components/examples/types.ts`, cache);
    return { "types.tsx": types.replace(/@\/registry\/cojeev\//g, "@/registry/dahomey/cojeev/"), "media.tsx": MEDIA_FILE };
  },
  transformDemo: (code) => withPhotos(code.replace(/data-mode/g, "data-theme")),
  reportNotes: [
    "The base item is `cojeev-core`: the bridged tokens, the motion engine, the shared libraries and the notices. Every component installs it.",
    "Colours: every Cojeev colour variable points at a Dahomey token (see `bridgeTokens` in the source config); an unmapped colour stops the import.",
    "Fonts: DM Sans and Bricolage Grotesque are not shipped; Geist replaces them. The icons (1,703) and `reference/` (design handoff) are out of scope.",
  ],
  exclude: {
    "buy-me-coffee": "a donation widget with its own illustration and copy, not a fit for the library",
    "theme-toggle": "switches the page's theme, which Dahomey's own theme controls already do",
    "hero-button": "its white pill clips its label in dark mode (contact sheet)",
    "depth-background": "blurred glowing colour dots: halos are not in the house style",
    "portal-field": "a glowing halo around its shape: halos are not in the house style",
    "pigment-field": "soft glowing colour washes: decorative gradients are not in the house style",
    "dither-sculpture": "renders an empty stage at catalogue size (contact sheet)",
    "ink-sculpture": "renders an empty stage at catalogue size (contact sheet)",
    "glyph-sculpture": "renders an empty stage at catalogue size (contact sheet)",
    "glass-sculpture": "draws on a grey square that ignores the theme (contact sheet)",
    "flow-sculpture": "a tiny shape lost in a dense control panel (contact sheet)",
    "particle-sculpture": "a pale blob lost in a dense control panel (contact sheet)",
    "sculpture-orbit": "a dense control panel around a small drawing (contact sheet)",
    "semantic-bloom": "its demo spells the source's brand name (contact sheet)",
    "compact-dashboard": "marked historical by the source (use work-side-panel); same demo",
  },
};
