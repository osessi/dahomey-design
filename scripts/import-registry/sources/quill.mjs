// Quill Design System (https://www.quilldesignsystem.com) by Craftwell: a shadcn registry
// (https://www.quilldesignsystem.com/r/registry.json, 79 items) with no public repository. Every JSON read
// was fetched on 2026-12-08 and its SHA-256 is recorded in quill.provenance.json.
//
// Licence: none is published (no repository, no licence page, no licence field). The owner of Dahomey Design
// decided on 7 Dec 2026 to import it anyway and credit Craftwell; the notice says so plainly, with no licence
// of our own invented for it.
//
// - Quill's theme (its warm palette, the Fraunces display font and the AI gradient) is not imported: Dahomey's
//   tokens rule. The AI gradient (ai-mark, ai-wash, ai-shimmer, ai-line) is flattened to the theme's primary.
// - Only what Dahomey does not already list is taken (quill.curation.json: `include`); every other item has a
//   reason (`duplicates`, `excluded`).
// - The popover the suggestion opens in is shadcn/ui's (MIT, base-nova style, Base UI), shipped with it.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const SITE = "https://www.quilldesignsystem.com";
const AUTHOR = "Craftwell, https://www.quilldesignsystem.com";
const NOTICE = `No licence published by the author; imported with the owner's decision of 7 Dec 2026, author credited: ${AUTHOR}`;
const SHADCN = "https://ui.shadcn.com/r/styles/base-nova";
const here = dirname(fileURLToPath(import.meta.url));
const curation = JSON.parse(readFileSync(join(here, "quill.curation.json"), "utf8"));

/** Quill's own utilities and theme tokens → Dahomey's (the theme itself is not imported). */
const TOKENS = [
  // The AI gradient, flattened: a light primary wash, a quiet pulsing label and line.
  [/\bai-wash\b/g, "bg-[color-mix(in_oklab,var(--primary)_7%,var(--surface-2))]"],
  [/\bai-shimmer\b/g, "text-muted-foreground animate-pulse motion-reduce:animate-none"],
  [/\bai-line\b/g, "block h-0.5 rounded-full bg-primary/60 animate-pulse motion-reduce:animate-none"],
  [/\bw-card\b/g, "w-[24rem]"],
  [/\bleading-reading\b/g, "leading-[1.7]"],
  [/\bw-icon-3xs h-icon-3xs\b/g, "size-2"],
  [/\bw-icon-2xs h-icon-2xs\b/g, "size-2.5"],
  [/\bw-icon-xs h-icon-xs\b/g, "size-3"],
  [/\bw-icon-sm h-icon-sm\b/g, "size-3.5"],
  [/\bw-icon-md h-icon-md\b/g, "size-4"],
  [/\bw-icon-lg h-icon-lg\b/g, "size-4.5"],
  [/\bw-icon-xl h-icon-xl\b/g, "size-5"],
  [/\bw-icon-2xl h-icon-2xl\b/g, "size-6"],
  [/\bw-icon-3xl h-icon-3xl\b/g, "size-7"],
];

/** The suggestion's words, in French like the rest of the site. */
const FRENCH = [
  [">Discard</Button>", ">Ignorer</Button>"],
  [">Try again</Button>", ">Réessayer</Button>"],
  [">Insert below</Button>", ">Insérer en dessous</Button>"],
  ["replaceLabel = 'Replace'", "replaceLabel = 'Remplacer'"],
  ["workingLabel = 'Writing'", "workingLabel = 'Rédaction'"],
  ["'Suggestion ready'", "'Suggestion prête'"],
  ["'aria-label': 'Suggested text'", "'aria-label': 'Texte suggéré'"],
];

/** Per item: [search, replace] after the token mapping (a stale one stops the import). */
const PATCHES = {
  "ai-popover": FRENCH,
  // One colour instead of the AI gradient: the stars take the current text colour, primary by default.
  "ai-mark": [
    [/\s*<defs>[\s\S]*?<\/defs>/, ""],
    ["fill={`url(#${id}-${i})`}", 'fill="currentColor"'],
    ["cn('inline-block shrink-0', stepClass, className)", "cn('inline-block shrink-0 text-primary', stepClass, className)"],
    ["drawn in the AI gradient with a one-star cut", "drawn in one colour (the theme's primary) with a one-star cut"],
    [/\n\s*\/\/ useId keeps gradient ids unique per instance; a shared id renders every\n\s*\/\/ later mark black once the first leaves the page\.\n\s*const id = React\.useId\(\)\.replace\(\/:\/g, ''\)/, ""],
  ],
};

function apply(code, list, name) {
  let out = code;
  for (const [from, to] of list) {
    const hit = typeof from === "string" ? out.includes(from) : from.test(out);
    if (!hit) throw new Error(`quill: patch for ${name} no longer applies: ${String(from).slice(0, 80)}`);
    out = typeof from === "string" ? out.split(from).join(to) : out.replace(from, to);
  }
  return out;
}

/** shadcn/ui's popover (base-nova style), as the CLI would write it: our cn, no drop shadow, and a portal that
 *  can be told where to render (a preview keeps the open popover inside its own frame). */
function shadcnPopover(code) {
  let out = code.replace('import { cn } from "cn"', 'import { cn } from "@/lib/utils"');
  out = apply(
    out,
    [
      [" shadow-md ring-1 ring-foreground/10", " ring-1 ring-foreground/10"],
      [
        'function Popover({ ...props }: PopoverPrimitive.Root.Props) {',
        '/** Where open popovers render: the document body unless a parent says otherwise. */\nconst PopoverPortalContainer = React.createContext<HTMLElement | null>(null)\n\nfunction Popover({ ...props }: PopoverPrimitive.Root.Props) {',
      ],
      ["    <PopoverPrimitive.Portal>", "    <PopoverPrimitive.Portal container={React.useContext(PopoverPortalContainer) ?? undefined}>"],
      ["  PopoverHeader,\n", "  PopoverHeader,\n  PopoverPortalContainer,\n"],
    ],
    "popover",
  );
  const header = ["/**", " * Popover, from shadcn/ui (https://ui.shadcn.com), base-nova style.", " * Copyright (c) 2023 shadcn. MIT licence.", " * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.", " */", ""].join("\n");
  return out.replace(/^"use client"\n\n/, `"use client"\n\n${header}\n`);
}

export default {
  id: "quill",
  prefix: "quill",
  name: "Quill",
  homepage: SITE,
  registryUrl: `${SITE}/r/registry.json`,
  updatedAt: "2026-12-08",
  licence: {
    spdx: "none",
    copyright: "Craftwell",
    url: SITE,
    notice: NOTICE,
    thirdParty: [
      `- Source: ${SITE}, the Quill Design System shadcn registry (${SITE}/r/registry.json), read on 2026-12-08. No public repository: the SHA-256 of the index and of every item JSON is in scripts/import-registry/sources/quill.provenance.json.`,
      `- Author: ${AUTHOR}.`,
      "- Licence: none. No licence is published (no repository, no licence page, no licence field in the registry). No licence published by the author; imported with the owner's decision of 7 Dec 2026, who takes charge of contacting the author. The author is credited here, on the collection page and in every file.",
      "- Used in: `registry/dahomey/quill/`, installed into `components/dahomey/quill/`; previews in `components/imported/demos/quill/` (site previews only), from Quill's own stories.",
      "- Changes: Quill's theme (palette, Fraunces, AI gradient) not imported; the AI gradient flattened to Dahomey's primary; Quill's size tokens written as values; French labels.",
      "- The popover the suggestion opens in is shadcn/ui's (https://ui.shadcn.com/r/styles/base-nova/popover.json, MIT, « Copyright (c) 2023 shadcn »), shipped as `quill/ui/popover.tsx` without its drop shadow and with a portal container that can be set.",
    ].join("\n"),
  },
  scheme: "light",
  equivalents: { button: "button" },
  page: {
    route: "quill",
    title: "Quill",
    section: "composants",
    icon: "quill",
    lead: "suggestion d'IA posée à côté du passage qu'elle réécrit. Le reste de Quill (thème, éléments d'IA et blocs) existe déjà dans Dahomey ou tient à son thème, qui n'est pas repris.",
  },
  preview: {
    size: "lg",
    interactive: true,
  },
  categories: curation.categories,
  category: (item) => curation.include[item.name]?.category ?? "ia",
  rel: (file) => file.path.replace(/^registry\/lib\//, "").replace(/^registry\/base-nova\/ui\//, "ui/"),
  title: (item) => curation.include[item.name]?.fr[0] ?? item.title ?? item.name,
  describe: (d) => d,
  listed: (item) => Boolean(curation.include[item.name]),

  skip(entry) {
    if (curation.include[entry.name] || curation.helpers[entry.name] || entry.name === "popover") return null;
    if (curation.duplicates[entry.name]) return curation.duplicates[entry.name];
    if (curation.excluded[entry.name]) return curation.excluded[entry.name];
    return "not curated";
  },

  async loadIndex({ fetcher }) {
    const registry = await fetcher.getJson(`${SITE}/r/registry.json`);
    const items = [];
    for (const entry of registry.items) {
      const spec = curation.include[entry.name];
      if (!spec && !curation.helpers[entry.name]) {
        items.push({ name: entry.name, type: entry.type, files: [] });
        continue;
      }
      const item = await fetcher.getJson(`${SITE}/r/${entry.name}.json`);
      const files = item.files.map((f) => {
        let content = f.content;
        for (const [from, to] of TOKENS) content = content.replace(from, to);
        content = apply(content, PATCHES[entry.name] ?? [], entry.name);
        return { path: f.path, type: "registry:ui", content };
      });
      // Quill's own items are named by URL; shadcn's popover travels with the suggestion as our item.
      const registryDependencies = (item.registryDependencies ?? []).map((d) => (d === "popover" ? "https://www.quilldesignsystem.com/r/popover.json" : d));
      items.push({
        name: entry.name,
        title: spec?.fr[0] ?? item.title ?? entry.name,
        description: spec?.fr[1] ?? item.description ?? "",
        type: "registry:ui",
        dependencies: item.dependencies ?? [],
        registryDependencies,
        files,
        itemLicence: NOTICE,
      });
    }
    // shadcn/ui's popover, read from shadcn's own registry.
    const popover = await fetcher.getJson(`${SHADCN}/popover.json`);
    items.push({
      name: "popover",
      title: "Popover (shadcn/ui)",
      description: "shadcn/ui's popover on Base UI, installed with the AI suggestion.",
      type: "registry:ui",
      dependencies: ["@base-ui/react"],
      registryDependencies: [],
      files: [{ path: popover.files[0].path, type: "registry:ui", content: shadcnPopover(popover.files[0].content) }],
      itemLicence: "MIT, Copyright (c) 2023 shadcn",
    });
    return { items };
  },

  sourceUrls: [`${SITE}/r/`],

  // The demos are Quill's own stories, written once in demos/quill/<slug>.tsx (French copy).
  demo: async () => null,

  reportNotes: [
    `Read from the public registry ${SITE}/r/registry.json and its item JSONs on 2026-12-08 (SHA-256 in sources/quill.provenance.json); the popover from shadcn's registry ${SHADCN}/popover.json (MIT).`,
    "No licence is published: imported on the owner's decision of 7 Dec 2026, Craftwell credited (THIRD_PARTY.md, page credit, file headers).",
  ],
};
