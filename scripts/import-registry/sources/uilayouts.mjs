// UI Layouts: 331 registry items (257 components, 74 section blocks). Each demo item installs its
// component with it, so a component alone is left out when one of its demos ships it. Code credited
// to another library (the « external » folder, Cruip, dub.co, vaul, a gist, iphone-duo) is left out,
// and so is anything that needs ui-layouts' own pictures (served from its site, not licensed here).

import { stockVideo, swapPictures } from "../lib/demo-media.mjs";

/** First matching rule wins, on the demo file's folder. */
const RULES = [
  ["sections", /^blocks\//],
  ["boutons", /\/(button|liquid-gradient)\//],
  ["cartes", /\/(card|spotlight-cards|blurvignette|liquid-glass)\//],
  ["carrousels", /\/(carousel|framer|marquee|text-marque)\//],
  ["formulaires", /\/(form|password|slider|tags-input|file-upload|datetime-picker|phone-number|color-picker|motion-number)\//],
  ["fenetres", /\/(modal|gallery-modal|linear-modal|drawer)\//],
  ["navigation", /\/(tabs|accordion|footers)\//],
  ["masques", /\/(clip-path|image-reveal|mousetrail)\//],
  ["defilement", /\/(scroll-animation|timeline-animation|text-animation|text-randomized|swapy|drag|grid)\//],
];

/** Shared parts (ui, website, hooks, lib) are not what an item shows; its demo or block is. */
const isPart = (path) => /(^|\/)(components\/ui|components\/website|hooks|lib)\//.test(path.replace(/^\.\//, ""));
/** Items whose second demo file is the one they show (the first is a demo they build on). */
const SHOW_LAST = ["image-mousetrail-without-component"];
const showFile = (item) => {
  const shown = item.files.filter((f) => !isPart(f.path) && /\.tsx$/.test(f.path));
  return SHOW_LAST.includes(item.name) ? shown.at(-1) : shown[0];
};

// Paths: components/ui/x → ui/x, components/website/… → website/…, the blocks package → blocks/…, registry/components/… → demos/….
function rel(file) {
  const p = file.path.replace(/^\.\//, "").replace(/^(\.\.\/)+packages\/blocks\/src\//, "blocks/");
  return p.replace(/^components\//, "").replace(/^registry\/components\//, "demos/");
}

const CREDITED = {
  "creative-hover-card": "adapted from Cruip tutorials (cruip-tutorials.vercel.app)",
  "gradient-border": "adapted from Cruip tutorials (cruip-tutorials.vercel.app)",
  "spotlight-card-cruip": "credited to Cruip",
  "nested-vaul-drawer": "credited to vaul (Emil Kowalski)",
  framerhorizontalscroll: "adapted from a gist by coleturner",
  "unsplash-grid": "credited to « tom is loading »",
  "iphone-duo": "adapted from chuspeeism/iphone-duo (jadon7), with its own assets",
};

let index = null;

/** Titles: the registry's own when it has one, else the name in words (btn-hover-top-flip → « Btn hover top flip »). */
const words = (name) => {
  const w = name.replace(/([a-z])([A-Z0-9])/g, "$1 $2").replace(/[-_]+/g, " ").toLowerCase().trim();
  return w[0].toUpperCase() + w.slice(1);
};

export default {
  id: "uilayouts",
  prefix: "layouts",
  name: "UI Layouts",
  homepage: "https://www.ui-layouts.com",
  registryUrl: "https://www.ui-layouts.com/r/registry.json",
  itemUrl: (name) => `https://www.ui-layouts.com/r/${name}.json`,
  namespace: "@ui-layouts",
  sourceUrls: ["https://www.ui-layouts.com/r/"],
  licence: {
    spdx: "MIT",
    copyright: "Copyright (c) 2024 UI LAYOUT",
    url: "https://github.com/ui-layouts/uilayouts",
    thirdParty: [
      "- Source: https://www.ui-layouts.com (registry https://www.ui-layouts.com/r, repository https://github.com/ui-layouts/uilayouts).",
      "- Licence: MIT, LICENSE file of the repository (« MIT License  Copyright (c) 2024 UI LAYOUT »). The Pro blocks are not in the public registry and are not used. Components credited to another library and the site's own pictures are left out.",
      "- Used in: `registry/dahomey/uilayouts/`, installed into `components/dahomey/uilayouts/`; previews in `components/imported/demos/uilayouts/` (site previews only).",
      "- Changes: Dahomey paths and colour tokens.",
      "",
      "MIT License. Copyright (c) 2024 UI LAYOUT. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the \"Software\"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED \"AS IS\", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.",
    ].join("\n"),
  },
  scheme: "light",
  page: {
    route: "ui-layouts",
    title: "UI Layouts",
    section: "composants",
    icon: "uilayouts",
    lead: "composants animés et sections de page : boutons, cartes, carrousels, formulaires, fenêtres, masques et défilement, puis héros, tarifs, FAQ, équipes et pieds de page. Chaque composant s'installe avec sa démo.",
  },
  // Buttons, fields and tabs lay out at a fixed width; pictures, carousels and windows fill a frame.
  preview: {
    size: "md",
    interactive: true,
    width: 420,
    categorySize: { sections: "lg" },
    categoryFrame: { sections: [1280, 800], cartes: [720, 480], carrousels: [720, 480], fenetres: [720, 480], masques: [720, 480], defilement: [720, 480], divers: [720, 480] },
  },
  categories: {
    boutons: "Boutons",
    cartes: "Cartes",
    carrousels: "Carrousels et défilants",
    formulaires: "Formulaires",
    fenetres: "Fenêtres et tiroirs",
    navigation: "Onglets et accordéons",
    masques: "Masques et images",
    defilement: "Défilement et mise en page",
    divers: "Divers",
    sections: "Sections",
  },
  category(item) {
    const file = showFile(item);
    const path = file ? rel(file) : "";
    for (const [id, re] of RULES) if (re.test(path)) return id;
    return "divers";
  },
  rel,
  title: (item) => (item.title && item.title !== item.name ? item.title : words(item.name)),
  // Stock photos (Unsplash, Pexels, Cloudinary…) give way to Dahomey's own renders.
  // The author's own social links in sample content point nowhere.
  transformSource: (code) =>
    swapPictures(code).replace(/rgb\(\d+_\d+_\d+\)/g, "var(--primary)").replace(/https:\/\/(?:x\.com\/naymur_dev|www\.youtube\.com\/naymurweb)/g, "#"),
  onIndex(i) {
    index = i;
  },
  skip(entry) {
    const paths = entry.files.map((f) => (typeof f === "string" ? f : f.path));
    if (paths.some((p) => /registry\/components\/external\//.test(p))) return "credited to another library (ui-layouts' « external » folder)";
    const credit = Object.entries(CREDITED).find(([key]) => entry.name.includes(key));
    if (credit) return `credited to another library: ${credit[1]}`;
    if (paths.some((p) => /^\.?\/?(public|scripts)\//.test(p))) return "ships ui-layouts' own pictures";
    // A component alone, when one of its demos installs it: the demo is the entry.
    if (paths.every(isPart)) {
      const demos = index.items.filter((o) => o !== entry && paths.every((p) => o.files.some((f) => f.path === p)) && o.files.some((f) => !isPart(f.path)));
      return demos.length ? "the component alone: it installs with each of its demos" : "a shared part with nothing to show on its own";
    }
    return null;
  },
  prepare(item) {
    const video = item.files.map((f) => stockVideo(f.content ?? "")).find(Boolean);
    if (video) return `plays a stock video (${video.replace(/^https?:\/\/([^/]+).*/, "$1")}), with no free stand-in`;
    // An import of a file the item does not ship (some files are @ts-nocheck: the type check misses them).
    const shipped = item.files.map((f) => f.path.replace(/^\.\//, "").replace(/\.(tsx|ts)$/, ""));
    for (const file of item.files) {
      for (const [, spec] of (file.content ?? "").matchAll(/from\s+["'](@\/[^"']+)["']/g)) {
        if (spec !== "@/lib/utils" && !shipped.includes(spec.slice(2))) return `imports ${spec}, which the registry does not serve`;
      }
    }
    for (const file of item.files) {
      const local = file.content?.match(/["'`(](\/[\w\-./]+\.(?:png|jpe?g|webp|svg|gif|mp4|webm|avif))/);
      if (local) return `needs ui-layouts' own picture ${local[1]} (not shipped)`;
      if (/datetime-input/.test(file.path) && /Inspired By/.test(file.content)) return "credited to another library: inspired by Steven Tey's smart datetime picker (dub.co)";
    }
    return null;
  },
  // The preview is the item's own demo (or block), rendered as it is.
  async demo(item) {
    const file = showFile(item);
    if (!file) return null;
    const spec = `../${rel(file).replace(/\.tsx?$/, "")}`;
    if (/export\s+default\b/.test(file.content)) return `import Shown from "${spec}";\n\nexport default Shown;\n`;
    const name = file.content.match(/export\s+(?:const|function)\s+([A-Z](?=\w*[a-z])\w*)/)?.[1];
    return name ? `import { ${name} } from "${spec}";\n\nexport default ${name};\n` : null;
  },
  demoOnly: true,
  reportNotes: [
    "Every ui-layouts item is a demo that installs its component, or a section block. A bare component entry is left out when a demo ships it: install the demo, keep the component.",
    "Credits were read in every file: the « external » folder (code ui-layouts credits to other libraries), Cruip, dub.co, vaul, a gist and iphone-duo are left out.",
    "Items that read ui-layouts' own pictures (served from its site, outside the MIT code) are left out. Stock photos (Unsplash, Pexels, Cloudinary, Freepik, Wikimedia) are replaced by Dahomey's own 3D renders and bots, composed as WebP in `public/demo-media/render-*.webp`; an installed demo points at `/demo-media/…`, so a project brings its own pictures there. Items that play a stock video are left out.",
    "Liquid glass items are left out: glassmorphism is outside the house style, and it is the whole of what they do.",
    "Components needing npm packages the site does not carry (embla-carousel, swapy, cobe, vaul, react-day-picker, @react-three, sonner, react-dropzone…) fail the type check and are left out rather than adding dependencies for them.",
  ],
  exclude: {
    "bg-blocks-one": "barely visible at rest: a grid of near-black squares",
    flipcountdown: "illegible digits (light ink on light cards)",
    "special-offer": "a sales banner on a loud gradient",
    "drag-items": "sample cards promote the author (« Follow me on X », « Star the repo »)",
    "timeline-animation-default": "plays on scroll only: an empty pane in a preview",
    "scroll-animation-default": "plays on scroll only: an empty pane in a preview",
    "scroll-animation-repeat": "plays on scroll only: an empty pane in a preview",
    "scroll-animation-text": "plays on scroll only: an empty pane in a preview",
    "text-scroll-animation": "plays on scroll only: cropped in a preview",
    "sticky-hero-scroll": "plays on scroll only: renders broken in a preview",
    conditionGrid: "filler labels over a plain image grid",
    normalGrid: "filler labels over a plain image grid",
    "image-mousetrail-small": "a flat black panel with an emoji headline",
    "default-marquee": "filler testimonials on glowing blue gradient cards",
    "verticle-marquee": "filler testimonials on glowing blue gradient cards",
    infintyband: "a band of brand logos (X, YouTube, GitHub): trademarks",
    productcard4: "sample copy uses brand names (Nike)",
    productcard5: "sample copy uses brand names (Air Jordan)",
    hovercard3: "the author's own name and title as sample copy, on a red gradient",
    "team-classic": "plays on scroll only: an empty pane in a preview",
    "team-expert": "plays on scroll only: an empty pane in a preview",
    "stats-banner": "plays on scroll only: an empty pane in a preview",
    "spotlight-testimonial": "plays on scroll only: an empty pane in a preview",
    "portfolio-experience": "plays on scroll only: an empty pane in a preview",
    "team-synth": "a large purple gradient and an empty grid",
    "team-vr": "a large pink gradient and an empty grid",
    "stats-section": "a large purple gradient behind filler copy",
    "hero-share-app": "a full red gradient hero",
    "work-experience": "sample copy uses real company names and logos (OpenAI, Stripe, Airbnb)",
    "footer-bold": "carries the UI-Layouts wordmark",
    "footer-simple": "carries the UI-Layouts name",
    "footer-privilege": "carries the author's credit and a made-up brand",
    "demo-spotlight-card2": "credited to Build UI (buildui.com/recipes/spotlight)",
    "demo-spotlight-card3": "credited to Build UI (buildui.com/recipes/spotlight)",
    "demo-spotlight-card4": "credited to Build UI (buildui.com/recipes/spotlight)",
    "buyme-acoffee": "a « Buy me a coffee » widget for ui-layouts itself",
    "logos-marquee": "a marquee of brand logos (Apple, Google, Facebook): trademarks, not ours to show",
    "team-troops": "the same block as team-synth (one file, two names)",
    "liquid-glass-weather": "glassmorphism, the whole point of the item (outside the house style)",
    "liquid-glass-mobile-icons": "glassmorphism, the whole point of the item (outside the house style)",
    "liquid-glass-sidebar-menu": "glassmorphism, the whole point of the item (outside the house style)",
  },
};
