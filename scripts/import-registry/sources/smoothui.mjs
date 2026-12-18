// SmoothUI: 278 registry items (components, section blocks, AI parts), each previewed with its own
// demo from the repository. No GSAP in the registry: the one component built on it is left out.
// SmoothUI's tokens item (colours and four utilities) is not installed: its classes are rewritten
// onto Dahomey's tokens, so the components follow the ten themes like the rest of the site.
import { readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { fetchText } from "../lib/fetch.mjs";
import { altsForRenders, renderAltTable, renderFor, stockVideo, swapPictures } from "../lib/demo-media.mjs";

const SHA = "b523dd3591512031c3b58e215ef0e1689fa8908a";
const RAW = `https://raw.githubusercontent.com/educlopez/smoothui/${SHA}`;
const cache = join(dirname(fileURLToPath(import.meta.url)), "../.cache/smoothui/repo");
const TOKENS = "https://smoothui.dev/r/tokens.json";

/** First matching rule wins. */
const RULES = [
  ["ascii", /^ascii-render$/],
  ["sections", /^(cta|faq|features|footer|header|logo-cloud|pricing|stats|team|testimonials)-\d$|^chat-template$/],
  ["ia", /^(ai-|agent-avatar$|siri-orb$|orb$|image-generation-panel$)/],
  ["transitions", /-transition$|^shared-axis-|^fade-through$/],
  ["texte", /letters$|words$|text|^(blur-out-up|kinetic-|line-by-line|mask-reveal|per-|reveal-text|scramble-hover|scroll-reveal-paragraph|soft-blur-in|digit-roll|number-flow|price-flow|micro-scale-fade|scale-down-fade|short-slide|spring-scale-in|stagger-from|focus-blur-resolve|ransom-note|rolling-text|wave-text)/],
  ["formulaires", /^(checkbox|combobox|country-picker|duration-picker|field|float-input|form|input|number-field|otp-|radio-group|select|slider|switch|textarea|toggle|exposure-slider|auth-form|animated-file-upload|calendar|power-off-slide|scrubber)/],
  ["interface", /^(accordion|alert|avatar|badge|breadcrumb|collapsible|command|context-menu|dialog|drawer|dropdown-menu|empty|kbd|menubar|meter|navigation-menu|pagination|popover|preview-card|progress|scroll-area|separator|sidebar|skeleton|spinner|tabs|toast|tooltip|toolbar|code-block|file-tree|smooth-button|button-copy|count-badge|breakpoint-indicator|squircle|grid-loader|motion-loader|content-skeleton|theme-toggle)/],
];

// SmoothUI's tokens → Dahomey's. Brand pink is the theme's primary; the named hues follow HUE_TOKENS.
const TOKEN_CLASSES = [
  [/\b((?:[\w-]+:)*(?:bg|text|border|ring|fill|stroke|from|via|to|outline|shadow|divide|decoration|caret|accent))-on-brand\b/g, "$1-primary-foreground"],
  [/\b((?:[\w-]+:)*(?:bg|text|border|ring|fill|stroke|from|via|to|outline|shadow|divide|decoration|caret|accent))-brand(?:-ink|-light|-lighter|-secondary)?(?![\w-])/g, "$1-primary"],
  [/\b((?:[\w-]+:)*(?:bg|text|border|ring|fill|stroke|outline|accent))-(?:green|success)(?:-ink|-hover)?(?![\w-])/g, "$1-brand-3"],
  [/\b((?:[\w-]+:)*(?:bg|text|border|ring|fill|stroke|outline|accent))-(?:amber|warning)(?:-ink|-hover)?(?![\w-])/g, "$1-brand-2"],
  [/\b((?:[\w-]+:)*(?:bg|text|border|ring|fill|stroke|outline|accent))-(?:blue|info)(?:-ink|-hover)?(?![\w-])/g, "$1-primary"],
  [/\b((?:[\w-]+:)*(?:bg|text|border|ring|fill|stroke|outline|accent))-(?:green|amber|blue|destructive|success|warning|info)-(?:fg|foreground)(?![\w-])/g, "$1-primary-foreground"],
  [/\b((?:[\w-]+:)*(?:bg|text|border|ring|fill|stroke|outline|accent))-destructive-(?:ink|top|edge|hover)(?![\w-])/g, "$1-destructive"],
  [/\b((?:[\w-]+:)*(?:bg|text|border|ring|fill|stroke|outline|accent))-thumb(?![\w-])/g, "$1-foreground"],
  [/\b((?:[\w-]+:)*(?:bg|text|border|ring|fill|stroke|outline))-smooth-(50|100|200)(?![\w-])/g, "$1-surface-2"],
  [/\b((?:[\w-]+:)*(?:bg|text|border|ring|fill|stroke|outline))-smooth-(300|400|500|600)(?![\w-])/g, "$1-muted-foreground"],
  [/\b((?:[\w-]+:)*(?:bg|text|border|ring|fill|stroke|outline))-smooth-(700|800|900|950|1000)(?![\w-])/g, "$1-foreground"],
  [/var\(--color-on-brand\)/g, "var(--primary-foreground)"],
  [/var\(--color-brand(?:-ink|-light|-lighter|-secondary)?\)/g, "var(--primary)"],
  [/var\(--color-(?:green|success)(?:-ink|-hover)?\)/g, "var(--brand-3)"],
  [/var\(--color-(?:amber|warning)(?:-ink|-hover)?\)/g, "var(--brand-2)"],
  [/var\(--color-(?:blue|info)(?:-ink|-hover)?\)/g, "var(--primary)"],
  [/var\(--color-(?:green|amber|blue|destructive)-fg\)/g, "var(--primary-foreground)"],
  [/var\(--color-destructive(?:-ink|-top|-edge|-hover)?\)/g, "var(--destructive)"],
  [/var\(--color-smooth-(?:50|100|200)\)/g, "var(--surface-2)"],
  [/var\(--color-smooth-(?:300|400|500|600)\)/g, "var(--muted-foreground)"],
  [/var\(--color-smooth-(?:700|800|900|950|1000)\)/g, "var(--foreground)"],
  [/var\(--color-btn-drop\)/g, "rgb(0 0 0 / 0.4)"],
  [/var\(--color-btn-sheen\)/g, "rgb(255 255 255 / 0.2)"],
  [/var\(--color-(foreground|background|primary|border|popover|muted-foreground)\)/g, "var(--$1)"],
];
// SmoothUI's four utilities, written out.
const UTILITIES = [
  [/(?<![\w-])focus-ring-within(?![\w-])/g, "has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring/80"],
  [/(?<![\w-])focus-ring(?![\w-])/g, "focus-visible:ring-[3px] focus-visible:ring-ring/80"],
  [/(?<![\w-])state-transition(?![\w-])/g, "transition-[background-color,border-color,color,box-shadow] duration-150 ease-out motion-reduce:transition-none"],
  [/(?<![\w-])overlay-surface(?![\w-])/g, "bg-surface-3 text-foreground"],
];
const retoken = (code) => [...TOKEN_CLASSES, ...UTILITIES].reduce((out, [re, to]) => out.replace(re, to), code);

/** Pictures served from SmoothUI's own site: not in the registry, not licensed with the code. */
const LOCAL_PICTURE = /["'`](\/(?:examples|images|hero|scenes|avatars?|logos?)\/[^"'`]*|\/[\w\-./]+\.(?:webp|png|jpe?g|gif|avif|mp4|webm))["'`]/;

// The repository's aliases, as the registry installs the files.
const realias = (code) =>
  code
    .replace(/(["'])@repo\/smoothui\/components\/([\w-]+)\1/g, "$1@/components/smoothui/$2$1")
    .replace(/(["'])@repo\/smoothui\/components\1/g, "$1@/components/smoothui/index$1")
    .replace(/(["'])@repo\/smoothui\/(?:blocks\/[\w-]+|templates)\/([\w-]+)\1/g, "$1@/components/smoothui/$2$1")
    .replace(/(["'])@repo\/smoothui\/hooks\/([\w-]+)\1/g, "$1@/components/smoothui/lib/$2$1")
    .replace(/(["'])@smoothui\/data(\/[\w-]+)?\1/g, (m, q, sub) => `${q}@/lib/smoothui-data${sub ?? "/index"}${q}`)
    .replace(/(["'])@repo\/shadcn-ui\/lib\/utils\1/g, "$1@/lib/utils$1")
    .replace(/(["'])@docs\/examples\/shared\/demo-fixtures\1/g, '$1./_demo-fixtures$1')
    .replace(/(["'])\.\/(demo-options|transition-demo-frame|experiment-canvas|experiment-controls)\1/g, "$1./_$2$1")
    .replace(/(["'])\.\/shared\/gallery-art\1/g, "$1./_gallery-art$1")
    .replace(/(["'])@docs\/hooks\/use-outside-press\1/g, "$1./_use-outside-press$1");
// Demo helper files are not rewritten by the importer: they import the registry copies by path.
const helperPaths = (code) =>
  code
    .replace(/(["'])@\/lib\/smoothui-data\/([\w-]+)\1/g, "$1@/registry/dahomey/smoothui/lib/smoothui-data/$2$1")
    .replace(/(["'])@\/components\/smoothui\/([\w-]+)\1/g, "$1@/registry/dahomey/smoothui/$2$1");

/** SmoothUI's own pictures (served from its site) give way to Dahomey renders, like stock photos do. */
const VIDEO_FILE = /["'`]\/[^"'`]+\.(?:mp4|webm|mov)["'`]/;
const localPictures = (code) => code.replace(new RegExp(LOCAL_PICTURE.source, "g"), (m, path) => (/\.(mp4|webm|mov)$/.test(path) ? m : `${m[0]}${renderFor(path)}${m.at(-1)}`));
// Paths built on a base constant (`${CARD_BASE}/nymara.webp`, `${BASE}/${id}.webp`): once the base is a
// render, the whole path becomes one; a path built from a variable picks a render from the id.
const RENDERS = readdirSync(join(dirname(fileURLToPath(import.meta.url)), "../../../apps/www/public/demo-media")).filter((f) => /^render-.+\.webp$/.test(f)).sort();
function basedPictures(code) {
  let out = code.replace(/`\$\{[A-Z_]+\}\/([\w.-]+)\.(?:webp|png|jpe?g|avif)[^`]*`/g, (m, name) => JSON.stringify(renderFor(name)));
  if (/`\$\{[A-Z_]+\}\/\$\{(\w+)\}\.(?:webp|png|jpe?g|avif)`/.test(out)) {
    out = out.replace(/`\$\{[A-Z_]+\}\/\$\{(\w+)\}\.(?:webp|png|jpe?g|avif)`/g, (m, v) => `DEMO_RENDERS[[...${v}].reduce((h, c) => h + c.charCodeAt(0), 0) % DEMO_RENDERS.length]`);
    out = out.replace(/((?:^import[^\n]*\n)+)/m, `$1\n/** Dahomey renders shown in place of the source's pictures, and what each one shows. */\nconst DEMO_RENDERS = ${JSON.stringify(RENDERS.map((f) => `/demo-media/${f}`))};\nconst DEMO_ALTS: Record<string, string> = ${JSON.stringify(renderAltTable())};\n`);
    // A scene built from an id: its alt text follows the render it gets.
    out = out.replace(/\(\{ alt, id, kind, src: (.+), tone \}\);$/m, (m, expr) => `{\n  const src = ${expr};\n  return { alt: DEMO_ALTS[src] ?? alt, id, kind, src, tone };\n};`);
  }
  return out;
}
const pictures = (code) => altsForRenders(basedPictures(swapPictures(localPictures(code))));

// The gallery the transition demos share, with Dahomey renders in place of SmoothUI's photographs.
const GALLERY = [
  ["alpine", "kora"], ["canyon", "djembe"], ["cinema", "camera"], ["coast", "calabash"], ["cove", "jar"], ["dawn", "mask"],
  ["dunes", "stool"], ["estuary", "plant"], ["forest", "hut"], ["glacier", "bot-drone"], ["meadow", "cowrie"], ["river", "bot-orb"],
  ["supper", "cup"], ["terraces", "bot-android"], ["terracotta", "trophy"], ["wind", "rocket"], ["yoga", "headphones"],
];
const GALLERY_ART = `export const GALLERY_ART = {\n${GALLERY.map(([k, r]) => `  ${k}: { alt: "Rendu 3D Dahomey : ${r.replace("bot-", "bot ")}", src: "/demo-media/render-${r}.webp" },`).join("\n")}\n} as const;\n\nexport type GalleryArtwork = keyof typeof GALLERY_ART;\n`;

// The ASCII renderer's own demo shows SmoothUI's portrait; ours renders one of Dahomey's 3D bots.
const ASCII_DEMO = `"use client";

import AsciiRender from "@/components/smoothui/ascii-render";
import { useState } from "react";

const IMAGE = "/bots3d/drone.png";

export default function AsciiRenderDemo() {
  const [mode, setMode] = useState<"mono" | "source">("mono");
  return (
    <div className="flex flex-col items-center gap-3">
      <div className="grid size-56 place-items-center overflow-hidden">
        <AsciiRender alt="Rendu 3D Dahomey : un bot drone, dessiné en glyphes" className="max-h-full max-w-full" color={mode} columns={56} fontSize={5} source={{ src: IMAGE, type: "image" }} />
      </div>
      <button className="rounded-md bg-surface-2 px-3 py-1.5 font-mono text-xs text-muted-foreground" onClick={() => setMode(mode === "mono" ? "source" : "mono")} type="button">
        {mode === "mono" ? "Couleurs de l'image" : "Monochrome"}
      </button>
    </div>
  );
}
`;

export default {
  id: "smoothui",
  prefix: "smooth",
  name: "SmoothUI",
  homepage: "https://smoothui.dev",
  registryUrl: "https://smoothui.dev/r/registry.json",
  itemUrl: (name) => `https://smoothui.dev/r/${name}.json`,
  namespace: "@smoothui",
  sourceUrls: ["https://smoothui.dev/r/"],
  folder: "smoothui",
  licence: {
    spdx: "MIT",
    copyright: "Copyright (c) 2024 Eduardo Calvo",
    url: "https://github.com/educlopez/smoothui",
    thirdParty: [
      `- Source: https://smoothui.dev (registry https://smoothui.dev/r, repository https://github.com/educlopez/smoothui, demos at commit ${SHA.slice(0, 7)}).`,
      "- Licence: MIT, LICENSE file of the repository (« MIT License  Copyright (c) 2024 Eduardo Calvo »).",
      "- Used in: `registry/dahomey/smoothui/`, installed into `components/dahomey/smoothui/`; demos in `components/imported/demos/smoothui/` (site previews only).",
      "- Changes: Dahomey paths and colour tokens (SmoothUI's tokens and utilities rewritten onto Dahomey's); the component built on GSAP is left out.",
      "",
      "MIT License. Copyright (c) 2024 Eduardo Calvo. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the \"Software\"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED \"AS IS\", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.",
    ].join("\n"),
  },
  scheme: "light",
  page: {
    route: "smoothui",
    title: "SmoothUI",
    section: "composants",
    icon: "smoothui",
    lead: "composants à ressorts : texte animé, transitions, formulaires, interface, IA, effets et sections de page, plus un rendu ASCII d'image et de vidéo. Chacun joue sa propre démo.",
  },
  preview: { size: "md", interactive: true, frame: [720, 480], categorySize: { sections: "lg" }, categoryFrame: { sections: [1280, 800] } },
  categories: {
    ascii: "Effets ASCII",
    texte: "Texte animé",
    transitions: "Transitions",
    formulaires: "Formulaires",
    interface: "Interface",
    ia: "IA",
    effets: "Effets et interactions",
    sections: "Sections",
  },
  category(item) {
    for (const [id, re] of RULES) if (re.test(item.name)) return id;
    return "effets";
  },
  skip(entry) {
    if (entry.name === "theme" || entry.type === "registry:theme") return "a theme: Dahomey has its own ten";
    if (entry.name === "skill") return "an agent skill file, not a component";
    if (entry.name === "cli") return "SmoothUI's installer, not a component";
    if (entry.name === "gooey-popover") return "built on GSAP (no GSAP in the registry); a motion rewrite of its timeline was not worth its 450 lines";
    return null;
  },
  prepare(item) {
    // Dahomey's theme stands in for SmoothUI's tokens (classes rewritten in transformSource).
    item.registryDependencies = (item.registryDependencies ?? []).filter((d) => d !== TOKENS);
    const video = item.files?.map((f) => stockVideo(f.content ?? "") ?? f.content?.match(VIDEO_FILE)?.[0]).find(Boolean);
    if (video) return `plays a video (${video.replace(/["'`]/g, "")}), with no free stand-in`;
    if ((item.dependencies ?? []).some((d) => /^gsap\b/.test(d)) || item.files?.some((f) => /from ["']gsap/.test(f.content ?? ""))) return "built on GSAP (no GSAP in the registry)";
    return null;
  },
  // The data helpers send every picture through SmoothUI's image CDN: Dahomey's renders are served as they are.
  transformSource: (code) =>
    pictures(retoken(code))
      .replace(/<a(\s[^>]*?)href="\/"/g, '<a$1href="#"').replace(/(export function getImageKitUrl\([^)]*\)[^{]*\{\n)/, '$1  if (imagePath.startsWith("/demo-media/")) return imagePath;\n'),
  async demo(item) {
    if (item.name === "ascii-render") return { code: ASCII_DEMO };
    // These demos show real brands' marks fetched from logo.dev (a token the site does not have).
    if (item.name === "ai-citation") return null;
    if (item.name === "ai-sources") return null; // same reason
    // Shared parts have no demo of their own: they preview with a component built on them.
    const SHOWN_BY = { lib: "fluid-hover-highlight", shared: "header-1", data: "testimonials-1", "ai-core": "ai-prompt-input" };
    const origin = `apps/docs/examples/${SHOWN_BY[item.name] ?? item.name}.tsx`;
    const code = await fetchText(`${RAW}/${origin}`, cache).catch(() => null);
    if (!code) return null;
    if (VIDEO_FILE.test(code) || stockVideo(code)) return null;
    return { code: pictures(retoken(realias(code))) };
  },
  demoFiles: async () => {
    const files = {};
    for (const name of ["demo-options", "transition-demo-frame", "experiment-canvas", "experiment-controls"]) {
      files[`_${name}.tsx`] = helperPaths(pictures(retoken(realias(await fetchText(`${RAW}/apps/docs/examples/${name}.tsx`, cache)))));
    }
    files["_demo-fixtures.tsx"] = helperPaths(pictures(realias(await fetchText(`${RAW}/apps/docs/examples/shared/demo-fixtures.ts`, cache))));
    files["_use-outside-press.tsx"] = await fetchText(`${RAW}/apps/docs/hooks/use-outside-press.ts`, cache);
    files["_gallery-art.tsx"] = GALLERY_ART;
    return files;
  },
  demoOnly: true,
  reportNotes: [
    "SmoothUI's `tokens` item (its palette and the focus-ring, focus-ring-within, state-transition and overlay-surface utilities) is not installed: the classes and variables are rewritten onto Dahomey's tokens, so every component follows the theme.",
    "No GSAP in the registry: gooey-popover, the one component built on it, is left out (a motion rewrite of its 450-line timeline was not worth it).",
    "The ASCII renderer (`ascii-render`) joins the « Effets ASCII » family; its preview renders one of Dahomey's own 3D bots instead of SmoothUI's portrait.",
    "No stock or source picture is used: SmoothUI's own pictures (its site, its image CDN) and its demo gallery are replaced by Dahomey renders from `public/demo-media/render-*.webp`. Items and demos that play a video are left out (no free stand-in).",
  ],
  exclude: {
    "siri-orb": "an orb with a glow: a halo, outside the house style",
    "exposure-slider": "calls a hook conditionally (useSpring inside a condition): a real bug",
    "logo-cloud-1": "a wall of brand logos: trademarks, not ours to show",
    "logo-cloud-2": "a wall of brand logos: trademarks, not ours to show",
    "logo-cloud-3": "a wall of brand logos: trademarks, not ours to show",
    "logo-cloud-4": "a wall of brand logos: trademarks, not ours to show",
  },
};
