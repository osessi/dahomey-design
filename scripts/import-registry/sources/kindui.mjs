// Kind UI charts: the 13 chart families (and activity rings) of kindui.dev/docs/charts.
//
// Decision: keep @kind-ui/charts as an npm dependency rather than copy its source.
//   - Kind UI's own registry items are short, ready-to-edit charts built on the package; the
//     package is the engine (Recharts composition, motion, tooltips, a11y), maintained upstream.
//   - Copying packages/ into Dahomey would fork a charting library (about 650 kB unpacked):
//     every upstream fix would have to be ported by hand, for no gain to the person installing.
//   - The package is MIT, like its peers (recharts, motion); `shadcn add` installs it with the item.
// The agent-ui items of the same registry (291, on @kind-ui/agent-ui) are out of scope.

export default {
  id: "kindui",
  prefix: "kind",
  name: "Kind UI charts",
  homepage: "https://kindui.dev/docs/charts",
  registryUrl: "https://kindui.dev/r/registry.json",
  itemUrl: (name) => `https://kindui.dev/r/${name}.json`,
  namespace: "@kindui",
  sourceUrls: ["https://kindui.dev/r/"],
  licence: {
    spdx: "MIT",
    copyright: "Copyright (c) 2026 Bhavesh Chowdhury",
    url: "https://github.com/kind-ui/charts",
    thirdParty: [
      "- Source: https://kindui.dev/docs/charts (registry https://kindui.dev/r, repository https://github.com/kind-ui/charts).",
      "- Licence: MIT (« Created by Bhavesh Chowdhury. Free to use under the MIT license. », LICENSE in the repository). npm `@kind-ui/charts`: MIT.",
      "- Used in: `registry/dahomey/kindui/`, installed into `components/dahomey/kindui/`. The charts depend on the npm package `@kind-ui/charts` (with `recharts` and `motion`), installed by `shadcn add`; its source is not copied.",
      "- Changes: Dahomey paths; series colours mapped to Dahomey tokens.",
      "",
      "MIT License. Copyright (c) 2026 Bhavesh Chowdhury. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the \"Software\"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED \"AS IS\", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.",
    ].join("\n"),
  },
  scheme: "light",
  skip: (entry) => (/charts/.test(JSON.stringify(entry.dependencies ?? [])) ? null : "agent-ui or setup item, out of scope (charts only)"),
  // recharts and motion are peers of @kind-ui/charts: listed so `shadcn add` installs them with every package manager.
  prepare(item) {
    item.dependencies = [...new Set([...(item.dependencies ?? []), "recharts", "motion"])];
    // The package ships Tailwind classes, no stylesheet: Tailwind must scan it (path from app/globals.css).
    item.css = { '@source "../node_modules/@kind-ui/charts/dist"': {} };
    item.docs = "Kind UI charts style themselves with Tailwind classes from @kind-ui/charts. Your stylesheet now has @source \"../node_modules/@kind-ui/charts/dist\"; adjust the path if your CSS file is not in app/.";
    return null;
  },
  page: {
    route: "graphiques-kind",
    title: "Graphiques Kind",
    section: "graphiques",
    icon: "chartKind",
    lead: "graphiques prêts à adapter, sur le paquet @kind-ui/charts (Recharts) : aires, barres, combinés, secteurs, radar, radial, nuages, cartes de chaleur, cascades, Sankey, histogrammes et boîtes à moustaches.",
  },
  preview: { size: "md", frame: [640, 400] },
  categories: { courbes: "Courbes et aires", barres: "Barres", parts: "Parts", distributions: "Distributions", flux: "Flux" },
  category: (item) =>
    /area|line|combo/.test(item.name) ? "courbes" : /bar|waterfall/.test(item.name) ? "barres" : /pie|radial|radar|rings/.test(item.name) ? "parts" : /sankey/.test(item.name) ? "flux" : "distributions",
  reportNotes: [
    "Decision: @kind-ui/charts stays an npm dependency, not copied (see sources/kindui.mjs). The items are Kind UI's ready-to-edit charts on that package.",
    "Out of scope: the 291 agent-ui items and the setup items of the same registry.",
  ],
  exclude: {
    "pie-chart": "slices render grey: this chart needs literal colours, it cannot follow the theme tokens",
    "radial-chart": "rings render black and white: this chart needs literal colours, it cannot follow the theme tokens",
    "activity-rings": "rings render black and white: this chart needs literal colours, it cannot follow the theme tokens",
    "heatmap-chart": "the preview fails to render",
  },
};
