// Hairline UI: the free component library (about 265 components) and its 13 free blocks.
// Out of scope: the 1,294 icons (Dahomey has its own icon set), the Pro blocks and the templates
// (not in the public registry, not MIT), and everything under /r/pro.
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { fetchText } from "../lib/fetch.mjs";

const cache = join(dirname(fileURLToPath(import.meta.url)), "../.cache/hairline/docs");

/** The 13 blocks the blocks page lists without « All-Access » (checked on hairlineui.com/templates/blocks). */
const FREE_BLOCKS = ["deck-hero", "cinema-hero", "metric-bento", "scale-pricing", "console-pricing", "ledger-pricing", "integration-beam", "tide-footer", "skyline-footer", "fluted-footer", "ridge-footer", "monolith-footer", "atlas-footer"];

/** Categories follow the registry's own order: each anchor starts a group. */
const ANCHORS = [
  ["liquid-tabs", "interactions"],
  ["button", "essentiels"],
  ["text-morph", "dynamiques"],
  ["morphing-nav", "marketing"],
  ["workflow-canvas", "saisie"],
  ["data-table", "application"],
  ["prompt-composer", "ia"],
  ["earnings-chart", "graphiques"],
  ["sidebar", "ecrans"],
  ["deck-hero", "sections"],
  ["mascot", "interactions"],
];

let order = null;
function categoryOf(item, index) {
  if (!order) order = index.items.map((i) => i.name);
  const at = order.indexOf(item.name);
  let category = "interactions";
  for (const [anchor, id] of ANCHORS) if (order.indexOf(anchor) <= at && order.indexOf(anchor) >= 0) category = id;
  return category;
}

const decode = (s) =>
  s
    .replace(/<span class="block[^"]*">/g, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/^\n+/, "");

/**
 * The usage snippet of the item's docs page, as a demo: kept whole when it is a component,
 * wrapped in one when it is bare JSX.
 */
async function demo(item) {
  const page = FREE_BLOCKS.includes(item.name) ? `https://hairlineui.com/blocks/${item.name}` : `https://hairlineui.com/ui/${item.name}`;
  const html = await fetchText(page, cache);
  const pres = [...html.matchAll(/<pre[^>]*>([\s\S]*?)<\/pre>/g)].map((m) => decode(m[1]));
  const usage = pres.find((p) => new RegExp(`from ["']@/components/${item.name}["']`).test(p));
  if (!usage) return null;
  if (/export (default )?function/.test(usage)) return usage;
  const lines = usage.split("\n").filter((l) => !/^["']use client["']/.test(l));
  const imports = lines.filter((l) => /^import /.test(l));
  const rest = lines.filter((l) => !/^import /.test(l));
  // Statements (state, sample data) come first, then the JSX from the first line that opens a tag.
  const start = rest.findIndex((l) => /^</.test(l));
  if (start < 0) return null;
  const statements = rest.slice(0, start).join("\n").trim();
  const jsx = rest.slice(start).join("\n").trim();
  const hooks = ["useState", "useEffect", "useRef", "useMemo", "useCallback"].filter((h) => new RegExp(`\\b${h}\\b`).test(statements) && !imports.some((l) => l.includes(h)));
  if (hooks.length) imports.unshift(`import { ${hooks.join(", ")} } from "react";`);
  // Several elements stack in a column (two fields side by side in the stage's row read as broken).
  return `${imports.join("\n")}\n\nexport default function Demo() {\n${statements ? `${statements}\n` : ""}  return (\n    <div className="flex w-full flex-col items-center gap-4">\n${jsx}\n    </div>\n  );\n}\n`;
}

export default {
  id: "hairline",
  prefix: "hairline",
  name: "Hairline UI",
  homepage: "https://hairlineui.com",
  registryUrl: "https://hairlineui.com/r/registry.json",
  itemUrl: (name) => `https://hairlineui.com/r/${name}.json`,
  namespace: "@hairline",
  sourceUrls: ["https://hairlineui.com/r/"],
  licence: {
    spdx: "MIT",
    copyright: "Copyright (c) 2026 Hairline UI",
    url: "https://hairlineui.com/license#components",
    thirdParty: [
      "- Source: https://hairlineui.com/ui (public shadcn registry https://hairlineui.com/r).",
      "- Licence: MIT. https://hairlineui.com/license §6: « The components in the component library and the free blocks, including everything served from our public shadcn registry at hairlineui.com/r, are open source under the MIT License. »",
      "- Used in: `registry/dahomey/hairline/`, installed into `components/dahomey/hairline/`. Only the free components and the 13 free blocks. No Pro block, template or /r/pro file.",
      "- Changes: Dahomey paths and colour tokens, imports between files made relative.",
      "",
      "MIT License. Copyright (c) 2026 Hairline UI. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the \"Software\"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED \"AS IS\", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.",
    ].join("\n"),
  },
  scheme: "light",
  page: {
    route: "hairline",
    title: "Hairline",
    section: "composants",
    icon: "hairline",
    lead: "composants et blocs au trait fin : des interactions qui ont du poids (ressorts, morphoses, retours sonores discrets), des écrans d'application, de l'IA et des graphiques. Tous suivent les jetons du thème.",
  },
  preview: { size: "md", interactive: true, width: 400, categorySize: { sections: "lg", ecrans: "lg" }, categoryWidth: { sections: 1280, ecrans: 1100, application: 720, ia: 560, graphiques: 560 } },
  categories: {
    interactions: "Interactions",
    essentiels: "Essentiels",
    dynamiques: "Texte et chiffres animés",
    marketing: "Sections marketing",
    saisie: "Saisie avancée",
    application: "Écrans d'application",
    ia: "Interfaces IA",
    graphiques: "Graphiques",
    ecrans: "Blocs d'application",
    sections: "Blocs de site",
  },
  category: (item) => categoryOf(item, globalThis.__hairlineIndex),
  skip: (entry) => {
    if (entry.name === "icons" || entry.name === "live-icons") return "icon set: Dahomey has its own icons";
    if (entry.name.startsWith("icon-") && entry.name !== "icon-morph") return "icon set: Dahomey has its own icons";
    if (entry.type === "registry:block" && !FREE_BLOCKS.includes(entry.name) && /-(hero|footer|pricing|bento|cta)$|^(agent-showcase|patch-bay|integration-beam)$/.test(entry.name)) return "Pro block (All-Access), not MIT";
    if (entry.files?.some((f) => f.path.startsWith("pro/") || f.path.includes("/pro/"))) return "Pro file under /r/pro";
    return null;
  },
  onIndex: (index) => {
    globalThis.__hairlineIndex = index;
  },
  demo: (item) => demo(item),
  // The demos play Kenney's CC0 interface sounds (the site's /sons collection) instead of the synthesised ones.
  transformDemo: (code) => code.replace(/^((?:import [^\n]*\n)+)/m, '$1import "./_sounds";\n'),
  demoFiles: async () => ({
    "_sounds.tsx": [
      "// The demos' interface sounds: Kenney (CC0), served by the site's sound collection (/sons).",
      'import { setUiSounds } from "@/registry/dahomey/hairline/ui-sounds";',
      "",
      "const kenney = (slug: string) => `/sons/data/audio/${slug}.mp3`;",
      "",
      "setUiSounds({",
      '  fold: kenney("minimize-003"),',
      '  unfold: kenney("maximize-003"),',
      '  drop: kenney("drop-002"),',
      '  tick: kenney("tick-001"),',
      '  pop: kenney("pluck-001"),',
      '  success: kenney("confirmation-003"),',
      '  error: kenney("error-008"),',
      "});",
      "",
      "export {};",
      "",
    ].join("\n"),
  }),
  // Every file opens with « // Hairline UI · <item> · MIT License »: shared helpers would differ by that line only.
  transformSource: (code) => code.replace(/^\/\/ Hairline UI · [\w-]+ · MIT License\n/, "// Hairline UI · MIT License\n"),
  demoOnly: true,
  reportNotes: [
    "Hairline's registry has no demos: previews come from the usage snippet of each docs page (hairlineui.com/ui/<name>), wrapped into a component. Handlers the snippet leaves to the app get an inert stand-in; a snippet that takes its data from the app (rows, orders, a user) is not faked, so the item is held back.",
    "Held back for want of a working preview: the items listed under « no working demo to preview it ». They are MIT and import cleanly; each needs a hand-written demo with sample data, then it can join (re-run the importer).",
    "Items other items install (number-roll, text-morph, input, avatar, icon-morph, wheel-picker, model-picker) stay, with a card that says they have no preview of their own.",
    "Flagged items: Hairline draws subtle material sheens with gradients and soft glows on many surfaces. They are kept as drawn and listed below for review; the four where the gradient fills the whole card were excluded.",
    "Sounds: several components play short interface sounds through ui-sounds.ts (Web Audio, off until the user interacts).",
  ],
  exclude: {
    "live-qr": "renders an empty white card in a preview",
    "clear-to-dust": "renders nothing until an app calls it",
    "cinema-hero": "carries Hairline's own marketing copy and a hard yellow",
    "page-header": "lays out as a narrow column at block width",
    folder: "decorative gradient sheen on the whole card",
    "pillar-chart": "lacquer gradients fill the card",
    "stage-timeline": "lacquer gradients fill the card",
    "track-player": "lacquer gradients fill the card",
    "dither-veil": "the demo lays out badly (text column beside a dither strip)",
    "light-writing": "renders nothing until it is driven by an app",
    "camera-key": "the demo needs a camera stream, the preview fails",
    textarea: "the demo fails to render in a preview",
    "date-picker": "the demo fails to render in a preview",
    "prompt-composer": "the demo fails to render in a preview",
    "web-research": "the demo fails to render in a preview",
    "streaming-answer": "the demo fails to render in a preview",
    "usage-limits": "the demo fails to render in a preview",
    "steps-chart": "the demo fails to render in a preview",
    "revenue-chart": "the demo fails to render in a preview",
    "area-chart": "the demo fails to render in a preview",
    "combo-chart": "the demo fails to render in a preview",
    "activity-heatmap": "the demo fails to render in a preview",
    "live-line-chart": "the demo fails to render in a preview",
  },
};
