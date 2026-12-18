// Andromeda Legacy (https://aicanvas.me/design-systems/andromeda): AI Canvas's free design system,
// MIT, in the same repository as the free components (design-systems/andromeda/): tokens, 39
// components and four templates (mission-control, resource-planning, service-order, signal-room).
//
// - Licence: MIT (« MIT License  Copyright (c) 2026 AI Canvas »), pinned in aicanvas-shared.mjs.
//   Andromeda Pro (design-systems/andromeda-pro), its templates and the installable AI Brain are
//   AI Canvas Premium: never read. The fifth Legacy example (exchange-terminal) is unpublished by
//   AI Canvas and a trading screen: left out. Legacy's own rules file (rules.md) is not imported.
// - Its look stays (mono type, hairline frames, corner markers) but its colours are Dahomey's: the
//   colour tokens read Dahomey's theme variables, so the system follows the ten themes in light
//   and dark. Its turquoise accent is the theme's --primary, its fault red Dahomey's destructive.
// - Each component installs with what it imports (tokens, helpers, other components) and with its
//   demo, the sample AI Canvas shows on the component's page (app/_lib/andromeda/andromeda-demos.tsx,
//   split per component). Each template installs with its folder.
import { readFileSync } from "node:fs";
import { dirname, join, posix } from "node:path";
import { fileURLToPath } from "node:url";
import { fetchText } from "../lib/fetch.mjs";
import { tidyClassStrings } from "../lib/theme.mjs";
import { COPYRIGHT, MIT_TEXT, RAW, REPO, SHA, flattenEffects, packagesOf, readDarkTheme, readMotion, swapIcons } from "./aicanvas-shared.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const cache = join(here, "../.cache/andromeda/text");
const curation = JSON.parse(readFileSync(join(here, "andromeda.curation.json"), "utf8"));
const ROOT = "design-systems/andromeda";

export const COMPONENTS = [
  "Alert", "Avatar", "Badge", "Button", "Card", "Checkbox", "CornerMarkers", "DateRangePicker", "Drawer", "EmptyState", "HeatGrid", "IconButton",
  "Input", "NavItem", "PanelHeader", "PanelMenu", "Planet", "ProgressBar", "RadarChart", "Radio", "SearchField", "SegmentedControl", "Slider", "Spinner",
  "StatTile", "Table", "Tag", "Textarea", "Toggle", "Tooltip", "TrendChart", "UserCard", "UserMenu", "MetricChart", "Gauge", "Waveform", "MediaCard",
  "DataTable", "MusicPlayer",
];
export const TEMPLATES = ["mission-control", "resource-planning", "service-order", "signal-room"];
const kebab = (s) => s.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();

// ------------------------------------------------------------------ Dahomey's colours

const mix = (token, pct, other = "transparent") => `color-mix(in srgb, var(--${token}) ${pct}%, ${other})`;
/** Andromeda's colour roles → Dahomey's theme variables (the same in light and dark: they follow the theme). */
export const COLOURS = {
  text: { primary: "var(--foreground)", secondary: mix("foreground", 78), muted: "var(--muted-foreground)", faint: mix("muted-foreground", 75) },
  surface: { base: "var(--background)", raised: "var(--surface-1)", overlay: "var(--surface-2)", hover: "var(--surface-2)", active: "var(--surface-3)" },
  border: { subtle: "var(--border)", base: mix("foreground", 20), bright: mix("foreground", 32), strong: "var(--muted-foreground)", alpha: mix("foreground", 16) },
  accent: { 100: mix("primary", 45, "var(--foreground)"), 200: mix("primary", 72, "var(--foreground)"), 300: "var(--primary)", 400: mix("primary", 70, "var(--background)"), 500: mix("primary", 30, "var(--background)"), alpha: mix("primary", 24), on: mix("primary", 45, "var(--foreground)") },
  red: { 100: mix("destructive", 45, "var(--foreground)"), 200: mix("destructive", 72, "var(--foreground)"), 300: "var(--destructive)", 400: mix("destructive", 70, "var(--background)"), 500: mix("destructive", 30, "var(--background)"), alpha: mix("destructive", 24), on: mix("destructive", 45, "var(--foreground)") },
  // Caution reads in the theme's primary, as warnings do across Dahomey (no amber, which reads gold).
  orange: { 100: mix("primary", 45, "var(--foreground)"), 200: mix("primary", 72, "var(--foreground)"), 300: "var(--primary)", 400: mix("primary", 70, "var(--background)"), 500: mix("primary", 30, "var(--background)"), alpha: mix("primary", 24), on: mix("primary", 45, "var(--foreground)") },
  // Decorative gradients are flat in the house style.
  gradient: { accentFade: "var(--surface-1)", accentSweep: "var(--surface-1)", surfaceSoft: "var(--surface-1)" },
};

/** tokens.ts: every colour of both palettes (dark `tokens`, `light`) reads Dahomey's variables; no shadows. */
export function mapTokensFile(code) {
  let section = null;
  return code
    .split("\n")
    .map((line) => {
      const open = line.match(/^ {4}(text|surface|border|accent|red|orange|gradient): \{/);
      if (open) section = open[1];
      else if (/^ {4}\},?$/.test(line)) section = null;
      const entry = section && line.match(/^( {6})('?[\w]+'?|\d+):(\s*)(['"])(.*)\4,(.*)$/);
      if (!entry) return line;
      const key = entry[2].replace(/'/g, "");
      const value = COLOURS[section]?.[key];
      return value ? `${entry[1]}${entry[2]}:${entry[3]}'${value}',${entry[6]}` : line;
    })
    .join("\n")
    .replace(/shadowColor: '[^']*'/g, "shadowColor: 'transparent'")
    .replace(/fontSans: "[^"]*"/, 'fontSans: "var(--font-mono), ui-monospace, monospace"')
    .replace(/fontMono: "[^"]*"/, 'fontMono: "var(--font-mono), ui-monospace, monospace"');
}

// ------------------------------------------------------------------ pictures and sample content

const media = (sub, names) => names.map((n) => `/demo-media/${sub}/${n}`);
const POOLS = {
  avatars: media("avatars", ["bot-orb.webp", "bot-capsule.webp", "bot-android.webp", "bot-cube.webp"]),
  objets: media("objets", ["rocket.webp", "orb.webp", "watch.webp", "camera.webp", "smartphone.webp", "laptop.webp"]),
  photos: media("photos", ["kente-motifs.webp", "ganvie-pirogue.webp", "cotonou-fleurs.webp", "ouidah-fresque.webp", "kente-bandes.webp", "ganvie-lac.webp"]),
};
const REMOTE = /https:\/\/(?:ik\.imagekit\.io|images\.unsplash\.com)\/[^'"`\s]*/g;
const PORTRAITS = ["photo-1543610892", "photo-1669287731"];

export function swapPictures(code, path) {
  const seen = new Map();
  const pool = /mission-control\/data/.test(path) ? POOLS.objets : POOLS.photos;
  return code.replace(REMOTE, (url) => {
    if (PORTRAITS.some((p) => url.includes(p))) return url.includes(PORTRAITS[0]) ? POOLS.avatars[0] : POOLS.avatars[1];
    if (!seen.has(url)) seen.set(url, pool[seen.size % pool.length]);
    return seen.get(url);
  });
}

function transform(code, path) {
  let out = readDarkTheme(readMotion(code));
  if (path === `${ROOT}/tokens.ts`) out = mapTokensFile(out);
  // A template sits inside the site's page: its <main> becomes a section, the page keeps one main landmark.
  if (path.includes("/examples/")) out = out.replace(/<main(?=[\s>])/g, "<section").replace(/<\/main>/g, "</section>");
  // The templates' brand line names AI Canvas's product: a neutral word instead.
  if (path.includes("/examples/")) out = out.replace(/>(\s*)Andromeda(\s*)</g, ">$1Console$2<");
  out = swapPictures(flattenEffects(out), path);
  for (const [from, to] of curation.names) out = out.split(from).join(to);
  return tidyClassStrings(out);
}

// ------------------------------------------------------------------ files and their imports

/** Relative imports of a file, resolved to repository paths. */
function localImports(code, path, files) {
  const out = [];
  for (const [, spec] of code.matchAll(/(?:from|import\()\s*['"](\.{1,2}\/[^'"]+)['"]/g)) {
    const base = posix.normalize(posix.join(posix.dirname(path), spec));
    const hit = [base, `${base}.ts`, `${base}.tsx`, `${base}/index.tsx`, `${base}/index.ts`].find((p) => files.has(p));
    if (hit) out.push(hit);
  }
  return out;
}

/** A file and everything it imports, transitively. */
function closure(start, files) {
  const seen = new Set();
  const visit = (p) => {
    if (seen.has(p)) return;
    seen.add(p);
    for (const dep of localImports(files.get(p), p, files)) visit(dep);
  };
  for (const s of start) visit(s);
  return [...seen].sort();
}

// ------------------------------------------------------------------ demos, split per component

/**
 * AI Canvas's component page demos live in one module (app/_lib/andromeda/andromeda-demos.tsx).
 * Each component gets its own demo file: its demo function, the helpers and data it uses, and
 * only the imports those need, under design-systems/andromeda/demos/<slug>.tsx.
 * @param {string} src
 * @returns {Record<string, string>}
 */
export function splitDemos(src) {
  const firstDecl = src.search(/\n(?:function|const) /);
  const head = src.slice(0, firstDecl);
  const body = src.slice(firstDecl, src.indexOf("// ─── Public switcher"));
  const decls = body
    .split(/\n(?=(?:function|const) )/)
    .map((d) => d.trim())
    .filter((d) => /^(?:function|const) /.test(d))
    .map((d) => ({ name: d.match(/^(?:function|const) (\w+)/)[1], code: d }));
  const map = [...src.matchAll(/\n {2}'?([\w-]+)'?: (\w+Demo),/g)].map((m) => ({ slug: m[1], fn: m[2] }));
  const imports = [...head.matchAll(/import\s+(type\s+)?\{([^}]+)\}\s+from\s+['"]([^'"]+)['"];?|import\s+(\w+)\s+from\s+['"]([^'"]+)['"];?/g)].map((m) =>
    m[2] ? { type: Boolean(m[1]), names: m[2].split(",").map((s) => s.trim()).filter(Boolean), from: m[3] } : { names: [m[4]], from: m[5], def: true },
  );
  /** @type {Record<string, string>} */
  const out = {};
  for (const { slug, fn } of map) {
    const used = new Set();
    const visit = (name) => {
      if (used.has(name)) return;
      const d = decls.find((x) => x.name === name);
      if (!d) return;
      used.add(name);
      for (const other of decls) if (other.name !== name && new RegExp(`\\b${other.name}\\b`).test(d.code)) visit(other.name);
    };
    visit(fn);
    const code = decls.filter((d) => used.has(d.name)).map((d) => d.code).join("\n\n");
    const lines = [];
    for (const imp of imports) {
      const names = imp.names.filter((n) => new RegExp(`\\b${n.split(/\s+as\s+/).pop()}\\b`).test(code));
      if (!names.length) continue;
      // From design-systems/andromeda/demos/: the system's files are one folder up; v2 components come straight from components/.
      let from = imp.from.replace(/^(\.\.\/)+design-systems\/andromeda\//, "../");
      if (/andromeda-v2\.generated$/.test(from)) {
        for (const n of names) lines.push(`import { ${n} } from '../components/${n}'`);
        continue;
      }
      if (from === "react") from = "react";
      lines.push(imp.def ? `import ${names[0]} from '${from}'` : `import ${imp.type ? "type " : ""}{ ${names.join(", ")} } from '${from}'`);
    }
    const needsReact = /\bReact\./.test(code) && !lines.some((l) => /from 'react'/.test(l));
    out[slug] = `'use client'\n\n${needsReact ? "import type React from 'react'\n" : ""}${lines.join("\n")}\n\n${code.replace(new RegExp(`^function ${fn}\\(`, "m"), `export default function ${fn}(`)}\n`;
  }
  return out;
}

// ------------------------------------------------------------------ the source

export default {
  id: "andromeda",
  prefix: "andromeda",
  name: "Andromeda Legacy",
  homepage: "https://aicanvas.me/design-systems/andromeda",
  registryUrl: `${REPO}/tree/${SHA}/${ROOT}`,
  updatedAt: "2026-12-07",
  licence: {
    spdx: "MIT",
    copyright: COPYRIGHT,
    url: `${REPO}/blob/${SHA}/LICENSE`,
    thirdParty: [
      `- Source: https://aicanvas.me/design-systems/andromeda (repository ${REPO}, commit ${SHA}, folder ${ROOT}/ and the component demos of app/_lib/andromeda/andromeda-demos.tsx).`,
      "- Licence: MIT, LICENSE file of the repository (« MIT License  Copyright (c) 2026 AI Canvas »); the README calls Andromeda Legacy « free to use, forever ».",
      "- Not used: Andromeda Pro, its templates and the installable AI Brain (AI Canvas Premium, proprietary); the unpublished exchange-terminal example; AI Canvas's Line icons (lucide-react instead); the Andromeda logo mark (a lucide glyph instead).",
      "- Used in: `registry/dahomey/andromeda/`, installed into `components/dahomey/andromeda/`.",
      "- Changes: colour tokens read Dahomey's theme variables, decorative gradients and shadows are flat, Dahomey's mono font, `motion/react` for framer-motion, neutral French sample names and Dahomey's pictures.",
      "",
      MIT_TEXT,
    ].join("\n"),
  },
  theme: false,
  page: {
    route: "andromeda",
    title: "Andromeda Legacy",
    section: "composants",
    icon: "andromeda",
    lead: "le système de design libre d'AI Canvas, à l'allure de plan technique : texte à chasse fixe, cadres au trait fin et repères d'angle. Ses composants et ses quatre modèles d'écran suivent les couleurs du thème Dahomey.",
  },
  preview: {
    size: "md",
    interactive: true,
    categorySize: { modeles: "lg" },
    categoryFrame: { modeles: [1440, 900] },
  },
  categories: curation.categories,
  category: (item) => curation.category[item.name],
  rel: (file) => file.path.slice(ROOT.length + 1),
  title: (item) => curation.fr[item.name]?.[0] ?? item.title,
  describe: (d) => d,

  async loadIndex() {
    const tree = JSON.parse(await fetchText(`https://api.github.com/repos/aicanvas-me/aicanvas/git/trees/${SHA}?recursive=1`, cache));
    // Only Legacy's own folder; andromeda-pro, exchange-terminal, rules.md and the tools stay unread.
    const paths = tree.tree
      .map((t) => t.path)
      .filter((p) => p.startsWith(`${ROOT}/`) && /\.(tsx|ts)$/.test(p) && !/\/(_tools|exchange-terminal)\//.test(p));
    const files = new Map();
    for (const p of paths) files.set(p, swapIcons(await fetchText(`${RAW}/${p}`, cache)));
    const demos = splitDemos(swapIcons(await fetchText(`${RAW}/app/_lib/andromeda/andromeda-demos.tsx`, cache)));
    for (const [slug, code] of Object.entries(demos)) files.set(`${ROOT}/demos/${slug}.tsx`, code);
    const item = (name, title, entries, type) => {
      const list = closure(entries, files);
      const code = list.map((p) => files.get(p)).join("\n");
      return {
        name,
        title,
        description: curation.fr[name]?.[1] ?? title,
        type,
        dependencies: packagesOf(readMotion(code)),
        devDependencies: /from ['"]three['"]/.test(code) ? ["@types/three"] : [],
        files: list.map((p) => ({ path: p, type: p.includes("/components/lib/") || p.endsWith("tokens.ts") ? "registry:lib" : "registry:component", content: files.get(p) })),
      };
    };
    const items = [
      ...COMPONENTS.map((c) => {
        const slug = kebab(c);
        const demo = `${ROOT}/demos/${slug}.tsx`;
        return item(slug, c, [`${ROOT}/components/${c}.tsx`, ...(files.has(demo) ? [demo] : [])], "registry:ui");
      }),
      ...TEMPLATES.map((t) => item(t, t, [`${ROOT}/examples/${t}/index.tsx`], "registry:block")),
    ];
    return { items };
  },

  transformFile: (code, { file, item }) => (item ? transform(code, file.path) : code),

  async demo(item) {
    if (TEMPLATES.includes(item.name)) {
      // On the site the template sits in a host that sizes it (AI Canvas's .aic-tpl-host).
      return `import Template from "@/${ROOT}/examples/${item.name}/index";\n\nexport default function Preview() {\n  return (\n    <div className="aic-tpl-host" style={{ width: 1440, height: 900 }}>\n      <Template />\n    </div>\n  );\n}\n`;
    }
    const [w, h] = curation.frame?.[item.name] ?? curation.frames?.[curation.category[item.name]] ?? [520, 340];
    return `import Demo from "@/${ROOT}/demos/${item.name}";\n\nexport default function Preview() {\n  return (\n    <div style={{ width: ${w}, minHeight: ${h}, display: "grid", placeItems: "center", padding: 24, fontFamily: "var(--font-mono)" }}>\n      <Demo />\n    </div>\n  );\n}\n`;
  },

  reportNotes: [
    `Read from the repository at commit ${SHA}: ${ROOT}/ (tokens, components, components/lib, examples except exchange-terminal) and app/_lib/andromeda/andromeda-demos.tsx. Nothing of Andromeda Pro (another folder, premium) is read.`,
    "Colours: the tokens read Dahomey's theme variables (accent → --primary, fault red → --destructive, surfaces and text → Dahomey's); caution orange → --primary, as warnings do across Dahomey. Gradients are flat, shadows transparent, the font is Dahomey's mono.",
    "Icons: AI Canvas's Line icons → lucide-react. The Andromeda logo mark → a lucide glyph.",
    "Demos: AI Canvas's single demo module is split into one demo per component (demos/<slug>.tsx), installed with it.",
  ],
};
