// remocn: Remotion components (typography, numbers, transitions, product scenes, logo stings…).
// Previews play each composition in a Remotion <Player>. Components that recreate a brand's UI
// (ChatGPT, Claude, v0, iMessage, GitHub) are renamed and their visible brand words replaced.
// Remotion itself is a peer dependency under its own licence (company licence above 3 employees),
// noted on the catalogue page; it is never copied.
let fetcherRef = null;
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { fetchText } from "../lib/fetch.mjs";

const SHA_REF = "HEAD";
const cache = join(dirname(fileURLToPath(import.meta.url)), "../.cache/remocn/repo");

/** Brand-imitating items: new name and title. */
const BRANDS = {
  "claude-chat": ["assistant-composer", "Assistant composer"],
  "chat-gpt": ["pill-composer", "Pill composer"],
  v0: ["prompt-composer-dark", "Dark prompt composer"],
  "claude-code": ["agent-cli-welcome", "Agent CLI welcome"],
  "imessage-chat-flow": ["bubble-chat-flow", "Bubble chat flow"],
  "github-sponsors": ["sponsors-wall", "Sponsors wall"],
  "github-stars": ["stargazers-flythrough", "Stargazers fly-through"],
};
const BRAND_WORDS = [
  [/Claude Code/g, "Agent CLI"],
  [/ChatGPT/g, "Assistant"],
  [/\bClaude\b/g, "Assistant"],
  [/Vercel v0|\bv0\b(?=[ .,)])/g, "Prompt"],
  [/iMessage/g, "Messages"],
  [/GitHub Sponsors/g, "Sponsors"],
  [/Apple's signature/g, "The classic"],
];

let docs = null; // name → { category, length }
async function docsIndex(fetcher) {
  if (docs) return docs;
  docs = new Map();
  const tree = await fetcher.getJson("https://api.github.com/repos/Remocn/remocn/git/trees/HEAD?recursive=1");
  const pages = tree.tree.map((t) => t.path).filter((p) => /^content\/docs\/[\w-]+\/[\w-]+\.mdx$/.test(p));
  await Promise.all(
    pages.map(async (p) => {
      const [, , category, file] = p.split("/");
      const text = await fetchText(`https://raw.githubusercontent.com/Remocn/remocn/${SHA_REF}/${p}`, cache).catch(() => "");
      const component = text.match(/^component:\s*([\w-]+)/m)?.[1] ?? file.replace(/\.mdx$/, "");
      const length = Number(text.match(/^length:\s*(\d+)/m)?.[1] ?? 0) || null;
      if (!docs.has(component)) docs.set(component, { category, length });
    }),
  );
  return docs;
}

const CATEGORY = {
  typography: "texte",
  numbers: "chiffres",
  transitions: "transitions",
  "product-scenes": "scenes",
  "logo-stings": "logos",
  "motion-graphics": "motion",
  "graphic-looks": "effets",
  effects: "effets",
  camera: "camera",
  social: "social",
  media: "medias",
  captions: "sous-titres",
  ai: "scenes",
  "ui-blocks": "interface",
  ui: "interface",
  layout: "interface",
  icons: "icones",
  craft: "motion",
  compositions: "scenes",
  templates: "scenes",
};

export default {
  id: "remocn",
  prefix: "remocn",
  name: "remocn",
  homepage: "https://remocn.dev",
  registryUrl: "https://remocn.dev/r/registry.json",
  itemUrl: (name) => `https://remocn.dev/r/${name}.json`,
  namespace: "@remocn",
  sourceUrls: ["https://remocn.dev/r/"],
  folder: "remocn",
  licence: {
    spdx: "MIT",
    copyright: "Copyright (c) 2026 Remocn",
    url: "https://github.com/Remocn/remocn",
    thirdParty: [
      "- Source: https://remocn.dev (registry https://remocn.dev/r, repository https://github.com/Remocn/remocn).",
      "- Licence: MIT, LICENSE file of the repository (« MIT License ... Copyright (c) 2026 Remocn »).",
      "- Used in: `registry/dahomey/remocn/`, installed into `components/dahomey/remocn/`.",
      "- Changes: Dahomey paths; components that recreate a brand's interface renamed, their brand words replaced.",
      "- Remotion (`remotion`, `@remotion/*`) is a peer dependency, never copied, under its own licence: free for individuals and companies of up to 3 people, a company licence beyond (https://www.remotion.dev/license).",
      "",
      "MIT License. Copyright (c) 2026 Remocn. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the \"Software\"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED \"AS IS\", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.",
    ].join("\n"),
  },
  // Videos render outside the page: their colours and fonts are props, not the site theme.
  theme: false,
  slug: (name) => BRANDS[name]?.[0] ?? name,
  title: (item) => BRANDS[item.name]?.[1] ?? item.title,
  rel: (file, item) => {
    const rel = file.path.replace(/^registry\/remocn\//, "").replace(/^registry\//, "");
    const [head, ...rest] = rel.split("/");
    return [BRANDS[head]?.[0] ?? head, ...rest].join("/");
  },
  transformSource: (code) => BRAND_WORDS.reduce((c, [re, to]) => c.replace(re, to), code),
  describe: (text) => BRAND_WORDS.reduce((c, [re, to]) => c.replace(re, to), text),
  page: {
    route: "video",
    title: "Vidéo (Remotion)",
    section: "video",
    icon: "video",
    lead: "compositions Remotion pour des vidéos de produit : titres, chiffres, transitions, scènes, génériques de logo. Chaque aperçu joue la composition en boucle.",
    notice: {
      text: "Ces composants s'appuient sur Remotion, sous sa propre licence : gratuit pour les particuliers et les entreprises jusqu'à 3 personnes, licence entreprise payante au-delà pour une entreprise à but lucratif.",
      href: "https://www.remotion.dev/license",
      link: "Lire la licence Remotion",
    },
  },
  preview: { size: "md", frame: [640, 360] },
  categories: {
    texte: "Titres et texte",
    chiffres: "Chiffres",
    transitions: "Transitions",
    scenes: "Scènes de produit",
    logos: "Génériques de logo",
    motion: "Motion design",
    effets: "Effets et looks",
    camera: "Caméra",
    social: "Réseaux sociaux",
    medias: "Médias",
    "sous-titres": "Sous-titres",
    interface: "Interface",
    icones: "Icônes animées",
    outils: "Outils",
  },
  async prepare(item, { fetcher } = {}) {
    item.remocnDocs = (await docsIndex(fetcherRef)).get(item.name) ?? null;
    return null;
  },
  category: (item) => (item.type === "registry:lib" ? "outils" : CATEGORY[item.remocnDocs?.category] ?? (item.name.startsWith("icon-") ? "icones" : "motion")),
  async demo(item) {
    if (item.type === "registry:lib") return null;
    const main = item.files.find((f) => /\/index\.tsx$/.test(f.path)) ?? item.files[0];
    const exported = main.content.match(/export\s+(?:const|function)\s+([A-Z]\w*)/)?.[1] ?? (/export default/.test(main.content) ? "default" : null);
    if (!exported) return null;
    const spec = `@/${main.target ?? main.path}`.replace(/\.(tsx|ts)$/, "").replace(/\/index$/, "");
    const imp = exported === "default" ? `import Composition from "${spec}";` : `import { ${exported} as Composition } from "${spec}";`;
    const frames = item.remocnDocs?.length ?? 90;
    return {
      code: `"use client";\n\nimport { Player } from "@remotion/player";\n${imp}\n\nexport default function Demo() {\n  return (\n    <Player\n      component={Composition}\n      durationInFrames={${frames}}\n      fps={30}\n      compositionWidth={1280}\n      compositionHeight={720}\n      style={{ width: "100%", aspectRatio: "16 / 9" }}\n      autoPlay\n      loop\n      acknowledgeRemotionLicense\n    />\n  );\n}\n`,
      origin: main.path,
    };
  },
  demoOnly: true,
  setFetcher: (f) => (fetcherRef = f),
  reportNotes: [
    "Previews play each composition in a Remotion Player (30 fps, 1280×720), with the default props and the length its docs page gives.",
    "Colours, fonts and Tailwind classes are kept as the source writes them: a Remotion composition renders to video outside the page, where the site theme does not exist. Colours stay props.",
    "Renamed for imitating a brand's interface: claude-chat → assistant-composer, chat-gpt → pill-composer, v0 → prompt-composer-dark, claude-code → agent-cli-welcome, imessage-chat-flow → bubble-chat-flow, github-sponsors → sponsors-wall, github-stars → stargazers-flythrough; brand words in their code and descriptions replaced.",
    "Remotion requires a company licence for for-profit companies above 3 employees: the catalogue page says so, with a link to remotion.dev/license.",
  ],
  exclude: {},
};
