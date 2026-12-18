// DavinciUI (https://www.davinciui.com/experience/components): interactive React components by Manthan
// Sorkhade, from the repository github.com/sorkhademanthan/davinciui (the shadcn registry it builds,
// apps/web/public/r), pinned below. Licence: MIT (« Copyright (c) 2026 Manthan Sorkhade »).
//
// - Only the components Dahomey does not already list are taken (davinciui.curation.json: `include`);
//   every other one has a reason (`duplicates`, `excluded`). The primitives (button, input, dialog…) are
//   Dahomey's own components already.
// - « Premium Components » is only a category name on davinciui.com (the whole repository is MIT, there is
//   no paid tier): its items are curated one by one like the others (second pass, 8 Dec 2026).
// - Preloaders take a `lockScroll` prop (or use their own) so a preview never locks the page; their previews
//   replay inside their frame (demos/davinciui/_kit/preloader-stage.tsx).
// - Each item installs alone; the site's preview is the usage the DavinciUI docs give for it
//   (demos/davinciui/<slug>.tsx), with French copy and Dahomey media.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { fetchText } from "../lib/fetch.mjs";

const SHA = "e23a2a1cf864afa6e259ab5c677312ecd7c1d519";
const REPO = "https://github.com/sorkhademanthan/davinciui";
const RAW = `https://raw.githubusercontent.com/sorkhademanthan/davinciui/${SHA}/apps/web`;
const HOME = "https://www.davinciui.com";
const here = dirname(fileURLToPath(import.meta.url));
const cache = join(here, "../.cache/davinciui/text");
const curation = JSON.parse(readFileSync(join(here, "davinciui.curation.json"), "utf8"));

const PRIMITIVE_CATEGORIES = new Set(["Actions", "Forms", "Feedback", "Navigation", "Overlays", "Data Display", "Layout"]);

/** House style, per component: [search, replace] on the source file (a stale one stops the import). */
const PATCHES = {
  "nudge-button": [
    ['outer: "#1F44E5",\n  middle: "#E23A1D",\n  inner: "#F5A301",\n  reveal: "#FFFFFF",', 'outer: "var(--primary)",\n  middle: "var(--brand-2)",\n  inner: "var(--brand-3)",\n  reveal: "var(--background)",'],
    ['children = "BUY NUDGE"', 'children = "Essayer"'],
    [/\s*box-shadow: 0 1px 2px rgba\(20, 18, 8, 0\.06\);/, ""],
    ['{ backgroundColor: "#F1EEE2" }', '{ backgroundColor: "var(--surface-2)" }'],
    ["border: 1px solid #E6E1D4;", "border: 1px solid var(--surface-3);"],
  ],
  "geometric-trail-cursor": [],
  // The page scroll lock becomes optional (on by default): a preview in a card must not freeze the page.
  "staircase-preloader": [
    ["  /** Fires once the exit reveal finishes and the overlay unmounts. */\n  onComplete?: () => void;", "  /** Fires once the exit reveal finishes and the overlay unmounts. */\n  onComplete?: () => void;\n  /** Lock the page scroll while the curtain is up. Defaults to true. */\n  lockScroll?: boolean;"],
    ["  zIndex = 9999,\n  className,", "  zIndex = 9999,\n  lockScroll = true,\n  className,"],
    ["  const locked = phase !== \"finished\";", "  const locked = lockScroll && phase !== \"finished\";"],
    ['text = "DAVINCIUI",', 'text = "LAGUNE",'],
  ],
  "geometric-preloader": [
    ["  onComplete?: () => void;", "  onComplete?: () => void;\n  /** Lock the page scroll while the overlay is up. Defaults to true. */\n  lockScroll?: boolean;"],
    ["  zIndex = 9999,", "  zIndex = 9999,\n  lockScroll = true,"],
    ["  React.useEffect(() => {\n    if (phase === \"finished\") return;\n    const root = document.documentElement;", "  React.useEffect(() => {\n    if (!lockScroll || phase === \"finished\") return;\n    const root = document.documentElement;"],
    ["      body.style.touchAction = prevTouch;\n    };\n  }, [phase]);", "      body.style.touchAction = prevTouch;\n    };\n  }, [phase, lockScroll]);"],
  ],
  "pixel-preloader": [
    ["  onComplete?: () => void;", "  onComplete?: () => void;\n  /** Lock the page scroll while the overlay is up. Defaults to true. */\n  lockScroll?: boolean;"],
    ["  zIndex = 9999,", "  zIndex = 9999,\n  lockScroll = true,"],
    ["  React.useEffect(() => {\n    if (phase === \"finished\") return;\n    const root = document.documentElement;", "  React.useEffect(() => {\n    if (!lockScroll || phase === \"finished\") return;\n    const root = document.documentElement;"],
    ["      body.style.touchAction = previousBodyTouchAction;\n    };\n  }, [phase]);", "      body.style.touchAction = previousBodyTouchAction;\n    };\n  }, [phase, lockScroll]);"],
  ],
  // No red glow behind the title: the atmospheric radial gradient is dropped.
  "cinematic-panel-preloader": [
    ['text = "DAVINCIUI",', 'text = "LAGUNE",'],
    ['defaultValue: "DAVINCIUI",', 'defaultValue: "LAGUNE",'],
    [/\s*\{\/\* Atmospheric deep-red center illumination \*\/\}\s*<div\s*ref=\{glowRef\}[\s\S]*?\/>/, ""],
  ],
  "masked-arc-preloader": [['brandName = "DaVinci UI",', 'brandName = "Lagune",']],
  "pixel-wipe-carousel": [
    ['label = "ACME",', 'label = "LAGUNE",'],
    ['caption = "for SYSTEM MAGAZINE",', 'caption = "pour la revue Atelier",'],
  ],
  // No vignette over the photos.
  "lens-drift-grid": [
    [/\s*<div\s*className=\{cn\(\s*"pointer-events-none absolute inset-0 z-50",[\s\S]*?\)\}\s*\/>/, ""],
  ],
  // A neutral contact shadow, not a warm coloured one.
  "tilt-flip-polaroid": [
    ["[--tfp-shadow:0_8px_24px_rgba(80,40,50,0.22),0_1px_3px_rgba(0,0,0,0.12)]", "[--tfp-shadow:0_1px_3px_rgba(0,0,0,0.12)]"],
    ["dark:[--tfp-shadow:0_10px_30px_rgba(0,0,0,0.55),0_1px_3px_rgba(0,0,0,0.4)]", "dark:[--tfp-shadow:0_1px_3px_rgba(0,0,0,0.4)]"],
  ],
};

/** motion's own package: the same API as framer-motion, already on the site. */
const toMotion = (code) => code.replace(/from (["'])framer-motion\1/g, 'from "motion/react"');

/** Metadata of every component (title, category), read from the site's registry index: no component code. */
function parseIndex(ts) {
  const out = new Map();
  const parts = ts.split(/\n  "?([\w-]+)"?: \{/);
  for (let i = 1; i < parts.length; i += 2) {
    const body = parts[i + 1].split(/\n  \},?\n/)[0];
    const category = body.match(/category: "([^"]+)"/)?.[1];
    const extra = [...(body.match(/extraCategories: \[([^\]]*)\]/)?.[1] ?? "").matchAll(/"([^"]+)"/g)].map((x) => x[1]);
    out.set(parts[i], { category, extra });
  }
  return out;
}

export default {
  id: "davinciui",
  prefix: "davinci",
  name: "DavinciUI",
  homepage: HOME,
  registryUrl: `${RAW}/public/r/registry.json`,
  updatedAt: "2026-12-07",
  licence: {
    spdx: "MIT",
    copyright: "Copyright (c) 2026 Manthan Sorkhade",
    url: `${REPO}/blob/${SHA}/LICENSE`,
    thirdParty: [
      `- Source: ${HOME}, the DavinciUI component library (repository ${REPO}, commit ${SHA}: the shadcn registry in apps/web/public/r). « Premium Components » is only a category name there: the whole repository is MIT.`,
      "- Licence: MIT, LICENSE file of the repository (« Copyright (c) 2026 Manthan Sorkhade »).",
      "- Used in: `registry/dahomey/davinciui/`, installed into `components/dahomey/davinciui/`; previews in `components/imported/demos/davinciui/` (site previews only), from the usage the DavinciUI docs give.",
      "- Changes: Dahomey paths and colour tokens, no drop shadows, motion instead of framer-motion, an optional page scroll lock on the preloaders, no glow or vignette, the glass dock's gradient scenes flattened; French sample copy and Dahomey photos and video in the previews.",
      "",
      "```",
      "MIT License",
      "",
      "Copyright (c) 2026 Manthan Sorkhade",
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
  // Canvas and WebGL pieces draw with the colours the preview passes (Dahomey's, read live).
  acknowledged: { "canvas colours": true },
  page: {
    route: "davinciui",
    title: "DavinciUI",
    section: "animations",
    icon: "davinciui",
    lead: "des effets interactifs soignés : vidéo dans les lettres, bouton à anneaux, photo froissée, traînée de polygones, écrans de préchargement qui se rejouent, galeries de photos en 3D et un dock en verre. Les primitives et les composants déjà présents ailleurs ne sont pas repris.",
  },
  preview: {
    size: "lg",
    interactive: true,
    frame: [720, 480],
    categoryFrame: { prechargements: [720, 450], galeries: [960, 560], verre: [720, 450] },
  },
  categories: curation.categories,
  category: (item) => curation.include[item.name].category,
  rel: (file) => file.path.replace(/^components\/ui\//, ""),
  title: (item) => curation.include[item.name]?.fr[0] ?? item.name,
  describe: (d) => d,

  // After the theme mapping: what is still decorative goes (blur under opaque chips and the lightbox, the glass
  // dock's gradient scenes and its vignette). The glass of the dock itself stays: it is filed under « Verre ».
  transformFile(code, { item }) {
    const fixes = {
      "glass-scene-dock": [
        [/(\n\s+)(background|darkBackground):\n\s+"(?:radial|linear)-gradient\([^"]*",/g, (m, ws, key) => `${ws}${key}: "var(--surface-${key === "background" ? 2 : 3})",`],
        [/\/\* soft legibility veil[^*]*\*\/\n\.gsd-veil \{[^}]*\}\n\.dark \.gsd-veil \{[^}]*\}\n/, ""],
      ],
      // Sizes from the layout box: a scaled parent (a preview, a zoomed card) must not shrink the canvas.
      "pixel-wipe-carousel": [
        [/ backdrop-blur-sm/g, ""],
        ["      width = Math.max(1, rect.width);\n      height = Math.max(1, rect.height);", "      width = Math.max(1, host.offsetWidth || rect.width);\n      height = Math.max(1, host.offsetHeight || rect.height);"],
      ],
      "lens-drift-grid": [["      viewWidth = Math.max(1, rect.width);\n      viewHeight = Math.max(1, rect.height);", "      viewWidth = Math.max(1, root.offsetWidth || rect.width);\n      viewHeight = Math.max(1, root.offsetHeight || rect.height);"]],
      "cms-media-bento": [[" backdrop-blur-[8px]", ""]],
    }[item?.name];
    let out = code;
    for (const [from, to] of fixes ?? []) {
      const hit = typeof from === "string" ? out.includes(from) : new RegExp(from.source, from.flags.replace("g", "")).test(out);
      if (!hit) throw new Error(`davinciui: fix for ${item.name} no longer applies: ${String(from).slice(0, 60)}`);
      out = typeof from === "string" ? out.split(from).join(to) : out.replace(from, to);
    }
    return out;
  },

  skip(entry) {
    if (curation.include[entry.name]) return null;
    if (curation.duplicates[entry.name]) return curation.duplicates[entry.name];
    if (curation.excluded[entry.name]) return curation.excluded[entry.name];
    if (entry.primitive) return "primitive d'interface : doublon d'un composant Dahomey";
    if (entry.unlisted) return "absent du catalogue de davinciui.com (registre seulement)";
    return "not curated";
  },

  async loadIndex() {
    const registry = JSON.parse(await fetchText(`${RAW}/public/r/registry.json`, cache));
    const meta = parseIndex(await fetchText(`${RAW}/registry/index.ts`, cache));
    const items = [];
    for (const entry of registry.items) {
      const m = meta.get(entry.name);
      const premium = Boolean(m && (m.category === "Premium Components" || m.extra.includes("Premium Components")));
      const primitive = Boolean(m && PRIMITIVE_CATEGORIES.has(m.category));
      if (!curation.include[entry.name]) {
        items.push({ name: entry.name, type: entry.type, premium, primitive, unlisted: !m, files: [] });
        continue;
      }
      const item = JSON.parse(await fetchText(`${RAW}/public/r/${entry.name}.json`, cache));
      const spec = curation.include[entry.name];
      let list = PATCHES[entry.name] ?? [];
      // Two preloaders ship an older copy of themselves (preloader-pro-v4/-v5.tsx) beside their own file: only theirs.
      const own = item.files.filter((f) => f.path.endsWith(`/${entry.name}.tsx`));
      const files = (item.files.length > 1 && own.length === 1 ? own : item.files).map((f) => {
        let content = toMotion(f.content);
        for (const [from, to] of list) {
          const hit = typeof from === "string" ? content.includes(from) : from.test(content);
          if (!hit) throw new Error(`davinciui: patch for ${entry.name} no longer applies: ${String(from).slice(0, 80)}`);
          content = typeof from === "string" ? content.split(from).join(to) : content.replace(from, to);
        }
        list = [];
        return { path: f.path, type: "registry:ui", content };
      });
      items.push({
        name: entry.name,
        title: spec.fr[0],
        description: spec.fr[1],
        type: "registry:ui",
        // What the files import, whatever the source's entry declares (some omit framer-motion or lucide-react).
        dependencies: [
          ...new Set([
            ...(item.dependencies ?? []).map((d) => (d === "framer-motion" ? "motion" : d)),
            ...["motion", "lucide-react", "three"].filter((pkg) => files.some((f) => new RegExp(`from ["']${pkg}(/[^"']*)?["']`).test(f.content))),
          ]),
        ],
        registryDependencies: item.registryDependencies ?? [],
        files,
      });
    }
    return { items };
  },

  // The demos are the docs' usage, written once in demos/davinciui/<slug>.tsx (French copy, Dahomey media).
  demo: async () => null,
  // The frame the preloaders replay in, shared by their demos.
  demoFiles: async () => ({ "preloader-stage.tsx": readFileSync(join(here, "../demos/davinciui/_kit/preloader-stage.tsx"), "utf8") }),

  reportNotes: [
    `Read from the repository ${REPO} at commit ${SHA}: the registry index (apps/web/public/r/registry.json), the component metadata (apps/web/registry/index.ts, titles and categories only) and the files of the curated items.`,
    "Second pass (8 Dec 2026): « Premium Components » items curated one by one (the repository is MIT throughout). The primitives (Actions, Forms, Feedback, Navigation, Overlays, Data Display, Layout) duplicate Dahomey's own components.",
  ],
};
