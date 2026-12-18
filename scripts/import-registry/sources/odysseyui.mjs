// Odyssey UI (https://odysseyui.com/docs/components): animated React components by Shr3kx, from the
// repository github.com/shr3kx/odysseyUI (the shadcn registry it builds, apps/www/public/r, namespace
// @odysseyui), pinned below.
//
// Licence: the repository publishes no licence. The owner of Dahomey Design decided on 7 Dec 2026 to import
// it anyway and credit the author; the notice says so plainly, with no licence of our own invented for it.
//
// - Only the components the site lists (content/docs/components/meta.json) are considered, and of those only
//   the ones Dahomey does not already list (odysseyui.curation.json: `include`). The rest of the registry is
//   the primitives, effects, texts and icons of Animate UI that Odyssey UI is built on (« Built on the
//   foundation of Animate UI »), plus demos and hooks: not Odyssey's own work, never read.
// - Hugeicons become their lucide-react equivalents; the shadcn collapsible is Radix's own primitive; the
//   tooltip, button and card are Dahomey's.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { fetchText } from "../lib/fetch.mjs";

const SHA = "b83eb73b43a446be293cac9ae5af313aa45201e6";
const REPO = "https://github.com/shr3kx/odysseyUI";
const RAW = `https://raw.githubusercontent.com/shr3kx/odysseyUI/${SHA}/apps/www`;
const HOME = "https://odysseyui.com";
const AUTHOR = "Shr3kx (Odyssey UI), https://github.com/shr3kx/odysseyUI";
const NOTICE = `No licence published by the author; imported with the owner's decision of 7 Dec 2026, author credited: ${AUTHOR}`;
const here = dirname(fileURLToPath(import.meta.url));
const cache = join(here, "../.cache/odysseyui/text");
const curation = JSON.parse(readFileSync(join(here, "odysseyui.curation.json"), "utf8"));

/** Hugeicons (not in Dahomey) → their lucide-react equivalents; checks become the rosette-like badge-check. */
const HUGEICONS = {
  ArrowUpRight01Icon: "ArrowUpRight",
  CheckmarkBadge01Icon: "BadgeCheck",
  CustomerService01Icon: "Headset",
  Tick02Icon: "BadgeCheck",
  SecurityCheckIcon: "ShieldCheck",
  MoneyBag01Icon: "HandCoins",
  Coins01Icon: "Coins",
  ArrowRight01Icon: "ChevronRight",
  Cancel01Icon: "X",
  Search01Icon: "Search",
};

/** Hugeicons imports and `<HugeiconsIcon icon={X} …/>` → lucide components. */
function toLucide(code, name) {
  const used = new Set();
  let out = code.replace(/import\s*\{\s*HugeiconsIcon\s*\}\s*from\s*['"]@hugeicons\/react['"];?\n/, "");
  out = out.replace(/import\s*\{([^}]*)\}\s*from\s*['"]@hugeicons\/core-free-icons['"];?\n/, (m, names) => {
    for (const n of names.split(",").map((s) => s.trim()).filter(Boolean)) {
      if (!HUGEICONS[n]) throw new Error(`odysseyui: no lucide equivalent for ${n} (${name})`);
      used.add(HUGEICONS[n]);
    }
    return `import { ${[...used].sort().join(", ")} } from "lucide-react";\n`;
  });
  out = out.replace(/<HugeiconsIcon\s+icon=\{(\w+)\}/g, (m, n) => `<${HUGEICONS[n]}`);
  if (/HugeiconsIcon|@hugeicons/.test(out)) throw new Error(`odysseyui: hugeicons left in ${name}`);
  return out;
}

/** The shadcn collapsible is a re-export of Radix's: import Radix directly (the site has it). */
function radixCollapsible(code) {
  return code.replace(/import\s*\{([^}]*)\}\s*from\s*['"]@\/components\/ui\/collapsible['"];?\n/, (m, names) => {
    const list = names.split(",").map((s) => s.trim()).filter(Boolean);
    const map = { Collapsible: "Root", CollapsibleTrigger: "Trigger", CollapsibleContent: "CollapsibleContent" };
    return `import { ${list.map((n) => (map[n] === n ? n : `${map[n]} as ${n}`)).join(", ")} } from "@radix-ui/react-collapsible";\n`;
  });
}

/** `<Button asChild …><Link href={x}>label</Link></Button>` → Base UI's `render` on Dahomey's Button. */
function buttonLinks(code) {
  return code.replace(/<Button\s+asChild([^>]*)>\s*<Link href=\{([^}]+)\}>\s*([\s\S]*?)\s*<\/Link>\s*<\/Button>/g, (m, props, href, label) => `<Button${props} nativeButton={false} render={<Link href={${href}} />}>\n${label}\n</Button>`);
}

/** The rolling digit, measured by its own height (a percentage) instead of react-use-measure: no extra package, and
 *  a scaled parent (a preview, a zoomed card) cannot throw the digits off. No layoutId either: layout projection
 *  inside a scaled parent fought the digit's own offset. */
const SLOT = `function Slot({ mv, number }: { mv: MotionValue<number>; number: number }) {

  const y = useTransform(mv, (latest) => {
    const offset = (10 + number - (latest % 10)) % 10;
    return \`\${(offset > 5 ? offset - 10 : offset) * 100}%\`;
  });

  return (
    <motion.span
      style={{ y }}
      className="absolute inset-0 flex items-center justify-center"
      transition={SPRING}
    >
      {number}
    </motion.span>
  );
}
`;
const ROLLING = [
  [/function Slot\(\{ mv, number \}[\s\S]*?\n\}\n/, SLOT],
  [/import useMeasure from 'react-use-measure';\n/, ""],
  ["import { useEffect, useId, useState } from 'react';", "import { useEffect, useState } from 'react';"],
];

/** House style and neutral copy, per component: [search, replace] after the conversions above. */
const PATCHES = {
  "components-pricings-pricing-1": [
    ...ROLLING,
    // The toggle knob without its shadow.
    ["block size-3.5 rounded-full bg-background shadow-sm", "block size-3.5 rounded-full bg-background"],
    ["rounded-2xl border border-border lg:grid-cols-3", "rounded-[12px] border border-border lg:grid-cols-3"],
    ["'overflow-hidden rounded-t-2xl lg:rounded-t-none lg:rounded-l-2xl'", "'overflow-hidden rounded-t-[12px] lg:rounded-t-none lg:rounded-l-[12px]'"],
    ["'overflow-hidden rounded-b-2xl lg:rounded-r-2xl lg:rounded-b-none'", "'overflow-hidden rounded-b-[12px] lg:rounded-r-[12px] lg:rounded-b-none'"],
    ["flex flex-col gap-4 rounded-2xl border border-border p-4", "flex flex-col gap-4 rounded-[12px] border border-border p-4"],
  ],
  "components-pricings-pricing-3": [
    ["rounded-xl border border-border bg-card p-6 dark:shadow-sm", "rounded-[8px] border border-border bg-card p-6"],
    ["overflow-hidden rounded-2xl border border-border md:grid", "overflow-hidden rounded-[12px] border border-border md:grid"],
    ['<Badge variant="amber">', '<Badge variant="default">'],
  ],
  "components-pricings-pricing-4": [
    ...ROLLING,
    // The pastel cards take the theme's three colours, lightly tinted on its surface.
    ["rose: 'bg-rose-200/80 dark:bg-rose-400/[0.22]'", "rose: 'bg-[color-mix(in_oklab,var(--primary)_16%,var(--surface-1))]'"],
    ["amber: 'bg-amber-200/80 dark:bg-amber-400/[0.22]'", "amber: 'bg-[color-mix(in_oklab,var(--brand-2)_16%,var(--surface-1))]'"],
    ["sky: 'bg-sky-200/80 dark:bg-sky-400/[0.22]'", "sky: 'bg-[color-mix(in_oklab,var(--brand-3)_16%,var(--surface-1))]'"],
    ["rose: 'rose',\n  amber: 'amber',\n  sky: 'sky',", "rose: 'secondary',\n  amber: 'secondary',\n  sky: 'secondary',"],
    ["block size-3.5 rounded-full bg-background shadow-sm", "block size-3.5 rounded-full bg-background"],
    ["'flex flex-col rounded-3xl p-6'", "'flex flex-col rounded-[12px] p-6'"],
    ["w-full rounded-xl bg-foreground text-background hover:bg-foreground/85", "w-full rounded-[8px] bg-foreground text-background hover:bg-foreground/85"],
  ],
  "components-ai-thought-chain": [
    [">\n          In progress\n", ">\n          En cours\n"],
  ],
  "components-ai-token-usage": [
    ["const model = 'claude-sonnet-4.6';", "const model = 'modele-standard';"],
    [
      /<TooltipTrigger asChild>\s*<Badge\s*variant=\{tokenVariants\[token\.type\]\}\s*className="cursor-pointer"\s*>\s*\{token\.text\}\s*<\/Badge>\s*<\/TooltipTrigger>/,
      '<TooltipTrigger render={<Badge variant={tokenVariants[token.type]} className="cursor-pointer" />}>{token.text}</TooltipTrigger>',
    ],
    ["w-full max-w-lg overflow-hidden rounded-xl border border-border bg-card", "w-full max-w-lg overflow-hidden rounded-[12px] border border-border bg-card"],
  ],
  "components-primitives-tree-filter": [
    ["w-72 h-[420px] bg-card border border-border rounded-xl shadow-lg", "w-72 h-[420px] bg-card border border-border rounded-[12px]"],
    ["placeholder = 'Search...',", "placeholder = 'Rechercher…',"],
    // The trigger is the button itself (Radix renders one): no asChild, which the shadcn CLI rewrites for Base UI.
    [
      "<CollapsibleTrigger asChild>\n            <button className=\"bg-transparent border-none p-0 cursor-pointer flex items-center w-4 shrink-0 text-muted-foreground\">",
      "<CollapsibleTrigger className=\"bg-transparent border-none p-0 cursor-pointer flex items-center w-4 shrink-0 text-muted-foreground\">",
    ],
    ["            </button>\n          </CollapsibleTrigger>", "          </CollapsibleTrigger>"],
    [">\n        No results\n", ">\n        Aucun résultat\n"],
  ],
};

/** Imports between Odyssey files, written for its own site, point at the registry paths. */
function localPaths(code) {
  return code
    .replace(/(['"])@\/components\/odyssey\/components\/ui\/badge\1/g, '"@/registry/components/ui/badge"')
    .replace(/(['"])@\/components\/ui\/badge\1/g, '"@/registry/components/ui/badge"')
    .replace(/(['"])@\/components\/odyssey\/components\/texts\/text-shimmer\1/g, '"@/registry/components/texts/text-shimmer"');
}

export default {
  id: "odysseyui",
  prefix: "odyssey",
  name: "Odyssey UI",
  homepage: HOME,
  registryUrl: `${RAW}/public/r/registry.json`,
  namespace: "@odysseyui",
  updatedAt: "2026-12-08",
  licence: {
    spdx: "none",
    copyright: "Shr3kx (Odyssey UI)",
    url: REPO,
    notice: NOTICE,
    thirdParty: [
      `- Source: ${HOME}, the Odyssey UI components (namespace @odysseyui; repository ${REPO}, commit ${SHA}: the shadcn registry in apps/www/public/r).`,
      `- Author: ${AUTHOR}.`,
      "- Licence: none. The repository publishes no licence file. No licence published by the author; imported with the owner's decision of 7 Dec 2026, who takes charge of contacting the author. The author is credited here, on the collection page and in every file.",
      "- Only Odyssey UI's own components are taken; the Animate UI primitives the repository also ships (« Built on the foundation of Animate UI ») are not.",
      "- Used in: `registry/dahomey/odysseyui/`, installed into `components/dahomey/odysseyui/`; previews in `components/imported/demos/odysseyui/` (site previews only), from the Odyssey UI docs demos.",
      "- Changes: Dahomey paths and colour tokens, lucide-react icons instead of Hugeicons, Radix's collapsible and Dahomey's button, card and tooltip; no drop shadows; radii 8/12; neutral sample content (no brands, games or model names).",
    ].join("\n"),
  },
  scheme: "light",
  equivalents: { button: "button", card: "card", tooltip: "tooltip" },
  page: {
    route: "odysseyui",
    title: "Odyssey UI",
    section: "composants",
    icon: "odysseyui",
    lead: "des blocs de tarifs animés, une chaîne de réflexion d'agent, une carte de consommation de jetons et un filtre arborescent. Les primitives d'Animate UI que la bibliothèque reprend ne sont pas importées.",
  },
  preview: {
    size: "lg",
    interactive: true,
  },
  categories: curation.categories,
  // Helpers (installed with listed items, not listed) take the category of the item that needs them.
  category: (item) => curation.include[item.name]?.category ?? (item.name.includes("shimmer") ? "ia" : "tarifs"),
  rel: (file) => file.path.replace(/^registry\/components\//, "").replace(/\/index\.tsx$/, ".tsx"),
  slug: (name) => name.replace(/^components-(pricings|ai|primitives|texts|ui)-/, ""),
  title: (item) => curation.include[item.name]?.fr[0] ?? item.name,
  describe: (d) => d,
  listed: (item) => Boolean(curation.include[item.name]),

  skip(entry) {
    if (curation.include[entry.name] || curation.helpers[entry.name]) return null;
    if (curation.duplicates[entry.name]) return curation.duplicates[entry.name];
    if (curation.excluded[entry.name]) return curation.excluded[entry.name];
    if (entry.name.startsWith("demo-")) return "démo du site (son contenu sert d'aperçu aux éléments retenus)";
    if (/^(primitives|icons|hooks|lib)-/.test(entry.name)) return "primitive, effet, icône ou crochet d'Animate UI que le site d'Odyssey UI ne liste pas : pas le travail propre d'Odyssey UI, non lu";
    if (entry.name === "index") return "style de base du registre (thème d'Odyssey UI), remplacé par les jetons Dahomey";
    return "not curated";
  },

  async loadIndex() {
    const registry = JSON.parse(await fetchText(`${RAW}/public/r/registry.json`, cache));
    const items = [];
    for (const entry of registry.items) {
      const spec = curation.include[entry.name];
      if (!spec && !curation.helpers[entry.name]) {
        items.push({ name: entry.name, type: entry.type, files: [] });
        continue;
      }
      const item = JSON.parse(await fetchText(`${RAW}/public/r/${entry.name}.json`, cache));
      const files = item.files.map((f) => {
        let content = localPaths(buttonLinks(radixCollapsible(toLucide(f.content, entry.name))));
        for (const [from, to] of PATCHES[entry.name] ?? []) {
          const hit = typeof from === "string" ? content.includes(from) : from.test(content);
          if (!hit) throw new Error(`odysseyui: patch for ${entry.name} no longer applies: ${String(from).slice(0, 80)}`);
          content = typeof from === "string" ? content.split(from).join(to) : content.replace(from, to);
        }
        return { path: f.path, type: "registry:ui", content };
      });
      const code = files.map((f) => f.content).join("\n");
      // The badge imports @base-ui/react (its registry entry still names the package's old name).
      const dependencies = (item.dependencies ?? []).filter((d) => !d.startsWith("@hugeicons/") && d !== "react-use-measure").map((d) => (d === "@base-ui-components/react" ? "@base-ui/react" : d));
      if (/from "lucide-react"/.test(code) && !dependencies.includes("lucide-react")) dependencies.push("lucide-react");
      if (/@radix-ui\/react-collapsible/.test(code)) dependencies.push("@radix-ui/react-collapsible");
      const registryDependencies = (item.registryDependencies ?? [])
        .filter((d) => d !== "collapsible" && d !== "utils")
        .map((d) => (d === "badge" || d === "https://odysseyui.com/r/components-ui-badge.json" ? "@odysseyui/components-ui-badge" : d));
      items.push({
        name: entry.name,
        title: spec?.fr[0] ?? entry.name,
        description: spec?.fr[1] ?? entry.description ?? "",
        type: "registry:ui",
        dependencies,
        registryDependencies: [...new Set(registryDependencies)],
        files,
        itemLicence: NOTICE,
      });
    }
    return { items };
  },

  // The demos are the docs' own, written once in demos/odysseyui/<slug>.tsx (neutral sample content).
  demo: async () => null,

  reportNotes: [
    `Read from the repository ${REPO} at commit ${SHA}: the registry index (apps/www/public/r/registry.json), the components the site lists (content/docs/components/meta.json), the files of the curated items and their demos.`,
    "No licence is published: imported on the owner's decision of 7 Dec 2026, author credited (THIRD_PARTY.md, page credit, file headers).",
  ],
};
