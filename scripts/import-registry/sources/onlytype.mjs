// 0nlyType (thedirectors.agency/ui): a typographic design system, served as a shadcn registry at
// https://thedirectors.agency/ui/r. Every component reads `--ot-*` variables from one base item
// and styles itself with its own stylesheet; the look is the type: a grotesque voice (Archivo)
// and an italic serif expression (Bodoni Moda).
//
// How it lands in Dahomey (as Cojeev does):
//   - the base item becomes `ot-core`; its tokens.css is bridged onto Dahomey's tokens (paper,
//     ink, accent and signal follow the theme, light and dark), the schemes, keys, pairs and the
//     nocturne block go (Dahomey's tokens already flip), the page-wide reset of base.css goes;
//   - fonts: only the default pair the components are drawn with (Archivo and Bodoni Moda, OFL,
//     woff2 inlined in fonts.css as the source ships them); the three other pairs are not imported;
//   - each component imports its stylesheets from its own file;
//   - the signs (icons) are out of scope, except the eight the sign demo draws; the theme
//     controls (appearance, mode-toggle) drive 0nlyType's own schemes and are left out; the
//     instruction kit, CLAUDE.md and AGENTS.md are never copied;
//   - demos come from the repository's examples, pinned.
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { spreadAsChild } from "../lib/as-child.mjs";
import { fetchText } from "../lib/fetch.mjs";

const SHA = "0d32592ad56bc7c2a93d8c57b3e2f5018d01a504";
const RAW = `https://raw.githubusercontent.com/luv-jeri/0nlyType/${SHA}`;
const cache = join(dirname(fileURLToPath(import.meta.url)), "../.cache/onlytype/repo");
const HOME = "https://thedirectors.agency/ui";

const mix = (a, share, b) => `color-mix(in srgb, ${a} ${share}%, ${b})`;
// 0nlyType colour → Dahomey value. Unlisted colours stop the import.
const COLOURS = {
  "--ot-paper": "var(--background)",
  "--ot-ink": "var(--foreground)",
  "--ot-graphite": mix("var(--foreground)", 84, "var(--background)"),
  "--ot-pencil": "var(--muted-foreground)",
  "--ot-accent": "var(--primary)",
  "--ot-signal": "var(--destructive)",
  "--ot-mark": mix("var(--primary)", 30, "var(--background)"),
  "--ot-on-mark": "var(--foreground)",
};
const isColour = (v) => /#[\da-f]{3,8}\b|\brgba?\(|\bhsla?\(|\boklch\(/i.test(v);

/** tokens.css: the first :root block bridged, the reduced-motion block kept, the rest dropped. */
export function bridgeTokens(css) {
  const start = css.indexOf(":root {");
  const end = css.indexOf("\n}", start);
  const body = css.slice(start + 7, end);
  const decls = [...body.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/(--[\w-]+|color-scheme|interpolate-size)\s*:\s*([^;]*);/g)].map(([, n, v]) => [n, v.trim()]);
  const missing = [];
  const lines = decls
    .filter(([n]) => n !== "color-scheme")
    .map(([n, v]) => {
      const next = COLOURS[n] ?? v;
      if (isColour(next)) missing.push(`${n}: ${v}`);
      return `  ${n}: ${next};`;
    });
  if (missing.length) throw new Error(`onlytype: colours without a Dahomey token:\n${missing.join("\n")}`);
  const motion = css.slice(css.indexOf("@media (prefers-reduced-motion: reduce)"));
  return [
    "/* 0nlyType's tokens, bridged onto Dahomey's: paper, ink, accent and signal are Dahomey tokens, so the",
    "   components follow the theme (light and dark, the ten presets). Type, space and tempo are 0nlyType's. */",
    ":root {",
    ...lines,
    "}",
    "",
    motion.trim(),
    "",
  ].join("\n");
}

/** base.css without its page-wide reset (body, headings, selection, scrollbars): it would restyle the host page. */
export function scopedBase(css) {
  const a = css.indexOf("/* ── base ── */");
  const b = css.indexOf("/* ── motion ──");
  if (a < 0 || b < 0) throw new Error("onlytype: base.css sections not found");
  // What the reset gave the page, given to 0nlyType's own pieces only: the voice and its rendering.
  const scoped = [
    "/* The voice for 0nlyType's pieces only (the page-wide reset that set it on body is not shipped). */",
    ':where([class^="ot-"], [class*=" ot-"]) {',
    "    font-family: var(--font-ot-voice);",
    "    font-kerning: normal;",
    "    font-optical-sizing: auto;",
    "    -webkit-font-smoothing: antialiased;",
    "  }",
    "",
    "  ",
  ].join("\n");
  return css.slice(0, a) + scoped + css.slice(b);
}

const BASE_STYLES = ["styles/tokens.css", "styles/fonts.css", "styles/base.css"];
const SIGNS_KEPT = ["sign-arrow-right-dots", "sign-close-dots", "sign-home-dots", "sign-mail-dots", "sign-mail-fill", "sign-search-dots", "sign-search-fill", "sign-search-words"];

const CATEGORY = {
  actions: ["button", "button-group", "toggle", "toggle-group", "link", "dropdown-menu", "context-menu", "menubar", "command", "command-line", "kbd", "source"],
  formulaires: ["checkbox", "radio-group", "switch", "slider", "dial", "picks", "field", "select", "combobox", "input-group", "input-otp", "number-input", "calendar", "date-picker", "form", "dropzone", "questionnaire", "timer"],
  navigation: ["tabs", "pagination", "breadcrumb", "navigation-menu", "sidebar", "steps", "reading-trail", "tour", "segue"],
  "mise-en-page": ["accordion", "collapsible", "card", "sheet", "drawer", "dialog", "popover", "hover-card", "tooltip", "resizable", "scroll-area", "scrollbar", "aspect-ratio", "carousel", "grid", "tiling", "swapy", "rows", "corners", "figure"],
  donnees: ["table", "data-table", "chart", "area-chart", "line-chart", "pie-chart", "radar-chart", "radial-chart", "stat", "meter", "progress", "measure", "fraction", "tree", "activity-feed", "waterfall"],
  conversation: ["message", "marker", "attachment", "thread", "agent-chat", "agent-state"],
  retours: ["toast", "alert", "note", "empty", "skeleton", "spinner", "badge", "avatar", "item"],
  typographie: ["typography", "meta", "calligram", "contour", "text-ribbon", "word-relay", "marquee", "melody", "reverb", "gather", "wake", "scroll-expand"],
  signes: ["sign", ...SIGNS_KEPT],
};
const categoryOf = (name) => (name === "0nlytype" ? "fondations" : (Object.entries(CATEGORY).find(([, names]) => names.includes(name))?.[0] ?? "typographie"));

const MIT = "MIT License. Copyright (c) 2026 Sanjay Kumar. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the \"Software\"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED \"AS IS\", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.";

const STATE_FILE = [
  'import * as React from "react";',
  "",
  "/** One cell of a states row: a small label over the item, pinned in that state. */",
  "export function State({ label, children }: { label: string; children: React.ReactNode }) {",
  "  return (",
  '    <div className="grid justify-items-start gap-2">',
  '      <span className="font-mono text-[11px] text-muted-foreground">{label}</span>',
  "      {children}",
  "    </div>",
  "  );",
  "}",
  "",
].join("\n");

export default {
  id: "onlytype",
  prefix: "ot",
  name: "0nlyType",
  homepage: HOME,
  registryUrl: `${HOME}/r/registry.json`,
  itemUrl: (name) => `${HOME}/r/${name}.json`,
  namespace: "@0nlytype",
  sourceUrls: [`${HOME}/r/`],
  licence: {
    spdx: "MIT",
    copyright: "Copyright (c) 2026 Sanjay Kumar",
    url: "https://github.com/luv-jeri/0nlyType",
    thirdParty: [
      `- Source: ${HOME} (registry ${HOME}/r, repository https://github.com/luv-jeri/0nlyType, demos at commit ${SHA.slice(0, 7)}).`,
      "- Licence: MIT, LICENCE file of the repository (« MIT License  Copyright (c) 2026 Sanjay Kumar »), installed with `ot-core` as `LICENCE-0nlytype.md` next to FONT-NOTICES.md; ICON-NOTICES.md is installed with the sign component.",
      "- Used in: `registry/dahomey/onlytype/`, installed into `components/dahomey/onlytype/`; the demos in `components/imported/demos/onlytype/` (site previews only).",
      "- Changes: Dahomey paths; the colour tokens bridged onto Dahomey's (`styles/tokens.css`); the schemes, keys, alternative font pairs and night mode of 0nlyType removed (Dahomey's themes drive the colours); the page-wide reset of base.css removed; each component imports its stylesheets. Not imported: the other signs (icons), the appearance and mode-toggle controls, the instruction kit, CLAUDE.md and AGENTS.md.",
      "- Fonts (SIL Open Font License 1.1, https://openfontlicense.org), only the pair the components are drawn with, as woff2 inlined in `styles/fonts.css` (Latin subsets from Fontsource, unmodified): Archivo, « Copyright 2020 The Archivo Project Authors (https://github.com/Omnibus-Type/Archivo) »; Bodoni Moda, « Copyright 2020 The Bodoni Moda Project Authors (https://github.com/indestructible-type/Bodoni) ». The full notices, with the licence text, are in FONT-NOTICES.md, installed with `ot-core`. The other six faces of 0nlyType (Schibsted Grotesk, Newsreader, Instrument Sans, EB Garamond, Bricolage Grotesque, Cormorant) are not shipped.",
      "- Icons: the sign geometry comes from Lucide (ISC License, « Copyright (c) 2026 Lucide Icons and Contributors »), partly derived from Feather (MIT License, « Copyright (c) 2013-present Cole Bemis »); see ICON-NOTICES.md.",
      "",
      MIT,
    ].join("\n"),
  },
  scheme: "light",
  skip(entry) {
    if (entry.name.startsWith("sign-") && !SIGNS_KEPT.includes(entry.name)) return "out of scope: sign (icon), only the eight the sign demo draws are imported";
    if (/^fonts-(press|paris|salon)$/.test(entry.name)) return "alternative font pair: only the default pair is shipped";
    if (entry.name === "ai") return "documentation kit (markdown contracts and instruction files), not a component";
    if (entry.name === "appearance" || entry.name === "mode-toggle") return "drives 0nlyType's own schemes and night mode, which Dahomey's themes replace";
    return null;
  },
  slug: (name) => (name === "0nlytype" ? "core" : name),
  title: (item) => (item.name === "0nlytype" ? "0nlyType core" : item.title),
  rel: (file) => {
    if (file.path === "FONT-NOTICES.md") return "styles/FONT-NOTICES.md";
    if (file.path === "LICENCE") return "styles/LICENCE-0nlytype.md";
    if (file.path === "ICON-NOTICES.md") return "signs/ICON-NOTICES.md";
    return file.path.replace(/^registry\/0nlytype\//, "");
  },
  async prepare(item) {
    delete item.css;
    delete item.cssVars;
    if (item.files.some((f) => /(^|\/)(CLAUDE|AGENTS)\.md$/.test(f.path))) return "carries instruction files";
    if (item.name !== "0nlytype") return null;
    item.files = item.files.map((f) => {
      if (f.path.endsWith("styles/tokens.css")) return { ...f, content: bridgeTokens(f.content) };
      if (f.path.endsWith("styles/base.css")) return { ...f, content: scopedBase(f.content) };
      if (/\.md$|LICENCE$/.test(f.path)) return { ...f, type: "registry:file" };
      return f;
    });
    return null;
  },
  transformSource(code, { file, item }) {
    let out = spreadAsChild(code)
      // The voice and the expression keep their faces: named like font variables so the font mapping leaves them.
      .replace(/--ot-voice\b(?!-)/g, "--font-ot-voice")
      .replace(/--ot-expression\b(?!-)/g, "--font-ot-expression");
    if (/registry\/0nlytype\/ui\/[^/]+\.tsx$/.test(file.path)) {
      const own = item.files.filter((f) => f.path.endsWith(".css")).map((f) => f.path.replace(/^registry\/0nlytype\//, ""));
      const imports = [...BASE_STYLES, ...own.filter((p) => !BASE_STYLES.includes(p))].map((p) => `import "../${p}";`).join("\n");
      out = /^\s*["']use client["'];?/.test(out) ? out.replace(/^(\s*["']use client["'];?[^\n]*\n)/, `$1${imports}\n`) : `${imports}\n${out}`;
    }
    return out;
  },
  // The font mapping renames every font-family: the two faces of fonts.css get their names back.
  transformFile(code, { rel }) {
    if (rel !== "styles/fonts.css") return code;
    const names = ['"Archivo"', '"Bodoni Moda"'];
    let i = 0;
    const out = code.replace(/font-family: var\(--font-sans\)/g, () => `font-family: ${names[i++]}`);
    if (i !== names.length) throw new Error(`onlytype: expected ${names.length} font faces in fonts.css, found ${i}`);
    return out;
  },
  page: {
    route: "0nlytype",
    title: "0nlyType",
    section: "composants",
    icon: "onlytype",
    lead: "Un système où la typographie fait tout : une voix grotesque et une expression en italique, des filets, des crochets, des gestes qui se dessinent. Ses couleurs suivent ton thème ; ses deux polices (Archivo et Bodoni Moda, OFL) viennent avec.",
  },
  preview: { size: "md", interactive: true, width: 520 },
  categories: {
    actions: "Actions",
    formulaires: "Formulaires",
    navigation: "Navigation",
    "mise-en-page": "Mise en page",
    donnees: "Données",
    conversation: "Conversation",
    retours: "Retours",
    typographie: "Typographie",
    signes: "Signes",
    fondations: "Fondations",
  },
  category: (item) => categoryOf(item.name),
  demoOnly: true,
  async demo(item) {
    if (item.name === "0nlytype") return null;
    if (item.name.startsWith("sign-")) {
      // One sign, large enough for its word to read along the strokes.
      const exported = item.name.replace(/(^|-)(\w)/g, (_, __, c) => c.toUpperCase());
      return { code: `import { ${exported} } from "@/registry/0nlytype/signs/${item.name}"\n\nexport default function Demo() {\n  return <${exported} size={120} className="text-foreground" />\n}\n`, origin: `examples/${item.name}.tsx` };
    }
    const code = await fetchText(`${RAW}/examples/${item.name}.tsx`, cache).catch(() => null);
    if (!code) return null;
    return {
      code: code
        .replace('import { State } from "@/components/site/state"', 'import { State } from "./state"')
        .replace('import { registryURL } from "@/lib/site/config.mjs"', "const registryURL = (name: string) => `${process.env.REGISTRY_HOMEPAGE}/r/ot-${name}.json`"),
      origin: `examples/${item.name}.tsx`,
    };
  },
  demoFiles: async () => ({ "state.tsx": STATE_FILE }),
  transformDemo: (code) => code.replace(/--ot-voice\b(?!-)/g, "--font-ot-voice").replace(/--ot-expression\b(?!-)/g, "--font-ot-expression"),
  reportNotes: [
    "The base item is `ot-core`: the bridged tokens, the default font pair (Archivo, Bodoni Moda, OFL, inlined woff2), the base pieces, the licence and the font notices. Every component installs it.",
    "`--ot-voice` and `--ot-expression` are renamed `--font-ot-voice` and `--font-ot-expression`, so the importer's font mapping keeps 0nlyType's faces (the type is the system).",
  ],
  exclude: {},
};
