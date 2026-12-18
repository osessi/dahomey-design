// beUI (https://beui.dev): the free, public library. 236 items in its shadcn registry
// (https://beui.dev/r/registry.json: 197 components, 39 blocks) plus one theme item.
//
// - Licence: MIT, LICENSE of the repository github.com/starc007/ui-components
//   (« MIT License  Copyright (c) 2026 Saurabh Chauhan »), pinned below. beUI Pro
//   (pro.beui.dev) has a separate paid licence: nothing of it is read or used.
// - Every item is read from the registry (https://beui.dev/r/<name>.json: its files) and its
//   detail (https://beui.dev/r/<name>: its category). Each one ships its own copy of the files it
//   needs (helpers, sounds, primitives), so no item depends on another.
// - Each item installs with its preview: the scene beui.dev shows for it
//   (components/previews/<category>/<name>.preview.tsx in the repository, at the pinned commit;
//   the usage snippet of https://beui.dev/r/<name>.md when there is none), with the helpers it
//   imports. That scene is also the site's preview.
// - beUI's theme item (border-strong, success, warning, neon, glass surfaces, press, marquee…)
//   is not installed: its tokens map onto Dahomey's, so a project's globals.css is left alone.
import { readFileSync } from "node:fs";
import { dirname, join, posix } from "node:path";
import { fileURLToPath } from "node:url";
import { swapPictures } from "../lib/demo-media.mjs";
import { fetchText } from "../lib/fetch.mjs";
import { mapFonts, mapOutsideComments, mapTheme, parseHex, tidyClassStrings, toHsl } from "../lib/theme.mjs";

const SHA = "ec2558417a2df1ac808fb8bfd7b875c27f43a054";
const REPO = "https://github.com/starc007/ui-components";
const RAW = `https://raw.githubusercontent.com/starc007/ui-components/${SHA}`;
const SITE = "https://beui.dev/r";
const here = dirname(fileURLToPath(import.meta.url));
const cache = join(here, "../.cache/beui/text");
const curation = JSON.parse(readFileSync(join(here, "beui.curation.json"), "utf8"));

// ------------------------------------------------------------------ categories

/** beUI's own categories (the detail's `category`), and the families its components split into. */
const CATEGORY = {
  boutons: ["button-metallic", "button-base", "button-stateful", "button-magnetic", "expanding-arrow-button", "hold-action-button", "slide-action-button"],
  formulaires: ["input", "select", "select-morph", "combobox", "multi-select", "checkbox", "radio", "switch", "date-range-picker", "color-picker", "color-selector", "adaptive-stepper", "expandable-control", "arc-picker", "wheel-picker"],
  curseurs: ["range-slider-inline", "range-slider", "range-slider-fluid", "range-slider-wave", "range-slider-bubble", "range-slider-ruler"],
  navigation: ["tabs", "breadcrumb", "pagination", "bounce-sidebar", "animated-sidebar", "dock", "file-tree", "preview-rail", "shared-layout-bg"],
  fenetres: ["dropdown-menu", "context-menu", "tooltip", "popover", "popover-morph", "morphing-modal", "center-morph-modal", "bottom-sheet", "drawer", "animated-toast-stack", "theme-toggle"],
  affichage: ["card", "alert", "collapsible", "bouncy-accordion", "aspect-ratio", "avatar-group", "animated-badge", "timeline", "table", "table-editable", "table-async", "loader", "marquee", "qr-code", "sortable-stack", "pull-to-refresh"],
  medias: ["bookshelf", "before-after-slider", "morphing-lightbox", "tilt-card", "cylinder-carousel", "shader-background"],
  "motion-textes": ["text-scramble", "chromatic-text-reveal", "text-reveal", "text-shimmer", "text-cascade"],
  "motion-chiffres": ["digit-swap", "number-ticker", "animated-number"],
  "motion-bascules": ["action-swap-cascade", "action-swap-blur", "action-swap-roll", "wave-reveal"],
  "motion-defilement": ["smooth-scroll", "scroll-progress", "parallax", "scroll-to", "scroll-reveal"],
  "blocs-404": ["not-found-glitch", "not-found-magnetic", "not-found-spotlight", "not-found-stacked", "not-found-terminal"],
};
const BY_NAME = Object.fromEntries(Object.entries(CATEGORY).flatMap(([c, names]) => names.map((n) => [n, c])));
const BY_BEUI = { "micro-interactions": "micro", sounds: "sons", charts: "graphiques", agents: "agents", blocks: "blocs", casino: "casino", motion: "affichage" };
const categoryOf = (item) => curation.category?.[item.name] ?? BY_NAME[item.name] ?? BY_BEUI[item.beuiCategory] ?? "affichage";

// ------------------------------------------------------------------ code transforms

const UTIL = "bg|text|border(?:-[trblxyse])?|fill|stroke|ring|outline|divide|from|via|to|decoration|caret|accent|placeholder|shadow|inset-ring";

/**
 * beUI's theme tokens onto Dahomey's: border-strong → input (the stronger line), success → brand-3,
 * warning → primary, neon → brand-3. Its utilities become plain Tailwind (scrollbar-hide, press).
 */
export function mapTokens(code) {
  const TOKENS = { "border-strong": "input", success: "brand-3", warning: "primary", neon: "brand-3" };
  let out = code;
  for (const [from, to] of Object.entries(TOKENS)) {
    out = out
      .replace(new RegExp(`(?<![\\w-])((?:[\\w-]+:|\\[[^\\]\\s]+\\]:)*(?:${UTIL}))-${from}(?![\\w-])`, "g"), `$1-${to}`)
      .replace(new RegExp(`var\\(--(?:color-)?${from}\\)`, "g"), `var(--${to})`);
  }
  return out.replace(/(["'`])([^"'`\n]*)\1/g, (whole, q, body) => {
    // Only class strings: a word among Tailwind classes, never copy or identifiers.
    if (!/(?<![\w-])(?:scrollbar-hide|press)(?![\w-])/.test(body) || !/(?:^|\s)(?:[a-z]+:)*(?:flex|inline-flex|grid|block|relative|absolute|h-|w-|p[xy]?-|m[xy]?-|rounded|text-|bg-|overflow|items-|gap-)/.test(body)) return whole;
    const next = body
      .replace(/(?<![\w-])scrollbar-hide(?![\w-])/g, "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden")
      .replace(/(?<![\w-:])press(?![\w-])/g, "transition-transform duration-[120ms] ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.97]");
    return `${q}${next}${q}`;
  });
}

/** House style: radii 6/8/12, no shadows, glows or glass, surfaces by tint (no outline around a filled card). */
export function mapShapes(code) {
  return code
    .replace(/(?<![\w-])((?:[\w-]+:)*rounded(?:-[trblse]{1,2})?)-(?:2xl|3xl|4xl)(?![\w-])/g, "$1-xl")
    .replace(/(?<![\w-])(?:[\w-]+:)*(?:inset-)?shadow-(?:2xs|xs|sm|md|lg|xl|2xl|inner)(?:\/\d+)?(?![\w/-])/g, "")
    .replace(/(?<![\w-])(?:[\w-]+:)*shadow-(?:black|primary|foreground|brand-2|brand-3|destructive)(?:\/[\d.]+|\/\[[^\]]+\])?(?![\w-])/g, "")
    // Glows (a blurred shadow around the box) and glass (a blurred backdrop) go; hairline rings (0 0 0 Npx) stay.
    .replace(/(?<![\w-])(?:[\w-]+:)*shadow-\[(?!0_0_0_)(?!inset_0_0_0_)[^\]\s]*\](?:\/\d+)?(?![\w-])/g, "")
    .replace(/(?<![\w-])(?:[\w-]+:)*drop-shadow-(?:\[[^\]\s]*\]|sm|md|lg|xl|2xl)(?![\w-])/g, "")
    .replace(/(?<![\w-])(?:[\w-]+:)*backdrop-(?:blur|saturate|brightness)(?:-(?:\[[^\]\s]*\]|[\w]+))?(?![\w-])/g, "")
    .replace(/(\bbackdropFilter\s*:\s*)(["'`])[^"'`]*\2/g, '$1"none"')
    .replace(/(?<![\w-])(?:[\w-]+:)*\[(?:-webkit-)?backdrop-filter:[^\]\s]*\](?![\w-])/g, "")
    // A blurred round blob behind something is a halo: it is not drawn.
    .replace(/(["'`])([^"'`\n]*\bblur-(?:2xl|3xl)\b[^"'`\n]*)\1/g, (whole, q, body) => (/\brounded-full\b/.test(body) ? `${q}hidden ${body}${q}` : whole))
    .replace(/(["'`])([^"'`\n]*)\1/g, (whole, q, body) => {
      // A bordered card or panel filled with a surface: the fill alone, Dahomey's way.
      if (!/(?<![\w-:])border(?![\w-])/.test(body) || !/(?<![\w-:])bg-(?:card|background|popover|muted)(?![\w-])/.test(body) || !/(?<![\w-:])rounded-/.test(body)) return whole;
      return `${q}${body.replace(/(?<![\w-:])border(?![\w-])/, "").replace(/(?<![\w-:])border-(?:border|border\/\d+|foreground\/\[[\d.]+\]|foreground\/\d+)(?![\w-])/, "").replace(/ {2,}/g, " ").trim()}${q}`;
    });
}

/** Gradient fills become a flat tint of their first colour: `bg-linear-to-br from-violet-500 to-fuchsia-500` → `bg-violet-500`. */
export function flattenGradients(code) {
  return code.replace(/(["'`])([^"'`\n]*?(?:bg-(?:linear|gradient|radial|conic)-[\w-]+|(?<![\w-])(?:[\w-]+:)*from-[a-z]+-\d{2,3})[^"'`\n]*)\1/g, (whole, q, body) => {
    const tokens = body.split(/\s+/);
    const isStop = (t) => /^(?:[\w-]+:)*(?:from|via|to)-(?:[a-z]+-\d{2,3}|white|black|transparent|\[[^\]]+\]|primary|brand-[23]|foreground|background|card|muted|accent|destructive)(?:\/[\d.]+|\/\[[^\]]+\])?$/.test(t);
    const kept = tokens.filter((t) => !/^(?:[\w-]+:)*bg-(?:linear|gradient|radial|conic)-[\w-]+$/.test(t) && !isStop(t));
    for (const t of tokens.filter((t) => /^(?:[\w-]+:)*from-/.test(t) && isStop(t) && !/from-transparent/.test(t))) kept.push(t.replace(/(^|:)from-/, "$1bg-"));
    return `${q}${kept.join(" ")}${q}`;
  });
}

/** SVG gradients become one flat colour (every stop takes the first stop's); radial ones are glows and go. */
export function flattenSvgGradients(code) {
  return code.replace(/<(linearGradient|radialGradient)\b[\s\S]*?<\/\1>/g, (block, kind) => {
    const stops = [...block.matchAll(/<stop\b[^>]*?\/>/g)].map((m) => m[0]);
    if (kind === "radialGradient") {
      let out = block;
      for (const stop of stops) out = out.replace(stop, /\bstopOpacity=/.test(stop) ? stop.replace(/\bstopOpacity=(\{(?:[^{}]|\{[^{}]*\})*\}|"[^"]*")/, "stopOpacity={0}") : stop.replace(/\/>$/, " stopOpacity={0} />"));
      return out;
    }
    if (stops.length < 2) return block;
    const attr = (tag, name) => tag.match(new RegExp(`\\b${name}=(\\{(?:[^{}]|\\{[^{}]*\\})*\\}|"[^"]*")`))?.[1];
    const color = attr(stops[0], "stopColor");
    const opacity = attr(stops[0], "stopOpacity");
    let out = block;
    for (const stop of stops.slice(1)) {
      let next = stop;
      if (color) next = attr(next, "stopColor") ? next.replace(/\bstopColor=(\{(?:[^{}]|\{[^{}]*\})*\}|"[^"]*")/, `stopColor=${color}`) : next.replace(/\/>$/, ` stopColor=${color} />`);
      if (opacity) next = attr(next, "stopOpacity") ? next.replace(/\bstopOpacity=(\{(?:[^{}]|\{[^{}]*\})*\}|"[^"]*")/, `stopOpacity=${opacity}`) : next.replace(/\/>$/, ` stopOpacity=${opacity} />`);
      else next = next.replace(/\s*\bstopOpacity=(\{(?:[^{}]|\{[^{}]*\})*\}|"[^"]*")/, "");
      out = out.replace(stop, next);
    }
    return out;
  });
}

/**
 * beUI's own file banner (`// beui.dev/components/motion/x`) differs between copies of one file: it goes.
 * A source patch (curation `sourcePatches`, by repository path) applies before the files a preview needs are
 * gathered, so a part it no longer imports is not shipped.
 */
const normalise = (code, path) => {
  let out = code.replace(/^((?:"use client";\n)?)\/\/ beui\.dev\/[^\n]*\n/, "$1");
  for (const [from, to] of curation.sourcePatches?.[path] ?? []) {
    if (!out.includes(from)) throw new Error(`${path}: source patch no longer applies (${from.slice(0, 60)}…)`);
    out = out.split(from).join(to);
  }
  return out;
};

const NEUTRAL_CLASS = new RegExp(`(?<![\\w-])((?:[a-z0-9-]+:|\\[[^\\]\\s]+\\]:)*)(${UTIL}|ring-offset|divide)-(?:(?:slate|gray|zinc|neutral|stone)-(?:50|[1-9]00|950)|white|black)(?:\\/(?:\\d{1,3}|\\[[^\\]\\s]+\\]))?(?![\\w-])`, "g");

/**
 * beUI draws with the theme's tokens, and uses a fixed neutral (a white thumb, a black terminal)
 * only where the colour must not follow the mode: those neutrals stay, with their `dark:` pairs.
 * Hues and coloured literals map onto Dahomey's tokens. White text on a primary fill reads
 * `primary-foreground`, which some themes set dark.
 */
/** A grey, or a colour so light or dark it reads as one (the same test as the theme mapping's). */
const isNeutral = (rgb) => {
  const { s, l } = toHsl(rgb);
  return s < 0.14 || l > 0.96 || l < 0.06;
};

export function keepNeutrals(code, map) {
  const kept = [];
  const hold = (s) => `NEUTRALKEEP${kept.push(s) - 1}X`;
  let out = code.replace(/(["'`])([^"'`\n]*)\1/g, (whole, q, body) => (/(?<![\w-:/])bg-primary(?![\w/-])/.test(body) ? `${q}${body.replace(/(?<![\w-])text-white(?![\w-])/g, "text-primary-foreground")}${q}` : whole));
  out = out.replace(NEUTRAL_CLASS, (m) => hold(m));
  // Neutral literal colours (greys, white, black) stay as drawn; saturated ones map to a token.
  out = mapOutsideComments(out, (chunk) =>
    chunk
      .replace(/(?<!href=["'`]|url\()#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})(?![0-9a-zA-Z_-])/g, (hex) => {
        const rgb = parseHex(hex);
        return rgb && isNeutral(rgb) ? hold(hex) : hex;
      })
      .replace(/\brgba?\(\s*(\d{1,3})[\s,]+(\d{1,3})[\s,]+(\d{1,3})\s*(?:[,/]\s*[\d.]+%?)?\s*\)/g, (whole, r, g, b) => (isNeutral({ r: +r, g: +g, b: +b }) ? hold(whole) : whole)),
  );
  out = map(out);
  return out.replace(/NEUTRALKEEP(\d+)X/g, (_, i) => kept[Number(i)]);
}

/** Tokens, shapes and gradients, then Dahomey's theme mapping. Copy such as « #842 » is not a colour. */
function themeFile(code, item, rel) {
  let out = mapShapes(mapTokens(code));
  if (!curation.keepGradients?.includes(item.name)) out = flattenSvgGradients(flattenGradients(out));
  const keep = curation.keepColours?.includes(item.name) || curation.keepColoursFiles?.includes(rel);
  out = out.replace(/#(\d{3,8})(?![0-9a-zA-Z_-])/g, (whole, digits) => (/^0+$/.test(digits) ? whole : `HASHNUM${digits}HASHNUM`));
  out = keep ? tidyClassStrings(mapFonts(out)) : keepNeutrals(out, (code) => mapTheme(code, { scheme: "light", file: rel }));
  out = out.replace(/HASHNUM(\d+)HASHNUM/g, "#$1");
  // A brand colour as text reads at 4.5:1 only lifted towards the text colour (as Dahomey's own buttons do).
  if (!keep) out = out.replace(/(?<![\w-])((?:[\w-]+:)*)text-(primary|brand-2|brand-3|destructive)(?![\w-])(?:\/(\d+))?/g, (_, v, t, a) => `${v}text-[color-mix(in_srgb,var(--${t})_70%,var(--foreground))]${a ? `/${a}` : ""}`);
  // Stock photos are swapped for Dahomey's renders (portraits for its bots).
  out = swapPictures(out);
  // An interface that only extends (`interface X extends Y {}`) is the type alias the lint rules ask for.
  out = out.replace(/\binterface (\w+)(<[^>{]*>)?\s+extends\s+([^{]+?)\s*\{\s*\}/g, (_, name, params, base) => `type ${name}${params ?? ""} = ${base.split(/,(?![^<]*>)/).map((b) => b.trim()).join(" & ")};`);
  out = out.replace(/<main(?=[\s>])/g, "<section").replace(/<\/main>/g, "</section>");
  for (const [from, to] of curation.patches?.[item.name] ?? []) out = out.split(from).join(to);
  for (const [from, to] of curation.filePatches?.[rel] ?? []) out = out.split(from).join(to);
  return out;
}

// ------------------------------------------------------------------ files and previews

/** The specifiers a file imports (not the ones inside code samples written as strings). */
function importsOf(code) {
  const live = code.replace(/(["'`])(?:(?!\1)[^\\\n]|\\.)*\1/g, (s) => (/^["']/.test(s) && s.length < 200 && !/\s/.test(s.slice(1, -1)) ? s : '""'));
  return [...live.matchAll(/(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)(["'])([^"']+)\1/g)].map((m) => m[2]);
}

/** Where a specifier points, as a repository path without extension, or null for a package. */
function target(spec, from) {
  if (spec.startsWith("@/")) return spec.slice(2);
  if (spec.startsWith(".")) return posix.normalize(posix.join(posix.dirname(from), spec));
  return null;
}

const titleWords = (name) => name.replace(/-/g, " ").replace(/^\w/, (c) => c.toUpperCase());

/** The first exported component of a preview file. */
const previewExport = (code) => code.match(/export\s+function\s+([A-Z]\w*)/)?.[1] ?? code.match(/export\s+const\s+([A-Z]\w*)/)?.[1];

// ------------------------------------------------------------------ the source

export default {
  id: "beui",
  prefix: "beui",
  name: "beUI",
  homepage: "https://beui.dev",
  registryUrl: `${SITE}/registry.json`,
  sourceUrls: [`${SITE}/`],
  updatedAt: "2026-12-04",
  licence: {
    spdx: "MIT",
    copyright: "Copyright (c) 2026 Saurabh Chauhan",
    url: `${REPO}/blob/${SHA}/LICENSE`,
    thirdParty: [
      `- Source: https://beui.dev, the public beUI library (registry https://beui.dev/r/registry.json; repository ${REPO}, commit ${SHA}).`,
      "- Licence: MIT, LICENSE file of the repository (« MIT License  Copyright (c) 2026 Saurabh Chauhan »); the site's FAQ: « The public beUI library is MIT licensed, including commercial use and modification ». beUI Pro (pro.beui.dev) has a separate paid licence: none of it is used.",
      "- Used in: `registry/dahomey/beui/`, installed into `components/dahomey/beui/`; each item with the preview scene beui.dev shows for it (`previews/…`), which is also the site's preview.",
      "- Changes: Dahomey paths and colour tokens (beUI's theme tokens mapped onto Dahomey's), radii 6/8/12, no shadows, glows or blurred backdrops, gradient fills made flat, stock photos replaced by Dahomey renders.",
      "",
      'MIT License. Copyright (c) 2026 Saurabh Chauhan. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.',
    ].join("\n"),
  },
  theme: false,
  page: {
    route: "beui",
    title: "beUI",
    section: "composants",
    icon: "beui",
    lead: "composants animés, micro-interactions, sons d'interface, graphiques, éléments d'agents IA, blocs et jeux. Chaque élément arrive avec la scène d'exemple de beUI et s'installe avec elle.",
  },
  preview: {
    size: "md",
    interactive: true,
    categorySize: { blocs: "lg", "blocs-404": "lg", casino: "lg", agents: "lg", graphiques: "lg", medias: "lg" },
    categoryWidth: curation.categoryWidth,
    categoryFrame: curation.categoryFrame,
  },
  categories: {
    boutons: "Boutons",
    formulaires: "Formulaires",
    curseurs: "Curseurs",
    navigation: "Navigation",
    fenetres: "Menus et fenêtres",
    affichage: "Affichage et listes",
    medias: "Images et galeries",
    micro: "Micro-interactions",
    sons: "Sons d'interface",
    graphiques: "Graphiques",
    agents: "Agents IA",
    blocs: "Blocs",
    "blocs-404": "Pages 404",
    casino: "Casino",
    "motion-textes": "Textes animés",
    "motion-chiffres": "Chiffres animés",
    "motion-bascules": "Bascules animées",
    "motion-defilement": "Effets de défilement",
  },
  category: categoryOf,
  rel: (file) => file.path.replace(/^components\//, ""),
  title: (item) => curation.fr?.[item.name]?.[0] ?? item.title ?? titleWords(item.name),
  describe: (d) => d,

  async loadIndex({ fetcher }) {
    const registry = await fetcher.getJson(`${SITE}/registry.json`);
    const tree = await fetcher.getJson(`https://api.github.com/repos/starc007/ui-components/git/trees/${SHA}?recursive=1`);
    const inRepo = new Set(tree.tree.filter((t) => t.type === "blob").map((t) => t.path));
    const entries = registry.items.filter((i) => i.type !== "registry:theme");

    // Every file the registry serves, by path (one copy per path).
    const pool = new Map();
    const loaded = await Promise.all(
      entries.map(async (entry) => {
        const [item, detail] = await Promise.all([fetcher.getJson(`${SITE}/${entry.name}.json`), fetcher.getJson(`${SITE}/${entry.name}`)]);
        for (const f of item?.files ?? []) if (!pool.has(f.path)) pool.set(f.path, { ...f, content: normalise(f.content, f.path) });
        return { entry, item, detail };
      }),
    );

    /** A repository file the previews import, read at the pinned commit. */
    const read = async (path) => {
      if (pool.has(path)) return pool.get(path);
      if (!inRepo.has(path)) return null;
      const file = { path, type: path.startsWith("lib/") ? "registry:lib" : "registry:component", content: normalise(await fetchText(`${RAW}/${path}`, cache), path) };
      pool.set(path, file);
      return file;
    };
    const resolve = async (spec, from) => {
      const base = target(spec, from);
      if (!base) return null;
      for (const p of [base, `${base}.tsx`, `${base}.ts`, `${base}/index.tsx`, `${base}/index.ts`]) {
        const hit = pool.get(p) ?? (await read(p));
        if (hit) return hit;
      }
      return null;
    };

    const items = [];
    for (const { entry, item, detail } of loaded) {
      if (!item) continue;
      const files = item.files.map((f) => pool.get(f.path)).filter((f) => f.path !== "lib/utils.ts");
      // The preview beui.dev shows, else the usage snippet of the docs.
      const category = detail?.category ?? "motion";
      const previewPath = curation.preview?.[entry.name] ?? `components/previews/${category}/${entry.name}.preview.tsx`;
      let demo = await read(previewPath);
      if (!demo) {
        const md = await fetchText(`${SITE}/${entry.name}.md`, cache);
        const usage = md.match(/## Usage\s+```tsx\n([\s\S]*?)\n```/)?.[1];
        if (usage) {
          demo = { path: `components/previews/${category}/${entry.name}.usage.tsx`, type: "registry:component", content: `${usage}\n` };
          pool.set(demo.path, demo);
        }
      }
      const extra = new Set();
      if (demo) {
        // The preview, and every file it reaches that the item does not ship yet.
        const queue = [demo];
        const seen = new Set(files.map((f) => f.path));
        while (queue.length) {
          const file = queue.shift();
          if (seen.has(file.path)) continue;
          seen.add(file.path);
          files.push(file);
          extra.add(file.path);
          for (const spec of importsOf(file.content)) {
            if (spec === "@/lib/utils") continue;
            const hit = await resolve(spec, file.path);
            if (hit && !seen.has(hit.path)) queue.push(hit);
          }
        }
      }
      const code = files.filter((f) => extra.has(f.path)).map((f) => f.content).join("\n");
      const packages = new Set(item.dependencies ?? []);
      for (const spec of importsOf(code)) if (!spec.startsWith("@/") && !spec.startsWith(".") && spec !== "react" && spec !== "react-dom") packages.add(spec.startsWith("@") ? spec.split("/").slice(0, 2).join("/") : spec.split("/")[0]);
      items.push({
        name: entry.name,
        title: entry.title,
        description: curation.fr?.[entry.name]?.[1] ?? entry.description,
        beuiCategory: category,
        type: entry.type,
        dependencies: [...packages].sort(),
        demoPath: demo?.path ?? null,
        demoExport: demo ? previewExport(demo.content) : null,
        files: files.map((f) => ({ path: f.path, type: f.type === "registry:component" || f.type === "registry:block" ? "registry:component" : f.type, content: f.content })),
      });
    }
    return { items };
  },

  exclude: curation.exclude ?? {},

  transformSource: (code) => code,
  transformFile: (code, { item, rel }) => (item ? themeFile(code, item, rel) : code),

  // The preview is the scene beui.dev shows, laid out at the width its card gives it.
  async demo(item) {
    if (!item.demoPath || !item.demoExport) return null;
    const spec = `@/${item.demoPath.replace(/\.tsx$/, "")}`;
    const width = curation.previewWidth?.[item.name];
    const style = width ? `{ width: ${JSON.stringify(width)}, maxWidth: "100%" }` : null;
    if (!style) return `import { ${item.demoExport} } from "${spec}";\n\nexport default ${item.demoExport};\n`;
    return `import { ${item.demoExport} } from "${spec}";\n\nexport default function Preview() {\n  return (\n    <div style={${style}}>\n      <${item.demoExport} />\n    </div>\n  );\n}\n`;
  },
  transformDemo: (code) => code,

  reportNotes: [
    `Read from the registry https://beui.dev/r/registry.json (each item's files) and the repository at commit ${SHA} (the preview scene of each item, components/previews/).`,
    "beUI Pro (pro.beui.dev: premium blocks, landing templates, Pro mobile) has a paid licence: never fetched.",
    "beUI's theme item is not installed: border-strong → input, success → brand-3, warning → primary; scrollbar-hide and press become plain Tailwind classes.",
    "Gradient fills become flat tints, shadows, glows and blurred backdrops go, radii 16/24 become 12; colours map onto Dahomey's tokens.",
  ],
};
