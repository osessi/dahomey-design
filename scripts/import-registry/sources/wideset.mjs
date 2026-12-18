// Wideset (https://wideset.co): Widelab's open-source design system, its components and its
// blocks (whole application screens composed from the components). Read from its shadcn registry
// (https://wideset.co/r/registry.json, built from the repository at the commit pinned below).
//
// - Licence: Apache-2.0, LICENSE and NOTICE of github.com/widelab-co/wideset (« Copyright 2026
//   Widelab »). Every file keeps the notice and says it was adapted; THIRD_PARTY.md carries the
//   NOTICE and the licence. Wideset has no paid tier: everything in the registry is free.
// - Only the blocks Dahomey does not already list are listed (wideset.curation.json, `include`),
//   each with the sample content Wideset composes it with. The components they are built from
//   install with them but are not listed: Dahomey already ships every one of those primitives.
// - Wideset styles itself with its own token classes (`bg-ws-static-container`, `p-ws-4`,
//   `typography-label-sm`…). Its stylesheet is rewritten onto Dahomey's tokens (wideset-css.mjs):
//   the classes stay, what they draw with is Dahomey's (surfaces, brand colours, ten themes,
//   radii up to 12px, no drop shadows).
// - Remix Icon becomes lucide (wideset.icons.json); brand glyphs are refused.
// - Popovers, menus and dialogs of a preview open inside its own frame (lib/preview.tsx), never
//   over the page; in an app they portal to the body as Wideset intends.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { spreadAsChild } from "../lib/as-child.mjs";
import { dahomeyWidesetCss } from "./wideset-css.mjs";

const SHA = "49d6c9260ce5428318897ecf8db8b1ba85776ee9";
const REPO = "https://github.com/widelab-co/wideset";
const HOME = "https://wideset.co";
const SITE = `${HOME}/r`;
const here = dirname(fileURLToPath(import.meta.url));
const curation = JSON.parse(readFileSync(join(here, "wideset.curation.json"), "utf8"));
const ICONS = JSON.parse(readFileSync(join(here, "wideset.icons.json"), "utf8"));
const included = new Set(Object.keys(curation.include));

// Registry items that are not code a block needs: Wideset's own stylesheets (replaced by ours),
// its font, its browser reset and its agent skills.
const NOT_CODE = {
  styles: "Wideset's compiled stylesheet: replaced by its Dahomey version (item styles)",
  "block-styles": "compiled layout utilities for projects without Tailwind: Dahomey runs Tailwind",
  theme: "Wideset's token source: rewritten onto Dahomey's tokens (item styles)",
  preflight: "a browser reset for projects without Tailwind",
  font: "the Inter font: Dahomey items take the page's font (Geist)",
};

const NOTICE = `Wideset Design System
Copyright 2026 Widelab

This product includes software developed by Widelab (https://widelab.co)
as part of Wideset, an open-source design system (https://wideset.co).
Source code: https://github.com/widelab-co/wideset`;

// ------------------------------------------------------------------ kit files Dahomey adds

const ICONS_KIT = (names) => `"use client";

import { forwardRef, type ComponentType, type RefAttributes } from "react";
import type { LucideIcon, LucideProps } from "lucide-react";
import {
${[...new Set(names.map((n) => n.replace("!", "")))].sort().map((n) => `  ${n} as Lucide${n},`).join("\n")}
} from "lucide-react";
import { cn } from "./utils";

/** An icon a Wideset component takes as a prop (any component that draws an svg from these props). */
export type IconComponent = ComponentType<Omit<LucideProps, "ref"> & RefAttributes<SVGSVGElement>>;

/**
 * The icons Wideset draws with Remix Icon, as their lucide equivalents. Like Wideset's
 * \`.remixicon\` rule, an icon takes the size of the text around it (1em) unless a class sizes it.
 */
function sized(Icon: LucideIcon, filled = false): LucideIcon {
  const Sized = forwardRef<SVGSVGElement, LucideProps>(({ className, ...props }, ref) => (
    <Icon ref={ref} className={cn("ws-icon", className)} {...(filled ? { fill: "currentColor" } : {})} {...props} />
  ));
  Sized.displayName = Icon.displayName;
  return Sized as LucideIcon;
}

${[...new Set(names)].sort().map((n) => `export const ${iconName(n)} = sized(Lucide${n.replace("!", "")}${n.endsWith("!") ? ", true" : ""});`).join("\n")}
`;

const PREVIEW_KIT = `"use client";

import { createContext } from "react";

/**
 * Where a preview of Dahomey Design shows an item: its frame. Popovers, menus and dialogs open
 * inside it (not over the page), and dialogs do not lock the page. In an app nothing provides it:
 * they portal to the body and behave as Wideset intends.
 */
export const PreviewFrame = createContext<HTMLElement | null>(null);
export const PreviewMode = createContext(false);

const keep = (event: Event) => event.preventDefault();

/**
 * In a preview, an open layer stays open while the visitor looks around the page (several
 * previews are open at once) and does not take the focus when it opens; its own close control
 * still closes it. In an app nothing provides PreviewMode and it behaves as Wideset intends.
 */
export const previewLayer = { onOpenAutoFocus: keep, onInteractOutside: keep };

`;

/** The name an icon is exported under: lucide's name and \`Icon\`, \`FilledIcon\` for a filled one. */
function iconName(mapped) {
  return mapped.endsWith("!") ? `${mapped.slice(0, -1)}FilledIcon` : `${mapped}Icon`;
}

// ------------------------------------------------------------------ code transforms

/** Remix icons → the kit's lucide icons. A brand glyph has no stand-in: the item must not use it. */
function swapIcons(code, path) {
  let out = code;
  const used = new Set();
  out = out.replace(/import\s*(type\s*)?\{([^}]*)\}\s*from\s*['"]@remixicon\/react['"];?\n?/g, (whole, typeOnly, list) => {
    const names = list.split(",").map((s) => s.trim()).filter(Boolean);
    const types = names.filter((n) => /^type\s/.test(n) || n === "RemixiconComponentType" || typeOnly).map((n) => n.replace(/^type\s+/, ""));
    const icons = names.filter((n) => !types.includes(n.replace(/^type\s+/, "")) && !/^type\s/.test(n));
    for (const n of icons) used.add(n);
    const lines = [];
    if (types.length) lines.push(`import type { IconComponent as RemixiconComponentType } from "@/lib/wideset/icons";\n`);
    if (icons.length) {
      const mapped = icons.map((n) => {
        const to = ICONS[n.replace(/^Ri/, "")];
        if (!to) throw new Error(`${path}: no lucide equivalent for ${n}`);
        if (to === "BRAND") throw new Error(`${path}: ${n} is a brand glyph`);
        return iconName(to);
      });
      lines.push(`import { ${[...new Set(mapped)].sort().join(", ")} } from "@/lib/wideset/icons";\n`);
    }
    return lines.join("");
  });
  for (const n of used) {
    const to = iconName(ICONS[n.replace(/^Ri/, "")]);
    out = out.replace(new RegExp(`\\b${n}\\b`, "g"), to);
  }
  if (/@remixicon\/react/.test(out)) out = out.replace(/import\s+type\s+\{\s*RemixiconComponentType\s*\}\s+from\s+['"]@remixicon\/react['"];?/g, `import type { IconComponent as RemixiconComponentType } from "@/lib/wideset/icons";`);
  if (/from\s*['"]@remixicon\/react['"]/.test(out)) throw new Error(`${path}: a Remix Icon import is left`);
  out = out.replace(/@remixicon\/react/g, "lucide-react").replace(/\bRemix Icon\b/g, "lucide");
  return out;
}

/** tailwindcss-radix variants (not a Dahomey plugin) as plain data-attribute variants. */
const radixVariants = (code) =>
  code
    .replace(/(?<![\w-])radix-state-([a-z-]+):/g, "data-[state=$1]:")
    .replace(/(?<![\w-])radix-disabled:/g, "data-[disabled]:")
    .replace(/(?<![\w-])radix-highlighted:/g, "data-[highlighted]:")
    .replace(/(?<![\w-])radix-side-([a-z]+):/g, "data-[side=$1]:");

/** Portals open in the preview's frame; dialogs and menus are not modal in a preview. */
function previewPortals(code) {
  let out = code;
  let touched = false;
  out = out.replace(/<((?:Modal|Sidepanel|DropdownMenu|Popover|Select|Tooltip|Dialog|AlertDialog|HoverCard|ContextMenu)Primitive)\.Portal(?=[\s>])([^>]*)>/g, (whole, p, attrs) => {
    touched = true;
    const explicit = attrs.match(/\s*\bcontainer=\{([^}]*)\}/);
    const rest = explicit ? attrs.replace(explicit[0], "") : attrs;
    return `<${p}.Portal container={${explicit ? `${explicit[1].replace(/\s*\?\?\s*undefined\s*$/, "")} ?? ` : ""}use(PreviewFrame) ?? undefined}${rest}>`;
  });
  out = out.replace(/<((?:Modal|Sidepanel|DropdownMenu|Dialog|AlertDialog|ContextMenu)Primitive)\.Root(?=[\s>/])([^>]*?)(\/?)>/g, (whole, p, attrs, self) => {
    touched = true;
    const explicit = attrs.match(/\bmodal=\{([^}]*)\}/);
    const rest = attrs.replace(/\s*\bmodal=\{[^}]*\}/, "");
    return `<${p}.Root${rest} modal={use(PreviewMode) ? false : ${explicit ? explicit[1] : "props.modal"}}${self}>`;
  });
  out = out.replace(/<((?:Modal|Sidepanel|DropdownMenu|Popover|Dialog|AlertDialog|ContextMenu)Primitive)\.(Content|SubContent)(?=[\s>])/g, (_, p, part) => ((touched = true), `<${p}.${part} {...(use(PreviewMode) ? previewLayer : {})}`));
  if (!touched) return code;
  // React's \`use\` reads a context and may sit in a branch (Wideset portals only on one branch).
  const names = ["PreviewFrame", "PreviewMode", "previewLayer"].filter((n) => new RegExp(`\\b${n}\\b`).test(out));
  return out.replace(/((?:^|\n)(?:import[^;]+;\n)+)/, `$1import { use } from "react";\nimport { ${names.join(", ")} } from "@/lib/wideset/preview";\n`);
}

/** A block fills its container (Wideset sizes it to the viewport). */
const fillContainer = (code) => code.replace(/(?<![\w-])(min-h|h)-dvh(?![\w-])/g, "$1-full").replace(/(?<![\w-])h-screen(?![\w-])/g, "h-full");

/** Neutral sample content: names, companies and places (curation `names`), applied to visible text. */
function neutralNames(code) {
  let out = code;
  for (const [from, to] of curation.rawNames ?? []) out = out.split(from).join(to);
  for (const [from, to] of curation.names) out = out.replace(new RegExp(`(?<![\\w@.-])${from.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\w-])`, "g"), to);
  return out;
}

/**
 * The app icon of the sign-in cards: a glass tile lit by gradients (forbidden here). The tile and
 * Wideset's own W are kept, flat: the tile in the brand colour, the W in the ink on it.
 */
function flatAppIcon(code) {
  const out = code.replace(/\n\/\/ Light-palette primitives[\s\S]*?const WHITE = [^\n]*\n/, "\n").replace(/  const id = useId\(\);\n  const url = [^\n]*\n\n/, "").replace(/<defs>[\s\S]*<\/svg>/, `<rect {...TILE} className="fill-(--primary)" />
      <path transform="translate(11.32 18.61)" d={W} className="fill-(--primary-foreground)" />
    </svg>`).replace(/import \{ useId \} from ['"]react['"];\n/, "");
  if (/gradient|useId/i.test(out.replace(/\/\*[\s\S]*?\*\//g, ""))) throw new Error("app-icon.tsx: gradients left");
  return out;
}

function transformSource(code, { file }) {
  let out = code;
  // Blocks import Wideset's compiled layout utilities for projects without Tailwind.
  out = out.replace(/^import\s+['"]@\/styles\/wideset-blocks\.css['"];?\n\n?/m, "");
  if (/\/app-icon\.tsx$/.test(file.path)) out = flatAppIcon(out);
  out = swapIcons(out, file.path);
  out = radixVariants(out);
  out = previewPortals(out);
  if (/^src\/blocks\//.test(file.path)) out = fillContainer(out);
  // Portraits of the sample people (photographs): Wideset shows their initials instead.
  if (/people\.assets\.ts$/.test(file.path)) out = out.replace(/export const PHOTOS: Record<string, string \| undefined> = \{[\s\S]*?\n\};/, "export const PHOTOS: Record<string, string | undefined> = {};");
  out = neutralNames(out);
  // The shadcn CLI rewrites a JSX \`asChild\` into Base UI's \`render\` in a Base UI project: Wideset is built on Radix.
  out = spreadAsChild(out);
  // A catalogue page has one main landmark (its own): a screen's <main> is a section.
  out = out.replace(/<main(?=[\s>])/g, "<section").replace(/<\/main>/g, "</section>");
  // Lint rules of Dahomey's config: an empty interface is a type alias; Wideset's unused-imports plugin is not installed.
  out = out.replace(/\binterface (\w+)(<[^>{]*>)?\s+extends\s+([^{]+?)\s*\{\s*\}/g, (_, name, params, base) => `type ${name}${params ?? ""} = ${base.split(/,(?![^<]*>)/).map((b) => b.trim()).join(" & ")};`);
  out = out.replace(/eslint-disable-next-line unused-imports\/no-unused-vars/g, "eslint-disable-next-line @typescript-eslint/no-unused-vars");
  // A wildcard class written in a comment (a ring colour from a CSS variable with a star) is read by Tailwind as a class.
  out = out.replace(/\[var\(--([\w-]*)\*\)\]/g, "[var(--$1…)]");
  for (const [from, to] of curation.filePatches?.[file.path] ?? []) {
    if (!out.includes(from)) throw new Error(`${file.path}: patch no longer applies (${from.slice(0, 60)}…)`);
    out = out.split(from).join(to);
  }
  return out;
}

// ------------------------------------------------------------------ the source

const nameOf = (url) => url.replace(/\?.*$/, "").replace(`${SITE}/`, "").replace(/\.json$/, "");

export default {
  id: "wideset",
  prefix: "wideset",
  slug: (name) => name.replace(/^block-/, ""),
  name: "Wideset",
  homepage: HOME,
  registryUrl: `${SITE}/registry.json`,
  sourceUrls: [`${SITE}/`],
  updatedAt: "2026-12-07",
  licence: {
    spdx: "Apache-2.0",
    copyright: "Copyright 2026 Widelab",
    url: `${REPO}/blob/${SHA}/LICENSE`,
    thirdParty: [
      `- Source: ${HOME}, the Wideset design system by Widelab (registry ${SITE}/registry.json, built from the repository ${REPO} at commit ${SHA}, branch develop).`,
      "- Licence: Apache License 2.0 (LICENSE of the repository, full text below), with the NOTICE file reproduced below as section 4(d) of the licence requires.",
      "- Used in: `registry/dahomey/wideset/`, installed into `components/dahomey/wideset/`: application screens (blocks) with the Wideset components they are built from, and Wideset's stylesheet (`styles/wideset.css`).",
      "- Changes (Apache-2.0 section 4(b)): every modified file says so in its header. Colours, surfaces, radii and shadows drawn with Dahomey's tokens (the stylesheet is rewritten, the classes are Wideset's); Remix Icon replaced by lucide; blocks fill their container instead of the viewport; popovers and dialogs of a preview open inside its frame; sample portraits replaced by initials and sample names made neutral.",
      "",
      "NOTICE:",
      "",
      "```",
      NOTICE,
      "```",
      "",
      "Licence:",
      "",
      "```",
      "__APACHE_LICENSE__",
      "```",
    ].join("\n"),
  },
  theme: false,
  page: {
    route: "wideset",
    title: "Wideset",
    section: "composants",
    icon: "wideset",
    lead: "des écrans d'application complets de Wideset, le système de design libre de Widelab : agents de code, parcours de connexion, abonnement, leçons, enregistrements, fenêtres de travail. Chaque écran arrive avec son contenu d'exemple et s'installe avec ses composants.",
  },
  preview: {
    size: "lg",
    interactive: true,
    categorySize: curation.categorySize,
    categoryWidth: curation.categoryWidth,
    categoryFrame: curation.categoryFrame,
  },
  categories: curation.categories,
  category: (item) => curation.include[item.name] ?? "parts",
  listed: (item) => included.has(item.name),
  rel: (file) =>
    (file.target ?? file.path)
      .replace(/^components\/ui\/wideset\//, "ui/")
      .replace(/^lib\/wideset\//, "lib/")
      .replace(/^hooks\/wideset\//, "hooks/")
      .replace(/^blocks\/wideset\//, "blocks/"),
  title: (item) => curation.fr?.[item.name]?.[0] ?? item.title ?? item.name,
  describe: (d) => d,
  exportName: () => "default",

  skip(entry) {
    if (NOT_CODE[entry.name] && !(entry.name === "styles" && entry.files?.length)) return NOT_CODE[entry.name];
    if (included.has(entry.name) || this._needed?.has(entry.name)) return null;
    if (curation.excluded?.[entry.name]) return curation.excluded[entry.name];
    if (curation.duplicates?.[entry.name]) return `duplicate: ${curation.duplicates[entry.name]}`;
    if (entry.type === "registry:block") throw new Error(`${entry.name}: a block with no decision in wideset.curation.json`);
    return "a Wideset primitive no listed block needs: Dahomey already ships it";
  },

  async loadIndex({ fetcher }) {
    const registry = await fetcher.getJson(`${SITE}/registry.json`);
    const theme = await fetcher.getJson(`${SITE}/theme.json`);
    const items = new Map();
    const get = async (name) => {
      if (!items.has(name)) items.set(name, await fetcher.getJson(`${SITE}/${name}.json`));
      return items.get(name);
    };
    // What the listed blocks need, transitively (Wideset's stylesheets are replaced by ours).
    const needed = new Set();
    const queue = [...included];
    while (queue.length) {
      const name = queue.shift();
      if (needed.has(name)) continue;
      needed.add(name);
      const item = await get(name);
      if (!item) throw new Error(`${name}: not in Wideset's registry`);
      for (const dep of item.registryDependencies ?? []) {
        const n = nameOf(dep);
        if (!NOT_CODE[n] && !needed.has(n)) queue.push(n);
      }
    }
    this._needed = needed;

    // Every icon the kept files use, for the kit.
    const icons = new Set();
    for (const name of needed) for (const f of (await get(name)).files) for (const m of f.content.matchAll(/\bRi([A-Z]\w+)/g)) if (ICONS[m[1]] && ICONS[m[1]] !== "BRAND") icons.add(ICONS[m[1]]);

    const licence = readFileSync(join(here, "wideset.LICENSE.txt"), "utf8").trim();
    this.licence.thirdParty = this.licence.thirdParty.replace("__APACHE_LICENSE__", licence);

    const css = dahomeyWidesetCss(theme.files[0].content);
    const out = [];
    for (const entry of registry.items) {
      if (entry.name === "styles") continue; // ours, below
      if (/^skills/.test(entry.name)) continue; // instructions for coding agents, not interface code
      if (!needed.has(entry.name)) {
        out.push({ name: entry.name, title: entry.title, type: entry.type, files: [] });
        continue;
      }
      const item = await get(entry.name);
      const files = item.files.map((f) => ({ path: f.path, type: f.type === "registry:file" || f.type === "registry:component" ? "registry:component" : f.type, target: f.target, content: f.content }));
      if (entry.name === "utils") {
        files.push({ path: "src/lib/icons.tsx", type: "registry:lib", target: "lib/wideset/icons.tsx", content: ICONS_KIT([...icons]) });
        files.push({ path: "src/lib/preview.tsx", type: "registry:lib", target: "lib/wideset/preview.tsx", content: PREVIEW_KIT });
      }
      const deps = (item.registryDependencies ?? []).map(nameOf).filter((n) => !NOT_CODE[n] || n === "styles" || n === "block-styles");
      const registryDependencies = [...new Set(deps.map((n) => (n === "block-styles" || n === "styles" ? "styles" : n)))].map((n) => `${SITE}/${n}.json`);
      out.push({
        name: entry.name,
        title: entry.title,
        description: curation.fr?.[entry.name]?.[1] ?? item.description,
        type: entry.type,
        dependencies: (item.dependencies ?? []).filter((d) => !d.startsWith("@remixicon/")).concat(entry.name === "utils" ? ["lucide-react"] : []),
        registryDependencies: [...registryDependencies, ...(entry.name === "utils" ? [] : [`${SITE}/utils.json`])].filter((d, i, a) => a.indexOf(d) === i && nameOf(d) !== entry.name),
        files,
      });
    }
    // Wideset's stylesheet, on Dahomey's tokens.
    out.push({
      name: "styles",
      title: "Wideset styles",
      description: "Wideset's tokens and utilities drawn with Dahomey's tokens. Every Wideset item depends on it.",
      type: "registry:item",
      docs: "Import it once in your Tailwind entry file, after `@import \"tailwindcss\";`: `@import \"../components/dahomey/wideset/styles/wideset.css\";` (adjust the path to your stylesheet).",
      files: [{ path: "src/styles/wideset.css", type: "registry:file", target: "styles/wideset.css", content: css }],
    });
    needed.add("styles");
    return { items: out };
  },

  transformSource,

  async demo(item) {
    if (!included.has(item.name)) return null;
    const spec = `@/blocks/wideset/${item.name.replace(/^block-/, "")}`;
    return `import { useState } from "react";
import { PreviewFrame, PreviewMode } from "@/lib/wideset/preview";
import Block from "${spec}";

export default function Preview() {
  const [frame, setFrame] = useState<HTMLDivElement | null>(null);
  return (
    <div ref={setFrame} className="relative isolate h-full w-full overflow-hidden text-left">
      <PreviewMode.Provider value>
        <PreviewFrame.Provider value={frame}>
          <Block />
        </PreviewFrame.Provider>
      </PreviewMode.Provider>
    </div>
  );
}
`;
  },
  demoOnly: true,

  reportNotes: [
    `Read from the registry ${SITE}/registry.json (each item's files), built from ${REPO} at commit ${SHA}. Wideset has no paid tier.`,
    "Listed: the blocks Dahomey does not already have (wideset.curation.json). The Wideset components they are built from install with them, unlisted: Dahomey already ships each of those primitives.",
    "Stylesheet: Wideset's theme.css rewritten onto Dahomey's tokens (wideset-css.mjs), imported by the site's globals.css and installed as the item `wideset-styles`.",
  ],
};
