// PersianLabs/ui (https://ui.persian-labs.ir/docs/components): RTL-first React components by PersianLabs
// (Taymaz Akbari), from the repository github.com/persianlabs/ui (the shadcn registry it builds,
// apps/web/public/r, namespace @persianlabsui), pinned below.
//
// Licence: the repository publishes no licence for its components (only its CLI package is MIT). The
// owner of Dahomey Design decided on 7 Dec 2026 to import them anyway and credit the author; the notice
// says so plainly, with no licence of our own invented for it.
//
// - Only the components Dahomey does not already list are taken (persianlabs.curation.json: `include`);
//   every other one has a reason (`duplicates`, `excluded`). Iran-only pieces (national ID, plates, banks,
//   provinces, toman) and the Persian text utilities have no use here.
// - The components keep their logical properties (start/end) and `dir` handling: they still mirror in RTL.
// - The previews are the components' own docs demos (demos/persianlabs/<slug>.tsx), with French copy.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { fetchText } from "../lib/fetch.mjs";

const SHA = "91b3f70d1baf90bb26e9e86f47525820d45ec2ff";
const REPO = "https://github.com/persianlabs/ui";
const RAW = `https://raw.githubusercontent.com/persianlabs/ui/${SHA}/apps/web`;
const HOME = "https://ui.persian-labs.ir";
const AUTHOR = "PersianLabs (Taymaz Akbari), https://github.com/persianlabs/ui";
const NOTICE = `No licence published by the author; imported with the owner's decision of 7 Dec 2026, author credited: ${AUTHOR}`;
const here = dirname(fileURLToPath(import.meta.url));
const cache = join(here, "../.cache/persianlabs/text");
const curation = JSON.parse(readFileSync(join(here, "persianlabs.curation.json"), "utf8"));

/** House style, per component: [search, replace] on the source file (a stale one stops the import). */
const PATCHES = {
  // The track sits on a surface-2 card: one step up so it shows.
  "elastic-range-slider": [["[--elastic-slider-bg:var(--muted)]", "[--elastic-slider-bg:var(--surface-3)]"]],
  "receipt-printer": [
    // The machine: a flat dark body, no drop or inset shadows, no dotted sheen.
    [
      "rounded-[1.6rem] border border-white/15 bg-[#292825] p-3 pb-8 shadow-[0_22px_38px_-24px_rgba(0,0,0,.8),inset_0_1px_0_rgba(255,255,255,.14),inset_0_-3px_0_rgba(0,0,0,.3)] before:absolute before:inset-0 before:z-0 before:rounded-[inherit] before:bg-[radial-gradient(rgba(255,255,255,.09)_1px,transparent_1px)] before:bg-[size:4px_4px] before:opacity-35 before:content-['']",
      "rounded-[12px] bg-surface-3 p-3 pb-8",
    ],
    ["border border-black/80 bg-[#11110f] shadow-[inset_0_1px_2px_rgba(0,0,0,.95),0_1px_0_rgba(255,255,255,.12)]", "bg-background"],
    ['<div className="mx-1 h-px bg-white/10" />', '<div className="mx-1 h-px bg-foreground/10" />'],
    ["text-[11px] font-medium text-stone-300", "text-[11px] font-medium text-foreground"],
    // Status dot: brand-3 when done, primary while working (no traffic-light palette).
    [
      "bg-emerald-400 text-emerald-950 group-data-[stage=printing]/receipt-printer:bg-sky-300 group-data-[stage=processing]/receipt-printer:bg-amber-300",
      "bg-brand-3 text-background group-data-[stage=printing]/receipt-printer:bg-primary group-data-[stage=processing]/receipt-printer:bg-primary",
    ],
    // The display: a background-coloured window, its text in the primary colour.
    ["rounded-xl border border-black/60 bg-[#151514] px-4 py-3 font-mono text-[10px] tracking-[.12em] text-[#c7e6ad] shadow-inner", "rounded-[8px] bg-background px-4 py-3 font-mono text-[10px] tracking-[.12em] text-primary"],
    // The paper stays paper (cream, dark ink), without its drop shadow or the shaded slot gradient.
    [
      "relative bg-[#fffdf7] px-5 pt-6 pb-10 font-mono text-[#282722] shadow-[0_14px_20px_-12px_rgba(0,0,0,.5)] before:pointer-events-none before:absolute before:inset-x-0 before:top-0 before:z-10 before:h-8 before:bg-gradient-to-b before:from-black/20 before:to-transparent before:content-[''] dark:bg-[#f4f0e7]",
      "relative bg-[#fffdf7] px-5 pt-6 pb-10 font-mono text-[#282722] dark:bg-[#f4f0e7]",
    ],
  ],
};

export default {
  id: "persianlabs",
  prefix: "persianlabs",
  name: "PersianLabs/ui",
  homepage: HOME,
  registryUrl: `${RAW}/public/r/registry.json`,
  namespace: "@persianlabsui",
  updatedAt: "2026-12-08",
  licence: {
    spdx: "none",
    copyright: "PersianLabs (Taymaz Akbari)",
    url: REPO,
    notice: NOTICE,
    thirdParty: [
      `- Source: ${HOME}, the PersianLabs/ui component registry (namespace @persianlabsui; repository ${REPO}, commit ${SHA}: the shadcn registry in apps/web/public/r).`,
      `- Author: ${AUTHOR}.`,
      "- Licence: none. The repository publishes no licence for its components (only its CLI package, packages/cli, declares MIT). No licence published by the author; imported with the owner's decision of 7 Dec 2026, who takes charge of contacting the author. The author is credited here, on the collection page and in every file.",
      "- Upstream credits given by PersianLabs on its docs pages: the receipt printer is « rebuilt as an original compound component » after the Dqnamo receipt printer experiment (https://www.dqnamo.com/experiments/receipt-printer).",
      "- Used in: `registry/dahomey/persianlabs/`, installed into `components/dahomey/persianlabs/`; previews in `components/imported/demos/persianlabs/` (site previews only), from the PersianLabs docs demos.",
      "- Changes: Dahomey paths and colour tokens, no drop or inset shadows, no decorative gradient; French sample copy and Dahomey media in the previews. Logical properties and RTL handling kept.",
    ].join("\n"),
  },
  scheme: "light",
  page: {
    route: "persianlabs",
    title: "PersianLabs/ui",
    section: "composants",
    icon: "persianlabs",
    lead: "des composants pensés d'abord pour la lecture de droite à gauche : une imprimante de ticket de caisse animée et un curseur de fourchette élastique. Les primitives déjà présentes et les pièces propres à l'Iran ne sont pas reprises.",
  },
  preview: {
    size: "md",
    // The printer and its ticket stand tall: a block-sized card, laid out at the ticket's own width.
    categorySize: { commerce: "lg" },
    categoryWidth: { commerce: 380 },
    interactive: true,
  },
  categories: curation.categories,
  category: (item) => curation.include[item.name].category,
  rel: (file) => file.path.replace(/^registry\/base\//, ""),
  title: (item) => curation.include[item.name]?.fr[0] ?? item.name,
  describe: (d) => d,

  // The receipt stays paper in both modes: cream with dark ink (the theme mapping would turn it into the page).
  transformFile(code, { item }) {
    if (item?.name !== "receipt-printer") return code;
    const from = "relative bg-background px-5 pt-6 pb-10 font-mono text-foreground";
    if (!code.includes(from)) throw new Error("persianlabs: receipt paper classes changed");
    return code.replace(from, "relative bg-[#fffdf7] px-5 pt-6 pb-10 font-mono text-[#282722] dark:bg-[#f4f0e7]");
  },

  skip(entry) {
    if (curation.include[entry.name]) return null;
    if (curation.duplicates[entry.name]) return curation.duplicates[entry.name];
    if (curation.excluded[entry.name]) return curation.excluded[entry.name];
    return "not curated";
  },

  async loadIndex() {
    const registry = JSON.parse(await fetchText(`${RAW}/public/r/registry.json`, cache));
    const items = [];
    for (const entry of registry.items) {
      if (!curation.include[entry.name]) {
        items.push({ name: entry.name, type: entry.type, files: [] });
        continue;
      }
      const item = JSON.parse(await fetchText(`${RAW}/public/r/${entry.name}.json`, cache));
      const spec = curation.include[entry.name];
      let list = PATCHES[entry.name] ?? [];
      const files = item.files.map((f) => {
        let content = f.content;
        for (const [from, to] of list) {
          const hit = typeof from === "string" ? content.includes(from) : from.test(content);
          if (!hit) throw new Error(`persianlabs: patch for ${entry.name} no longer applies: ${String(from).slice(0, 80)}`);
          content = typeof from === "string" ? content.split(from).join(to) : content.replace(from, to);
        }
        list = [];
        return { path: f.path, type: f.type ?? "registry:ui", content };
      });
      items.push({
        name: entry.name,
        title: spec.fr[0],
        description: spec.fr[1],
        type: "registry:ui",
        dependencies: item.dependencies ?? [],
        // `utils` is Dahomey's own @/lib/utils.
        registryDependencies: (item.registryDependencies ?? []).filter((d) => d !== "utils"),
        files,
        itemLicence: NOTICE,
      });
    }
    return { items };
  },

  // The demos are the docs' own, written once in demos/persianlabs/<slug>.tsx (French copy, Dahomey media).
  demo: async () => null,

  reportNotes: [
    `Read from the repository ${REPO} at commit ${SHA}: the registry index (apps/web/public/r/registry.json), the files of the curated items and their docs demos (apps/web/components/examples).`,
    "No licence is published for the components: imported on the owner's decision of 7 Dec 2026, author credited (THIRD_PARTY.md, page credit, file headers).",
  ],
};
