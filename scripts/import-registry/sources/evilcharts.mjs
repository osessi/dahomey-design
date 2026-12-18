// EvilCharts: 302 registry items. 29 chart components (Recharts and ECharts builds of the same
// API, plus their tooltip, legend, brush, dot and background parts) and 273 examples and blocks
// that each render one configured chart. They join Dahomey's charts, under Données.

const KINDS = ["area", "line", "bar", "composed", "radar", "pie", "radial", "sankey", "heatmap"];
const KIND_FR = { area: "aires", line: "lignes", bar: "barres", composed: "composé", radar: "radar", pie: "secteurs", radial: "radial", sankey: "Sankey", heatmap: "carte de chaleur" };

/** A chart component or part has no demo of its own: it previews with the example that shows it best. */
const SHOWN_BY = {
  "recharts-chart": "ex-area-chart",
  "recharts-tooltip": "ex-tooltip-default-bar-chart",
  "recharts-legend": "ex-legend-circle-line-chart",
  "recharts-dot": "ex-dot-default-line-chart",
  "recharts-brush": "ex-brush-area-chart",
  "recharts-background": "ex-bg-dots-line-chart",
  "echarts-chart": "ex-echarts-area-chart",
  "echarts-tooltip": "ex-tooltip-default-echarts-bar-chart",
  "echarts-legend": "ex-legend-circle-echarts-line-chart",
  "echarts-dot": "ex-dot-default-echarts-line-chart",
  "echarts-brush": "ex-brush-echarts-area-chart",
};
const exampleOf = (name) => SHOWN_BY[name] ?? (/-chart$/.test(name) ? name.replace(/^recharts-/, "ex-").replace(/^echarts-/, "ex-echarts-") : null);

const NAMED = ["var(--primary)", "var(--brand-2)", "var(--brand-3)"];

/** The file an item shows: an example or a block, never a chart component or a part. */
const showFile = (item) => item.files.find((f) => /registry\/(examples|blocks)\//.test(f.path));
const engine = (name) => (/echarts/.test(name) ? "ECharts" : "Recharts");
const kindOf = (name) => KINDS.find((k) => new RegExp(`(^|-)${k}-chart$`).test(name));

function title(item) {
  const kind = kindOf(item.name);
  if (!showFile(item)) {
    const part = item.name.replace(/^(re|e)charts-/, "").replace(/-chart$/, "");
    return kind ? `Graphique ${KIND_FR[kind]} (${engine(item.name)})` : `${part[0].toUpperCase()}${part.slice(1)} (${engine(item.name)})`;
  }
  // ex-hover-highlight-echarts-area-chart → « Hover highlight, aires (ECharts) »
  const words = item.name
    .replace(/^ex-/, "")
    .replace(new RegExp(`-?(e?charts-)?${kind ?? "x"}-chart$`), "")
    .replace(/-/g, " ")
    .trim();
  const label = words ? `${words[0].toUpperCase()}${words.slice(1)}` : "Par défaut";
  return kind ? `${label}, ${KIND_FR[kind]} (${engine(item.name)})` : `${label} (${engine(item.name)})`;
}

export default {
  id: "evilcharts",
  prefix: "evil",
  name: "EvilCharts",
  homepage: "https://evilcharts.com",
  registryUrl: "https://evilcharts.com/r/registry.json",
  itemUrl: (name) => `https://evilcharts.com/r/${name}.json`,
  namespace: "@evilcharts",
  folder: "evilcharts",
  sourceUrls: ["https://evilcharts.com/r/"],
  licence: {
    spdx: "MIT",
    copyright: "Copyright (c) 2026 Gurbinder",
    url: "https://github.com/legions-developer/evilcharts",
    thirdParty: [
      "- Source: https://evilcharts.com (registry https://evilcharts.com/r, repository https://github.com/legions-developer/evilcharts).",
      "- Licence: MIT, LICENSE file of the repository (« MIT License  Copyright (c) 2026 Gurbinder »).",
      "- Used in: `registry/dahomey/evilcharts/`, installed into `components/dahomey/evilcharts/`; previews in `components/imported/demos/evilcharts/` (site previews only).",
      "- Peer libraries the items install: Recharts (MIT) and Apache ECharts (Apache-2.0).",
      "- Changes: Dahomey paths and colour tokens (series colours map onto --primary, --brand-2, --brand-3).",
      "",
      "MIT License. Copyright (c) 2026 Gurbinder. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the \"Software\"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED \"AS IS\", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.",
    ].join("\n"),
  },
  scheme: "light",
  page: {
    route: "evilcharts",
    title: "EvilCharts",
    section: "graphiques",
    icon: "evilcharts",
    lead: "graphiques Recharts et ECharts : aires, lignes, barres, composés, radar, secteurs, radial, Sankey et cartes de chaleur, chacun dans ses variantes (infobulles, légendes, sélection, chargement).",
  },
  preview: { size: "md", interactive: true, frame: [720, 420] },
  categories: {
    area: "Aires",
    line: "Lignes",
    bar: "Barres",
    composed: "Composés",
    radar: "Radar",
    pie: "Secteurs",
    radial: "Radial",
    sankey: "Sankey",
    heatmap: "Cartes de chaleur",
    blocs: "Blocs",
    base: "Composants de base",
  },
  category(item) {
    if (!showFile(item)) return "base";
    if (/registry\/blocks\//.test(showFile(item).path)) return "blocs";
    return kindOf(item.name) ?? "blocs";
  },
  title,
  // The repository imports its files as @/registry/…; the registry serves them at src/registry/….
  transformSource: (code) => code.replace(/(["'])@\/registry\//g, "$1@/src/registry/"),
  // Series colours, after the theme mapping: no series falls back to grey, black or red.
  // Neutral and red series take --brand-2; named CSS colours take the brand tokens in turn.
  transformFile: (code) =>
    code.replace(/\b(light|dark)(\s*:\s*)\[([^\]]*)\]/g, (m, mode, sep, list) => {
      let n = 0;
      const out = list.replace(/"([^"]+)"/g, (q, c) => {
        if (/^var\(--(destructive|muted-foreground|foreground|border|background)\)$/.test(c) || /^(gray|grey|black|white)$/i.test(c)) return '"var(--brand-2)"';
        if (/^[a-z]+$/i.test(c)) return `"${NAMED[n++ % NAMED.length]}"`;
        return q;
      });
      return `${mode}${sep}[${out}]`;
    }),
  async demo(item, { fetcher }) {
    let file = showFile(item);
    if (!file && exampleOf(item.name)) file = showFile((await fetcher.getJson(`https://evilcharts.com/r/${exampleOf(item.name)}.json`)) ?? { files: [] });
    if (!file) return null;
    const spec = `@/${file.path.replace(/\.tsx?$/, "")}`;
    const name = /export\s+default\b/.test(file.content) ? null : file.content.match(/export\s+(?:const|function)\s+([A-Z](?=\w*[a-z])\w*)/)?.[1];
    if (!name && !/export\s+default\b/.test(file.content)) return null;
    // The charts fill their parent (h-full): the preview gives them the frame's height.
    const load = name ? `import { ${name} as Shown } from "${spec}";` : `import Shown from "${spec}";`;
    return `${load}\n\nexport default function Preview() {\n  return (\n    <div className="h-[420px] w-full">\n      <Shown />\n    </div>\n  );\n}\n`;
  },
  demoOnly: true,
  reportNotes: [
    "Examples and blocks are the previews. The chart components and their parts (tooltip, legend, brush, dot, background), which have no demo of their own, preview with the example that shows them best (the default example of each chart, the tooltip example for the tooltip…).",
    "Series colours in the examples map onto the Dahomey tokens (--primary, --brand-2, --brand-3); grey, black, white and red series take --brand-2, named CSS colours take the three brand tokens in turn. The charts read them back from CSS at draw time, so they follow the theme and the mode.",
    "ECharts was added to the site's dependencies (Recharts was already there) so the previews render; the items declare both, so `shadcn add` installs them in a project.",
  ],
  // The loading-state examples show a grey skeleton and a spinner: no chart to see, and grey.
  excludePatterns: [[/^ex-loading/, "a loading state: a grey skeleton, no chart to see"]],
  exclude: {},
};
