// Knowns UI: the free registry (https://knowns-ui.com/r/registry.json, 265 items: 148 ui, 106 blocks,
// 11 libs), MIT, Copyright (c) 2026 Knowns Lab. Knowns UI Pro (about 220 items: Event Calendar, the CRM
// template, most templates…) has a commercial licence: it is never fetched, read or adapted here. Only
// what the free registry serves AND the free tier of Knowns' own index lists (knowns.free.json, read
// from its MCP `list_components` with tier "free", the same list as llms.txt) is imported; the shared
// libraries the free items install with them come along as hidden parts.
//
// Knowns is a whole kit: its own button, input, menu… Those primitives are installed with the blocks
// that use them but are not listed (Dahomey has its own). Their icons folder ships third-party marks
// (model providers, tools, sign-in providers, social networks) that the MIT licence does not cover:
// the data is emptied, so every lookup falls back to Knowns' own neutral glyphs.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const FREE = JSON.parse(readFileSync(join(here, "knowns.free.json"), "utf8"));
const TITLES = JSON.parse(readFileSync(join(here, "knowns.titles.json"), "utf8"));
const DEMOS = join(here, "knowns-demos");

/** Shared libraries of the free items: not entries of Knowns' index, installed with the items that need them. */
const LIBS = new Set([
  "home-link",
  "knowns-icons",
  "motion",
  "permissions",
  "quiz-glyphs",
  "quiz",
  "knowns-core",
  "scroll-stage",
  "social",
  "knowns-field",
  "knowns-floating",
  "backgrounds-core",
  "content-core",
  "marketing-2b-core",
  "marketing-core",
  "illustrations-core",
  "text-animation-core",
  "class-core",
  "expense-core",
  "agent-cli-core",
]);

/** Knowns primitives with a Dahomey twin (or a twin in another imported source): installed as parts, not listed. */
const PARTS = new Set([
  "accordion",
  "alert",
  "animated-number",
  "avatar",
  "badge",
  "breadcrumb",
  "button",
  "calendar",
  "card",
  "carousel",
  "chart",
  "checkbox",
  "code-block",
  "combobox",
  "command-menu",
  "context-menu",
  "custom-cursor",
  "data-table",
  "date-picker",
  "date-range-picker",
  "decode-text",
  "dialog",
  "drawer",
  "dropdown",
  "empty",
  "file-drop",
  "hover-card",
  "input",
  "kbd",
  "knowns-field",
  "marquee",
  "menu",
  "number-ticker",
  "otp-input",
  "pagination",
  "password-field",
  "popover",
  "progress",
  "radio-group",
  "resizable",
  "resolve-entrance",
  "segmented-control",
  "select",
  "separator",
  "sheet",
  "shine-border",
  "skeleton",
  "slider",
  "social-button",
  "spinner",
  "status-dot",
  "stepper",
  "switch",
  "tabs",
  "tag",
  "textarea",
  "theme-toggle",
  "thinking-indicator",
  "toast",
  "toggle-group",
  "tooltip",
  "uploader",
  "docs-install",
  "docs-page-header",
  "docs-preview",
  "docs-toc",
  "docs-layout",
  "sidebar-docs",
  "settings-layout",
  "agent-cli-neutral",
  "live-activity",
  "token-stream",
  "word-rotate",
  "heatmap",
]);

/** Reviewed on the contact sheets and not listed: still installed when another item needs them. */
const DROPPED = {
  "team-switcher": "a closed trigger at rest; Dahomey's sidebar switchers cover it",
  "user-menu": "an avatar alone at rest; the menu only opens on click",
  "role-picker": "a closed select at rest, a near twin of Dahomey's select",
  "footer-minimal": "one line of links: a near twin of the other footers",
  "footer-columns": "a near twin of Site footer (columns, newsletter, legal)",
  "release-path": "scroll-driven: the line draws as the page scrolls, a fixed preview shows a sliver",
};

const isListed = (name) => !LIBS.has(name) && !PARTS.has(name) && !DROPPED[name];

const BRANDED_CLI = "imitates a named product's terminal (its look, header mark and character art): trade dress, not ours to ship";
const EXCLUDE = {
  "agent-cli": "bundles the eight terminal looks, seven of them named after other products (Claude, Codex, Grok…)",
  "agent-cli-antigravity": BRANDED_CLI,
  "agent-cli-antigravity-session": BRANDED_CLI,
  "agent-cli-claude": BRANDED_CLI,
  "agent-cli-claude-session": BRANDED_CLI,
  "agent-cli-codex": BRANDED_CLI,
  "agent-cli-codex-session": BRANDED_CLI,
  "agent-cli-grok": BRANDED_CLI,
  "agent-cli-grok-session": BRANDED_CLI,
  "agent-cli-hermes": BRANDED_CLI,
  "agent-cli-hermes-session": BRANDED_CLI,
  "agent-cli-opencode": BRANDED_CLI,
  "agent-cli-opencode-session": BRANDED_CLI,
  "agent-cli-pi": BRANDED_CLI,
  "agent-cli-pi-session": BRANDED_CLI,
  "model-reel": "a marquee of AI provider logos: without the trademarks (not MIT) only names drift, nothing worth keeping",
  "model-orbit": "AI provider logos orbiting a hub: without the trademarks (not MIT) it is a ring of identical bots",
  "gradient-text": "decorative flowing gradient (house style forbids it)",
  aurora: "soft drifting colour fields: a decorative gradient (house style forbids it)",
  "gradient-floor": "a lit gradient floor with a glow: decorative gradient (house style forbids it)",
  "open-in-ai": "built around handing a prompt to named third-party AI products, with their names and marks",
  sortable: "needs @dnd-kit (four packages the site does not carry); Dahomey's data table already reorders",
  "flow-approve-a-tool-call": "a wiring file over blocks imported on their own, with no demo data of its own",
  "flow-book-a-meeting": "a wiring file over blocks imported on their own, with no demo data of its own",
  "flow-cancel-an-idle-subscription": "a wiring file over blocks imported on their own, with no demo data of its own",
  "flow-sign-up-and-set-up": "a wiring file over blocks imported on their own, with no demo data of its own",
};

/** Knowns' own groups → our sub-categories (French labels below). */
const GROUPS = {
  "components/Actions": "actions",
  "components/Forms": "formulaires",
  "components/Data display": "donnees",
  "components/Feedback": "retours",
  "components/Navigation": "navigation",
  "components/Overlays": "fenetres",
  "components/Effects": "effets",
  "components/Text Animation": "text-animations",
  "blocks/Agents": "agents",
  "blocks/Operations": "agents",
  "blocks/Agent CLI Sessions": "agents",
  "blocks/Runs & traces": "traces",
  "blocks/Review": "traces",
  "blocks/Chat": "chat",
  "blocks/CRM": "crm",
  "blocks/Analytics & Maps": "analytique",
  "blocks/Account & Settings": "compte",
  "blocks/Workspace": "espace",
  "blocks/Content": "contenu",
  "blocks/Education": "education",
  "blocks/Layout": "structure",
  "blocks/Marketing": "marketing",
  "blocks/Illustrations": "illustrations",
  "blocks/Backgrounds": "backgrounds",
  "templates/Dashboards": "modeles",
  "templates/Docs sites": "modeles",
};
/** Items Knowns files under « Other »: where they belong here. */
const OTHER = {
  "auth-page": "compte",
  "settings-api-keys": "compte",
  "settings-billing": "compte",
  "settings-license-key": "compte",
  "settings-notifications": "compte",
  "settings-profile": "compte",
  "settings-security": "compte",
  "settings-team": "compte",
  "agent-cli-neutral-session": "agents",
  "reply-wall": "marketing",
};

/**
 * House-style fixes, per file (rel path): halos, coloured shadows and decorative glows removed. Each
 * pattern must match, or the import fails, so a change upstream is noticed.
 */
const PATCHES = {
  "illustrations/run-pulse.tsx": [
    [/\{\/\* Soft hue glow behind the lead\. \*\/\}\s*<div[\s\S]*?\/>\n\s*/, ""],
    [",0_10px_30px_-12px_color-mix(in_srgb,var(--hue)_60%,transparent)", ""],
    [" [box-shadow:0_0_14px_color-mix(in_srgb,var(--hue)_45%,transparent)]", ""],
    [/\[5, 2\]\.map/g, "[2].map"],
  ],
  "illustrations/tab-overload.tsx": [["shadow-[0_2.4cqw_6cqw_-2cqw_color-mix(in_srgb,var(--kn-ill)_45%,transparent)]", "shadow-[0_1.2cqw_3cqw_-1.4cqw_rgb(0_0_0/0.3)]"]],
  // Accessibility: kind labels on tinted tiles read in the text colour (4.5:1), and the question is the
  // first heading under a page's h1.
  "file-result/file-result.tsx": [[/(bg-(?:destructive|brand-3|primary|brand-2)\/1[24]) text-(?:destructive|brand-3|primary|brand-2)/g, "$1 text-foreground"]],
  "ai-answer/ai-answer.tsx": [[/<h3 className="text-\[16px\] font-semibold([^"]*)">\{question\}<\/h3>/, '<h2 className="text-[16px] font-semibold$1">{question}</h2>']],
  // Demo data that names third-party products: neutral names instead.
  "blocks/templates/app-dashboard.tsx": [
    ['model: "Opus 5.5"', 'model: "Large model"'],
    ['model: "Haiku 5.5"', 'model: "Fast model"'],
    ['model: "Sonnet 5.5"', 'model: "Balanced model"'],
    ['tools: ["Web search", "Notion"]', 'tools: ["Web search", "Docs"]'],
  ],
  "illustrations/tool-beam.tsx": [[/<div\n\s*className="absolute -inset-\[5cqw\] rounded-full \[animation:kntb-halo[^"]*"\n\s*style=\{\{ background: `radial-gradient[^`]*` \}\}\n\s*\/>\n\s*/, ""]],
};

/**
 * Every file: Knowns lifts its dark surfaces by mixing the card with the text colour, which on Dahomey's
 * dark ground gives a grey slab. Dahomey's own surfaces take its place.
 */
const SURFACES = [
  [/color-mix\(in_srgb,var\(--(?:card|popover)\)_(?:[6-9]\d)%,var\(--foreground\)\)/g, "var(--surface-2)"],
  [/color-mix\(in_srgb,var\(--(?:card|popover)\)_(?:[1-5]\d)%,var\(--foreground\)\)/g, "var(--surface-3)"],
  // No glass: the blur behind sticky bars, tooltips and panels goes, their own surface stays.
  [/ (?:[\w-]+:)*backdrop-blur(?:-[\w[\]().]+)?(?=[\s"'`])/g, ""],
  // Literal oklch colours (chart series, vivid rings, status tints) take the token of their hue, as hex colours do.
  [/oklch\(([\d.]+) ([\d.]+) ([\d.]+)\)/g, (_, l, c, h) => `var(--${oklchToken(Number(c), Number(h))})`],
];

function oklchToken(chroma, hue) {
  if (chroma < 0.03) return "muted-foreground";
  if (hue < 40 || hue >= 340) return "destructive";
  if (hue < 100) return "primary";
  if (hue < 200) return "brand-3";
  if (hue < 260) return "primary";
  return "brand-2";
}

function patch(code, rel) {
  let out = SURFACES.reduce((c, [from, to]) => c.replace(from, to), code);
  for (const [from, to] of PATCHES[rel] ?? []) {
    const next = out.replace(from, to);
    if (next === out) throw new Error(`knowns patch did not apply in ${rel}: ${from}`);
    out = next;
  }
  return out;
}

/** Paths: registry/knowns/ui/knowns/x → x, registry/knowns/lib/knowns/x → lib/x. */
function rel(file) {
  return file.path.replace(/^registry\/knowns\/ui\/knowns\//, "").replace(/^registry\/knowns\/lib\/knowns\//, "lib/");
}

/** Third-party marks are emptied: every lookup falls back to Knowns' own neutral glyphs. */
function neutralise(code, path) {
  if (/icons\/model-icons\.data\.ts$/.test(path)) return "// Provider logos are trademarks (not MIT): left out, modelIcon() falls back to Knowns' own glyphs.\nexport const MODEL_SVGS: Record<string, string> = {};\n";
  if (/icons\/tool-icons\.data\.ts$/.test(path))
    return "// Tool logos and brand marks are trademarks (not MIT): left out, toolIcon() falls back to Knowns' own glyphs.\nexport const TOOL_SVGS: Record<string, string> = {};\nexport const BRAND_MARK_SVGS: Record<string, string> = {};\n";
  if (/icons\/social-icons\.data\.ts$/.test(path)) return "// Sign-in provider marks are trademarks (not MIT): left out, buttons show the provider's name.\nexport const SOCIAL_MARKS: Record<string, { d: string; hex: string }> = {};\n";
  if (/lib\/knowns\/social\.tsx$/.test(path)) {
    // Network silhouettes are trademarks: every platform gets the neutral link glyph.
    return code
      .replace(/\/\*\* Filled brand silhouettes[^\n]*\n\s*const PATHS: Partial<Record<SocialKind, string>> = \{[\s\S]*?\n\};\n/, "/** Network marks are trademarks (not MIT): left out, every platform shows a neutral glyph. */\nconst PATHS: Partial<Record<SocialKind, string>> = {};\n")
      .replace("{d ? <path d={d} /> : <g transform=\"scale(1.3333)\">{GENERIC[kind]}</g>}", "{d ? <path d={d} /> : <g transform=\"scale(1.3333)\">{GENERIC[kind] ?? GENERIC.site}</g>}");
  }
  return code;
}

/** A registry item's `css` (nested rules) as a stylesheet. */
function cssText(rules, depth = 0) {
  const pad = "  ".repeat(depth);
  return Object.entries(rules)
    .map(([key, value]) => (value && typeof value === "object" ? `${pad}${key} {\n${cssText(value, depth + 1)}\n${pad}}` : `${pad}${key}: ${value};`))
    .join("\n");
}

/** The site's copy of knowns-core's CSS (motion tokens, keyframes, scrollbars): what `shadcn add` puts in a project's stylesheet. */
function writeSiteCss(css) {
  const out = join(here, "../../../apps/www/styles/knowns.css");
  const text = `/*\n * Knowns UI core styles (knowns-core registry item), from Knowns UI (https://knowns-ui.com).\n * Copyright (c) 2026 Knowns Lab. MIT licence. Generated by scripts/import-registry/sources/knowns.mjs. See THIRD_PARTY.md.\n */\n${cssText(css)}\n`;
  if (!existsSync(out) || readFileSync(out, "utf8") !== text) writeFileSync(out, text);
}

const MIT = `MIT License. Copyright (c) 2026 Knowns Lab. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.`;

export default {
  id: "knowns",
  prefix: "knowns",
  name: "Knowns UI",
  homepage: "https://knowns-ui.com",
  registryUrl: "https://knowns-ui.com/r/registry.json",
  itemUrl: (name) => `https://knowns-ui.com/r/${name}.json`,
  sourceUrls: ["https://ui.knowns.dev/r/", "https://knowns-ui.com/r/"],
  updatedAt: "2026-12-04",
  licence: {
    spdx: "MIT",
    copyright: "Copyright (c) 2026 Knowns Lab",
    url: "https://knowns-ui.com/license",
    thirdParty: [
      "- Source: https://knowns-ui.com (free registry https://knowns-ui.com/r/registry.json, repository https://github.com/knowns-dev/knowns-ui, commit e0f3590).",
      "- Licence: « Free items are licensed under the MIT License, Copyright (c) 2026 Knowns Lab » (https://knowns-ui.com/license, last updated 7 November 2026). Only the free items are used: each was checked against the free tier of Knowns' own index (llms.txt). Knowns UI Pro items have a commercial licence and are not used, read or adapted.",
      "- Not covered by the MIT licence and left out: the third-party logos of `lib/knowns/icons` (model providers, tools, sign-in providers) and the network marks of `lib/knowns/social.tsx`. Their data is emptied; Knowns' own neutral glyphs show instead. Terminal looks named after other products (Claude, Codex, Grok…) are not imported.",
      "- Demo avatars: DiceBear « Notionists » by Zoish, CC0 1.0, drawn with @dicebear/core (MIT).",
      "- Used in: `registry/dahomey/knowns/`, installed into `components/dahomey/knowns/`; demos in `components/imported/demos/knowns/` (site previews only).",
      "- Changes: Dahomey paths and colour tokens, French demo content, trademarks removed.",
      "",
      MIT,
    ].join("\n"),
  },
  scheme: "light",
  // Knowns' palette tokens that Tailwind would otherwise read from its default theme.
  cssVars: {
    "--color-indigo-300": "--brand-2",
    "--color-indigo-400": "--brand-2",
    "--color-indigo-500": "--brand-2",
    "--color-indigo-600": "--brand-2",
    "--color-indigo-700": "--brand-2",
  },
  page: {
    route: "knowns",
    title: "Knowns",
    section: "composants",
    icon: "knowns",
    lead: "écrans pour produits d'IA : agents en direct, traces, chat, réglages, CRM, sections marketing, illustrations et arrière-plans, chacun avec sa démo.",
  },
  preview: {
    size: "md",
    interactive: true,
    width: 560,
    categorySize: { marketing: "lg", structure: "lg", modeles: "lg", backgrounds: "lg", contenu: "lg", compte: "lg", crm: "lg", espace: "lg", agents: "lg", traces: "lg" },
    categoryWidth: { marketing: 1200, structure: 1200, modeles: 1280, contenu: 1100, compte: 980, crm: 980, espace: 980, agents: 980, traces: 980 },
    categoryFrame: { backgrounds: [1200, 520], modeles: [1280, 800] },
  },
  categories: {
    agents: "Agents",
    traces: "Exécutions et revues",
    chat: "Chat",
    crm: "CRM",
    analytique: "Analytique",
    compte: "Compte et réglages",
    espace: "Espace de travail",
    contenu: "Contenu",
    education: "Éducation",
    structure: "Structure de site et d'app",
    marketing: "Marketing",
    modeles: "Modèles",
    illustrations: "Illustrations",
    backgrounds: "Arrière-plans",
    actions: "Actions",
    formulaires: "Formulaires",
    donnees: "Affichage de données",
    retours: "Retours",
    navigation: "Navigation",
    fenetres: "Fenêtres",
    effets: "Effets",
    "text-animations": "Animations de texte",
  },
  skip(entry) {
    if (EXCLUDE[entry.name]) return EXCLUDE[entry.name];
    if (!LIBS.has(entry.name) && !FREE[entry.name]) return "not listed in the free tier of Knowns' index (llms.txt): left out";
    return null;
  },
  rel,
  prepare(item) {
    if (item.name === "knowns-core" && item.css) writeSiteCss(item.css);
    return null;
  },
  transformSource: (code, { file }) => neutralise(code, file.path),
  transformFile: (code, { rel: path }) => patch(code, path),
  // Knowns items name their own primitives button, input…: no swap for Dahomey's.
  equivalents: {},
  category(item) {
    if (OTHER[item.name]) return OTHER[item.name];
    const free = FREE[item.name];
    return (free && GROUPS[`${free.kind}/${free.category}`]) ?? "donnees";
  },
  title: (item) => TITLES[item.name]?.title ?? item.title ?? item.name,
  describe: (d) => d,
  /** Parts and libraries are installed, not listed: no catalogue entry. */
  expand: (item) => (isListed(item.name) ? [{ slug: item.name, title: TITLES[item.name]?.title ?? item.title, description: TITLES[item.name]?.description }] : []),
  async demo(item) {
    const path = join(DEMOS, `${item.name}.tsx`);
    if (!existsSync(path)) return null;
    return { code: readFileSync(path, "utf8"), origin: `__demo__/${item.name}.tsx` };
  },
  demoFiles: async () => ({ "_kit.tsx": readFileSync(join(DEMOS, "_kit.tsx"), "utf8") }),
  demoOnly: true,
  externals: { "@/registry/dahomey/": "@/registry/dahomey/" },
  reportNotes: [
    "Free tier only: an item had to be served by the free registry and listed as Free in Knowns' index (MCP list_components, tier free = llms.txt). template-saas-landing and template-waitlist-landing are served but not listed: left out.",
    "Pro items (Event Calendar, CRM template, Agent Build…) were never fetched or read.",
    "Libraries and Knowns' own primitives (button, input, menu, dialog…) are installed with the blocks that need them but not listed: Dahomey has its own.",
    "Third-party marks (lib/knowns/icons data, social network silhouettes) are emptied: Knowns' neutral glyphs show instead.",
    `Reviewed and not listed (installed when needed): ${Object.entries(DROPPED).map(([n, why]) => `${n} (${why})`).join("; ")}.`,
    "Every listed item renders through a demo written for Dahomey with Knowns' documented usage and French sample content; an item without one is not listed.",
  ],
};
