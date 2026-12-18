// Fancy Components (https://www.fancycomponents.dev): animated React components by Daniel Petho,
// from the repository github.com/danielpetho/fancy (src/fancy/components, one demo per component in
// src/fancy/examples), pinned below. Licence: MIT (« Copyright (c) 2024 Daniel Petho »). The library
// has no paid tier.
//
// - Only the components Dahomey does not already list are taken (fancy.curation.json: `include`);
//   every other component has a reason (`duplicates`, `excluded`).
// - Each item installs with the demo fancycomponents.dev shows for it (examples/…), which is also the
//   site's preview: same composition, French sample copy, Dahomey photos and video instead of stock
//   pictures, page fonts (Geist, Geist Mono) instead of the site's display fonts.
import { readFileSync } from "node:fs";
import { dirname, join, posix } from "node:path";
import { fileURLToPath } from "node:url";
import { swapPictures } from "../lib/demo-media.mjs";
import { fetchText } from "../lib/fetch.mjs";

const SHA = "adde0decb77b0e7e12886f9bbdab9eee1660fae5";
const REPO = "https://github.com/danielpetho/fancy";
const RAW = `https://raw.githubusercontent.com/danielpetho/fancy/${SHA}/src`;
const HOME = "https://www.fancycomponents.dev";
const here = dirname(fileURLToPath(import.meta.url));
const cache = join(here, "../.cache/fancy/text");
const curation = JSON.parse(readFileSync(join(here, "fancy.curation.json"), "utf8"));

// Six Dahomey photos stand in for the demos' stock pictures (Unsplash, cosmos.so).
const PHOTOS = ["ganvie-pirogue", "cotonou-plage", "abomey-bougainvillier", "ganvie-maison", "kente-metier", "ganvie-mangrove"].map((n) => `/demo-media/photos/${n}.webp`);
const PHOTO_LIST = `[\n${PHOTOS.map((p) => `  "${p}",`).join("\n")}\n]`;

const NAMES = [
  "Aïcha Bello", "Koffi Mensah", "Mariam Ouédraogo", "Josué Wabi", "Pélagie Rabo", "Fifamè Hounsou", "Sènan Adjovi", "Rachida Sanni",
  "Gildas Ahouandjinou", "Nadège Dossou", "Romuald Kpadonou", "Edwige Tossou", "Fiacre Agbo", "Clarisse Zinsou", "Ulrich Houngbédji", "Bénédicte Akpovi",
  "Yannick Gbaguidi", "Sika Ahyi", "Armel Fagla", "Ornella Dégbé", "Prudence Ahossi", "Landry Sossa", "Mireille Kiki", "Hermann Djossou",
  "Carine Amoussou", "Florent Hounkpè", "Estelle Agossou", "Serge Vodounon", "Rosine Avocè", "Didier Kossi", "Brice Lokossou", "Inès Badou",
  "Thierry Agonglo", "Noëlie Fanou", "Wilfried Hountondji", "Ida Sagbo", "Cyrille Zannou", "Larissa Gnonlonfoun", "Prosper Adanlin", "Viviane Dovonou",
];

/** Text, fonts and links of each demo: [search, replace] on the source file (a stale one stops the import). */
const DEMO_PATCHES = {
  "examples/text/letter-3d-swap-demo.tsx": [["SET YOUR MIND TO IT", "METTEZ-Y DU CŒUR"]],
  "examples/text/vertical-cut-reveal-demo.tsx": [
    ["{`HI 👋, FRIEND!`}", "{`SALUT 👋, L'AMI !`}"],
    ["{`🌤️ IT IS NICE ⇗ TO`}", "{`🌤️ RAVI ⇗ DE`}"],
    ["{`MEET 😊 YOU.`}", "{`TE 😊 CONNAÎTRE.`}"],
  ],
  "examples/text/breathing-text-demo.tsx": [["overused grotesk", "souffle lent"]],
  "examples/text/underline-to-background-demo.tsx": [
    ['"Weekly goodies delivered straight to your inbox —"', '"Des nouveautés chaque semaine, droit dans votre boîte —"'],
    ["subscribe", "abonnez-vous"],
    ['targetTextColor="#f0f0f0"', 'targetTextColor="var(--primary-foreground)"'],
  ],
  "examples/text/text-along-path-demo.tsx": [
    ['"JOIN THE WAITLIST ✉ JOIN THE WAITLIST ✉ JOIN THE WAITLIST ✉ JOIN THE WAITLIST ✉ JOIN THE WAITLIST ✉ "', '"REJOIGNEZ LA LISTE ✉ REJOIGNEZ LA LISTE ✉ REJOIGNEZ LA LISTE ✉ REJOIGNEZ LA LISTE ✉ "'],
    ['idle: "Subscribe"', 'idle: "S\'inscrire"'],
    ['success: "Done ✓"', 'success: "C\'est noté"'],
    ['placeholder="Enter your email"', 'placeholder="Votre e-mail"\n            aria-label="Votre e-mail"'],
  ],
  "examples/text/scroll-and-swap-text-demo.tsx": [
    ['import Lenis from "lenis"\n', ""],
    [/\n  useEffect\(\(\) => \{\n    if \(!containerRef\.current\) return\n\n    const lenis[\s\S]*?\n  \}, \[\]\)\n/, "\n"],
    ['import { useEffect, useRef } from "react"', 'import { useRef } from "react"'],
    [/const names = \[[\s\S]*?\n\]/, `const names = ${JSON.stringify(NAMES, null, 2)}`],
    ["SCROLL SLOWLY", "DÉFILEZ LENTEMENT"],
    ["bg-blue-500 text-white", "bg-primary text-primary-foreground"],
    ["      ref={containerRef}\n    >", "      ref={containerRef}\n      tabIndex={0}\n      aria-label=\"Liste de noms qui défile\"\n    >"],
  ],
  "examples/background/pixel-trail-demo.tsx": [
    ["FANCYCOMPONENTS.DEV", "LAGUNE STUDIO"],
    ["Make the web fun again.", "Rendre le web amusant."],
    ["bg-black text-white", "bg-background text-foreground"],
    ['pixelClassName="bg-white"', 'pixelClassName="bg-foreground"'],
  ],
  "examples/physics/elastic-line-demo.tsx": [
    ["FANCY COMPONENTS", "LAGUNE STUDIO"],
    [/Ready to use, fancy, animated React components & microinteractions\s+for creative developers\./, "Des composants React animés et des micro-interactions prêts à l'emploi, pour les développeurs créatifs."],
    ["text-foreground dark:text-muted", "text-foreground"],
    ["text-orange-500", "text-primary"],
  ],
  "examples/filter/pixelate-svg-filter-demo.tsx": [
    // Before the pointer moves, a mid-size mosaic (the preview is not blank at rest).
    ["const pixelSize = Math.min(Math.max(mousePosition.x / 30, 1), 64)", "const pixelSize = mousePosition.x === 0 && mousePosition.y === 0 ? 12 : Math.min(Math.max(mousePosition.x / 30, 1), 64)"],
    ['"https://cdn.cosmos.so/96ae0b34-289d-489d-94a1-c68925ddd3a9.mp4"', '"/demo-media/video/ganvie.mp4"'],
    ["bg-black", "bg-background"],
    ["text-white", "text-foreground"],
    ["          loop\n", "          loop\n          aria-label=\"Pirogues sur le lac Nokoué, à Ganvié\"\n"],
  ],
  "examples/blocks/drag-elements-demo.tsx": [
    [/const urls = \[[\s\S]*?\n\]/, `const urls = ${PHOTO_LIST}`],
    ["all your", "tous vos"],
    [" memories.{\" \"}", " souvenirs.{\" \"}"],
    ["text-foreground dark:text-muted", "text-foreground"],
    ["bg-white shadow-2xl p-4", "bg-surface-2 p-4"],
    ["alt={`Analog photo ${index + 1}`}", "alt={`Photo du Bénin ${index + 1}`}"],
  ],
  "examples/blocks/media-between-text-demo.tsx": [
    [/<a\n\s+href="https:\/\/www\.instagram\.com[^"]*"\n\s+target="_blank"\n\s+rel="noreferrer"\n\s+>/, "<div>"],
    ["      </a>\n", "      </div>\n"],
    ['firstText="that\'s a nice ("', 'firstText="quelle belle ("'],
    ['secondText=") chair!"', 'secondText=") pirogue !"'],
    [/"https:\/\/cdn\.cosmos\.so\/[^"]+"/, '"/demo-media/photos/ganvie-pirogue.webp"'],
  ],
  "examples/blocks/css-box-demo.tsx": [
    ['texts={["YOU CAN", "JUST", "DO THINGS"]}\n            className="text-right justify-end items-end h-full w-full p-2 select-none"\n          />\n        ),\n        back', 'texts={["ON PEUT", "JUSTE", "ESSAYER"]}\n            className="text-right justify-end items-end h-full w-full p-2 select-none"\n          />\n        ),\n        back'],
    ['texts={["MAKE THINGS", "YOU WISH", "EXISTED"]} ', 'texts={["CRÉEZ", "CE QUI", "VOUS MANQUE"]} '],
    ['texts={["MAKE THINGS", "YOU WISH", "EXISTED"]}\n', 'texts={["CRÉEZ", "CE QUI", "VOUS MANQUE"]}\n'],
    ['texts={["BREAK", "THINGS", "MOVE", "FAST"]}\n            className="items-end w-full h-full p-2 select-none"\n          />\n        ),\n        top', 'texts={["OSEZ", "TESTER", "AVANCEZ", "VITE"]}\n            className="items-end w-full h-full p-2 select-none"\n          />\n        ),\n        top'],
    ['texts={["YOU CAN", "JUST", "DO THINGS"]}', 'texts={["ON PEUT", "JUSTE", "ESSAYER"]}'],
    ['texts={["BREAK", "THINGS", "MOVE", "FAST"]}', 'texts={["OSEZ", "TESTER", "AVANCEZ", "VITE"]}'],
  ],
  "examples/blocks/screensaver-demo.tsx": [
    ['import { exampleImages } from "@/utils/demo-images"\n', `\nconst exampleImages = ${PHOTO_LIST}.map((url) => ({ url }))\n`],
    ["page not found", "page introuvable"],
    ["text-foreground dark:text-muted", "text-foreground"],
    ["alt={`Example ${index + 1}`}", "alt={`Photo du Bénin ${index + 1}`}"],
  ],
};

/** Files of the components themselves: the house style, kept to what is needed. */
const FILE_PATCHES = {
  // uuid only names the trail's pixels: React's own id does it without a dependency.
  // A hook called under a condition breaks the rules of hooks: called always, read under the condition.
  "blocks/media-between-text.tsx": [
    [
      "    const isInView =\n      triggerType === \"inView\"\n        ? useInView(componentRef || containerRef, useInViewOptionsProp)\n        : false",
      "    const inView = useInView(componentRef || containerRef, useInViewOptionsProp)\n    const isInView = triggerType === \"inView\" ? inView : false",
    ],
  ],
  "background/pixel-trail.tsx": [
    ['import { v4 as uuidv4 } from "uuid"\n', ""],
    ["const trailId = useRef(uuidv4())", "const trailId = useRef(useId())"],
    [/import React, \{([^}]*)\} from "react"/, (m, names) => `import React, {${names.replace(/\s*$/, "")}, useId } from "react"`],
  ],
};

function applyList(code, list, where) {
  let out = code;
  for (const [from, to] of list ?? []) {
    const hit = typeof from === "string" ? out.includes(from) : from.test(out);
    if (!hit) throw new Error(`fancy: patch for ${where} no longer applies: ${String(from).slice(0, 80)}`);
    out = typeof from === "string" ? out.split(from).join(to) : out.replace(from, to);
  }
  return out;
}

/** Path inside the Dahomey source folder: components by family, demos under examples/, hooks and utils as they are. */
const relOf = (path) => path.replace(/^fancy\/components\//, "").replace(/^fancy\/examples\//, "examples/");

/** The site's custom colours and display fonts → Dahomey tokens and the page fonts. */
function houseStyle(code) {
  return swapPictures(code)
    .replace(/(?<![\w-])((?:[\w-]+:)*(?:bg|text|border|ring|fill|stroke|outline|decoration))-primary-(?:blue|red|orange)(?![\w-])/g, "$1-primary")
    .replace(/(?<![\w-])((?:[\w-]+:)*(?:bg|text|border|ring|fill|stroke|outline|decoration))-primary-pink(?![\w-])/g, "$1-brand-2")
    .replace(/(?<![\w-])font-(?:overused-grotesk|cotham|calendas|satoshi)(?![\w-])/g, "font-sans")
    .replace(/(?<![\w-])font-(?:azeret-mono|tiny5|VT323|fira-mono)(?![\w-])/g, "font-mono")
    .replace(/ shadow-(?:sm|md|lg|xl|2xl)(?![\w-])/g, "");
}

function importsOf(code) {
  return [...code.matchAll(/(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)(["'])([^"']+)\1/g)].map((m) => m[2]);
}

export default {
  id: "fancy",
  prefix: "fancy",
  name: "Fancy Components",
  homepage: HOME,
  registryUrl: `${REPO}/tree/${SHA}/src/fancy`,
  updatedAt: "2026-12-07",
  licence: {
    spdx: "MIT",
    copyright: "Copyright (c) 2024 Daniel Petho",
    url: `${REPO}/blob/${SHA}/LICENSE`,
    thirdParty: [
      `- Source: ${HOME}, the Fancy Components library (repository ${REPO}, commit ${SHA}: src/fancy/components and the demos in src/fancy/examples). The library has no paid tier.`,
      "- Licence: MIT, LICENSE file of the repository (« Copyright (c) 2024 Daniel Petho »).",
      "- Used in: `registry/dahomey/fancy/`, installed into `components/dahomey/fancy/`; each item with the demo fancycomponents.dev shows for it (`examples/…`), which is also the site's preview.",
      "- Changes: Dahomey paths and colour tokens, the page fonts (Geist, Geist Mono) instead of the site's display fonts, no drop shadows, `uuid` replaced by React's `useId`; demos with French sample copy, Dahomey photos and video instead of stock pictures, no smooth-scroll library (native scroll).",
      "",
      "```",
      "MIT License",
      "",
      "Copyright (c) 2024 Daniel Petho",
      "",
      'Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:',
      "",
      "The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.",
      "",
      'THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.',
      "```",
    ].join("\n"),
  },
  scheme: "light",
  page: {
    route: "fancy",
    title: "Fancy Components",
    section: "animations",
    icon: "fancy",
    lead: "des composants animés pour sites créatifs : textes qui se découpent, respirent ou suivent un tracé, effets au survol, traînée de pixels, ligne élastique, photos à déplacer et cube en CSS. Chaque élément s'installe avec la démo de fancycomponents.dev.",
  },
  preview: {
    size: "lg",
    interactive: true,
    frame: [720, 480],
  },
  categories: curation.categories,
  category: (item) => curation.include[item.name].category,
  rel: (file) => relOf(file.path),
  title: (item) => curation.include[item.name]?.fr[0] ?? item.name,
  describe: (d) => d,

  skip(entry) {
    if (curation.include[entry.name]) return null;
    return curation.duplicates[entry.name] ?? curation.excluded[entry.name] ?? "not curated";
  },

  async loadIndex() {
    const tree = JSON.parse(await fetchText(`https://api.github.com/repos/danielpetho/fancy/git/trees/${SHA}?recursive=1`, cache));
    const inRepo = new Set(tree.tree.filter((t) => t.type === "blob" && t.path.startsWith("src/")).map((t) => t.path.slice(4)));
    const read = async (path) => {
      const rel = relOf(path);
      let content = await fetchText(`${RAW}/${path}`, cache);
      content = applyList(content, DEMO_PATCHES[rel], rel);
      content = applyList(content, FILE_PATCHES[rel], rel);
      return { path, rel, type: path.startsWith("hooks/") ? "registry:hook" : path.startsWith("utils/") ? "registry:lib" : "registry:ui", content: houseStyle(content) };
    };
    const resolve = (spec, from) => {
      const base = spec.startsWith("@/") ? spec.slice(2) : spec.startsWith(".") ? posix.normalize(posix.join(posix.dirname(from), spec)) : null;
      if (!base || base === "lib/utils" || base.startsWith("components/ui/")) return null;
      return [base, `${base}.tsx`, `${base}.ts`].find((p) => inRepo.has(p)) ?? null;
    };
    const components = [...inRepo].filter((p) => /^fancy\/components\/[\w-]+\/[\w-]+\.tsx$/.test(p));
    const items = [];
    for (const path of components) {
      const name = posix.basename(path, ".tsx");
      const spec = curation.include[name];
      if (!spec) {
        items.push({ name, title: name, type: "registry:ui", files: [] });
        continue;
      }
      const demoPath = `fancy/examples/${spec.path.split("/")[0]}/${spec.demo ?? `${name}-demo`}.tsx`;
      if (!inRepo.has(demoPath)) throw new Error(`fancy: no demo ${demoPath}`);
      const files = [];
      const queue = [path, demoPath];
      const seen = new Set();
      const packages = new Set();
      const registryDependencies = new Set();
      while (queue.length) {
        const p = queue.shift();
        if (seen.has(p)) continue;
        seen.add(p);
        const file = await read(p);
        files.push(file);
        for (const s of importsOf(file.content)) {
          if (s === "@/components/ui/button") registryDependencies.add("button");
          const hit = resolve(s, p);
          if (hit) queue.push(hit);
          else if (!s.startsWith("@/") && !s.startsWith(".") && s !== "react" && s !== "react-dom" && !s.startsWith("next/")) packages.add(s.startsWith("@") ? s.split("/").slice(0, 2).join("/") : s.split("/")[0]);
        }
      }
      items.push({
        name,
        title: spec.fr[0],
        description: spec.fr[1],
        type: "registry:ui",
        dependencies: [...packages].sort(),
        ...(registryDependencies.size ? { registryDependencies: [...registryDependencies] } : {}),
        demoPath,
        files: files.map(({ path: p, type, content }) => ({ path: p, type, content })),
      });
    }
    return { items };
  },

  async demo(item) {
    const spec = `@/${item.demoPath.replace(/\.tsx$/, "")}`;
    return `import Demo from "${spec}";\n\nexport default function Preview() {\n  return (\n    <div className="absolute inset-0 flex items-center justify-center">\n      <Demo />\n    </div>\n  );\n}\n`;
  },

  reportNotes: [
    `Read from the repository ${REPO} at commit ${SHA}: each component (src/fancy/components) with the demo the site shows for it (src/fancy/examples) and the hooks they use.`,
    "Not a shadcn registry in the repository: the index is built from the components folder. Components Dahomey already lists elsewhere are left out as duplicates (see fancy.curation.json).",
  ],
};
