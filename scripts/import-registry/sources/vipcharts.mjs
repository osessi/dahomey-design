// vip/ui charts (vip-ui.dev/charts): 72 chart blocks on @tanstack/charts and the shared `chart`
// frame (title, legend, tooltip, data table for screen readers). Listed under « Graphiques », next to
// Dahomey's own charts and Kind UI's.
//
// Decision: @tanstack/charts stays an npm dependency (MIT, TanStack). The charts are short
// definitions on its marks and transforms (violin, ridgeline, hexbin, contour, voronoi, force,
// sankey…): rewriting them on Recharts or @kind-ui/charts would mean writing those marks first,
// which neither library has. Charts that duplicate one Dahomey or Kind UI already lists are left
// out (sources/vipcharts.items.json says which).
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { RAW, ROSETTE_KIT, SHA, TV_KIT, licence, unmappedIcons, usesRosette, usesTv, vipTransform } from "./vipui-kit.mjs";

const here = dirname(fileURLToPath(import.meta.url));
/** keep: name → [French title, French description]; drop: name → why it is left out. */
const CURATION = JSON.parse(readFileSync(join(here, "vipcharts.items.json"), "utf8"));
const isChart = (name) => /^chart-/.test(name);

/** First match wins. */
const FAMILIES = [
  ["aires", /^chart-(area|streamgraph)/],
  ["barres", /^chart-(bar|histogram|time-bins|waterfall|funnel)/],
  ["courbes", /^chart-(line|annotations|ecdf|bollinger|candlestick)/],
  ["parts", /^chart-(pie|radar|radial|waffle|mosaic|treemap|sunburst)/],
  ["nuages", /^chart-(scatter|beeswarm|hexbin|voronoi|contour|density|heatmap|geo)/],
  ["distributions", /^chart-(box|violin|ridgeline|error)/],
  ["flux", /^chart-(sankey|tree|force|facet)/],
  ["interactifs", /^chart-(crosshair|zoom|brush|selection|tooltip|color-legend|scrubber|linked|export)/],
];

let index = null;
let needed = new Set();

export default {
  id: "vipcharts",
  prefix: "vipc",
  name: "vip/ui charts",
  homepage: "https://vip-ui.dev/charts",
  registryUrl: `${RAW}/public/r/registry.json`,
  itemUrl: (name) => `${RAW}/public/r/${name}.json`,
  sourceUrls: ["https://vip-ui.dev/r/"],
  updatedAt: "2026-12-04",
  licence: licence("`registry/dahomey/vipcharts/` (charts in `charts/`, the chart frame in `ui/`), installed into `components/dahomey/vipcharts/`. The charts depend on the npm package @tanstack/charts (MIT), installed by `shadcn add`; its source is not copied."),
  theme: false,
  scheme: "light",
  page: {
    route: "graphiques-vip",
    title: "Graphiques vip/ui",
    section: "graphiques",
    icon: "chartVip",
    lead: "graphiques sur @tanstack/charts : distributions (violon, crêtes, essaim, densité), cartes de chaleur, hexagones, contours, Voronoï, hiérarchies, réseaux, finance et graphiques interactifs (zoom, brosse, réticule, graphiques liés). Chaque graphique a sa légende, son infobulle et sa table de données pour les lecteurs d'écran.",
  },
  preview: { size: "md", interactive: true, frame: [640, 420] },
  categories: {
    aires: "Aires",
    barres: "Barres et histogrammes",
    courbes: "Courbes et finance",
    parts: "Parts et hiérarchies",
    nuages: "Nuages et cartes de chaleur",
    distributions: "Distributions",
    flux: "Flux et réseaux",
    interactifs: "Interactifs",
  },
  rel(file) {
    const t = (file.target ?? file.path).replace(/^@?components\//, "");
    if (t.startsWith("vip-ui/")) return `ui/${t.slice("vip-ui/".length)}`;
    return t;
  },
  title: (item) => CURATION.keep[item.name]?.[0] ?? item.title ?? item.name,
  category: (item) => FAMILIES.find(([, re]) => re.test(item.name))?.[0] ?? "interactifs",
  onIndex(i) {
    index = i;
    const byName = new Map(i.items.map((e) => [e.name, e]));
    const seen = new Set();
    const visit = (n) => {
      if (seen.has(n)) return;
      seen.add(n);
      for (const d of byName.get(n)?.registryDependencies ?? []) visit(d.replace("https://vip-ui.dev/r/", "").replace(/\.json$/, ""));
    };
    for (const n of Object.keys(CURATION.keep)) visit(n);
    needed = seen;
  },
  skip(entry) {
    if (CURATION.drop[entry.name]) return CURATION.drop[entry.name];
    if (isChart(entry.name) && entry.type === "registry:block") return CURATION.keep[entry.name] ? null : "not reviewed";
    if (needed.has(entry.name)) return null;
    return "not a chart: imported with vip/ui (sources/vipui.mjs), or the colour and font pages";
  },
  listed: (item) => Boolean(CURATION.keep[item.name]),
  prepare(item) {
    const curated = CURATION.keep[item.name];
    if (curated) [item.title, item.description] = curated;
    // The setup note shadcn prints: vip/ui's links and preview notes go, paths follow Dahomey's folder.
    if (item.docs)
      item.docs = item.docs
        .replace(/\s*(?:Docs|Preview): https?:\/\/vip-ui\.dev\S*/g, "")
        .replace(/\s*The preview uses .*?\.(?=\s|$)/g, "")
        .replace(/components\/blocks\//g, "components/dahomey/__F__/blocks/")
        .replace(/components\/charts\//g, "components/dahomey/__F__/charts/")
        .replace(/__F__/g, "vipcharts")
        .trim();
    const code = item.files.map((f) => f.content ?? "").join("\n");
    const missing = unmappedIcons(code);
    if (missing.length) return `icons without a lucide equivalent in the map (${missing.join(", ")})`;
    item.dependencies = (item.dependencies ?? []).map((d) => d.replace(/@\^?[\d.]+$/, "")).filter((d) => d !== "@phosphor-icons/react");
    if (/@phosphor-icons\/react/.test(code)) item.dependencies.push("lucide-react");
    item.dependencies = item.dependencies.filter((d) => d !== "tailwind-variants");
    if (usesTv(code)) item.dependencies.push("class-variance-authority", "clsx", "tailwind-merge");
    if (item.name === "utils") item.dependencies = ["clsx", "tailwind-merge"];
    item.dependencies = [...new Set(item.dependencies)];
    return null;
  },
  extraFiles: [
    { rel: "kit/tv.ts", title: "tv() and cn() (Dahomey, on class-variance-authority and tailwind-merge)", content: TV_KIT, addTo: (item) => item.files.some((f) => usesTv(f.content ?? "")) },
    { rel: "kit/rosette.tsx", title: "Rosette (Dahomey)", content: ROSETTE_KIT, addTo: (item) => item.files.some((f) => usesRosette(f.content ?? "")) },
  ],
  transformSource: (code) => vipTransform(code).code,
  transformDemo: (code) => code.replace(/@\/kit\//g, "@/registry/dahomey/vipcharts/kit/"),
  async demo(item) {
    const entry = item.meta?.entry;
    if (!entry) return null;
    return `import { ${entry.component} } from "@/components/charts/${entry.file.replace(/\.tsx$/, "")}";\n\nexport default function Demo() {\n  return (\n    <div className="w-[640px]">\n      <${entry.component} />\n    </div>\n  );\n}\n`;
  },
  demoOnly: true,
  reportNotes: [
    `Source: the registry served from the repository at commit ${SHA.slice(0, 7)} (public/r).`,
    "@tanstack/charts (MIT) stays an npm dependency: the charts are short definitions on its marks and transforms, which neither Recharts nor @kind-ui/charts has (violin, ridgeline, hexbin, contour, voronoi, force…).",
    "Series colours follow Dahomey's: primary, brand-2, brand-3, then foreground tints (as Dahomey's own charts, chart-core.ts). The chart frame's tooltip uses Dahomey's popover tokens.",
    "Charts that duplicate one Dahomey's charts or Kind UI's already list (plain area, bar, line, donut, radar, gauge, radial progress, sankey, box plot, histogram, scatter, waterfall) are left out; sources/vipcharts.items.json gives the twin of each.",
  ],
};
