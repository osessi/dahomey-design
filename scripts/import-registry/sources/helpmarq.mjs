// Helpmarq design (ns-ui): 542 components, each with its own demo in the repository.
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { fetchText } from "../lib/fetch.mjs";

const SHA = "35f9ddf24ee7fe6ad66a937800117c3ad321a304";
const RAW = `https://raw.githubusercontent.com/nikolas-sapa/ns-ui/${SHA}`;
const cache = join(dirname(fileURLToPath(import.meta.url)), "../.cache/helpmarq/demos");

/** First matching rule wins: name words, then the collection. ASCII effects get their own family across sources. */
const RULES = [
  ["ascii", /ascii|glyph|box-drawing|kamacite|rosensweig/],
  ["sections", /^(hero|background|footer|header|feature|pricing|testimonial|faq|newsletter|logo|marquee|magazine|gallery|masonry|post|team|stats)-/],
  ["chargement", /^(loader|progress|skeleton|spinner|refresh|ping)-|-loader$/],
  ["donnees", /^(chart|meter|gauge|sparkline|heatmap|histogram|treemap|sankey|gantt|stat|map|diagram|flamegraph|kymograph|helicorder|nomogram|spectrogram|waveform|table|tally|counter|tacho|delta)-/],
  ["ia", /^(streaming|citation|prompt|chat|voice|agent|eval|retrieval|refusal|confidence|tool|memory|context|typing)-/],
  ["formulaires", /^(button|input|slider|switch|checkbox|radio|select|textarea|otp|password|date|time|tag|range|rating|picker|toggle|search|stepper|segmented|listbox|signature|validation|file|copy|wizard|filter|dial|knife)-/],
  ["navigation", /^(nav|tabs|breadcrumb|menu|dock|toc|pagination|command|drawer|dialog|sheet|popover|tooltip|dropdown|scroll|minimap|index|router|routing|tour|shortcuts|keymap|split|tree|accordion|curtain)-/],
  ["retours", /^(toast|notification|empty|success|status|confirm|undo|not|optimistic|indicator|consent|guardrail|countdown|due)-/],
  ["texte", /^(text|ticker|roller|truncation|reveal|transition|cursor|border|edge|divider|crack|ripple|lens|hover|card|compare|sticker|stencil)-/],
];

function category(item) {
  for (const [id, re] of RULES) if (re.test(item.name)) return id;
  return (item.meta?.collection ?? "core") === "loud" ? "expressifs" : "interface";
}

export default {
  id: "helpmarq",
  prefix: "ns",
  name: "Helpmarq (ns-ui)",
  homepage: "https://design.helpmarq.com",
  registryUrl: "https://design.helpmarq.com/r/registry.json",
  itemUrl: (name) => `https://design.helpmarq.com/r/${name}.json`,
  namespace: "@ns",
  sourceUrls: ["https://design.helpmarq.com/r/"],
  licence: {
    spdx: "MIT",
    copyright: "Copyright (c) 2026 Nikolas Sapalidis",
    url: "https://github.com/nikolas-sapa/ns-ui",
    thirdParty: [
      `- Source: https://design.helpmarq.com (registry https://design.helpmarq.com/r, repository https://github.com/nikolas-sapa/ns-ui, demos at commit ${SHA.slice(0, 7)}).`,
      "- Licence: MIT, LICENSE file of the repository (« MIT License  Copyright (c) 2026 Nikolas Sapalidis »).",
      "- Used in: `registry/dahomey/helpmarq/`, installed into `components/dahomey/helpmarq/`; the demos in `components/imported/demos/helpmarq/` (site previews only).",
      "- Changes: Dahomey paths and colour tokens (the ns-* variables map onto --primary, --muted-foreground, the surfaces).",
      "",
      "MIT License. Copyright (c) 2026 Nikolas Sapalidis. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the \"Software\"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED \"AS IS\", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.",
    ].join("\n"),
  },
  scheme: "light",
  cssVars: {
    "--ns-accent-hover": "--primary",
    "--ns-accent": "--primary",
    "--ns-muted": "--muted-foreground",
    "--surface": "--surface-1",
    "--error": "--destructive",
    "--success": "--brand-3",
    "--warning": "--primary",
  },
  page: {
    route: "helpmarq",
    title: "Helpmarq",
    section: "composants",
    icon: "helpmarq",
    lead: "composants à la mécanique visible (loquets, ressorts, fluides, rendus ASCII) : formulaires, navigation, données, IA, sections et effets. Chacun joue sa propre démo.",
  },
  preview: { size: "md", interactive: true, frame: [720, 480], categorySize: { sections: "lg" }, categoryFrame: { sections: [1280, 720] } },
  categories: {
    ascii: "Effets ASCII",
    formulaires: "Formulaires",
    navigation: "Navigation",
    retours: "Retours et états",
    chargement: "Chargement",
    donnees: "Données",
    ia: "IA",
    texte: "Texte et surfaces",
    interface: "Interface",
    expressifs: "Expressifs",
    sections: "Sections",
  },
  category,
  async demo(item) {
    const dir = item.files[0].path.replace(/\/[^/]+$/, "");
    const code = await fetchText(`${RAW}/${dir}/demo.tsx`, cache).catch(() => null);
    return code ? { code, origin: `${dir}/demo.tsx` } : null;
  },
  demoOnly: true,
  exclude: {},
};
