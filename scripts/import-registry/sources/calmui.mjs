// Calm UI (https://calmui.dev): the free shadcn registry (https://calmui.dev/r/registry.json,
// 373 items: 200 component variants, 169 page blocks, 4 patterns).
//
// - Licence: MIT, LICENSE of the repository github.com/akash3444/shadcn-ui-blocks
//   (« MIT License  Copyright 2025 Calm UI »), pinned below. Calm UI Pro (paid) is never read.
//   The website's own footer (« © 2026 Calm UI. All rights reserved. ») covers the site, not the code.
// - Each item is read from the registry (https://calmui.dev/r/<name>.json: its files). Its shadcn
//   primitives come from the repository at the pinned commit (src/registry/bases/base/ui/), Base UI
//   flavour. Those Dahomey ships with the same API (button, badge, card…) are Dahomey's own,
//   installed by absolute URL; the others travel with the items that use them, in `primitives/`.
// - Four items (dot pattern, particles, animated grid pattern, marquee) are
//   Magic UI's components (MIT, « Copyright (c) Magic UI »), copied by Calm UI:
//   they stay installable for the blocks that use them, credited, and are not listed on their own.
import { readFileSync } from "node:fs";
import { dirname, join, posix } from "node:path";
import { fileURLToPath } from "node:url";
import { fetchText } from "../lib/fetch.mjs";
import { flattenGradients, flattenSvgGradients, keepNeutrals, mapShapes } from "./beui.mjs";
import { mapTheme } from "../lib/theme.mjs";
import { ROSETTE_KIT, rosettes } from "../lib/rosette.mjs";

const SHA = "cfc61718460b3a0f321745b7430ec570d6c74ba0";
const REPO = "https://github.com/akash3444/shadcn-ui-blocks";
const RAW = `https://raw.githubusercontent.com/akash3444/shadcn-ui-blocks/${SHA}`;
const SITE = "https://calmui.dev/r";
const here = dirname(fileURLToPath(import.meta.url));
const cache = join(here, "../.cache/calmui/text");
const curation = JSON.parse(readFileSync(join(here, "calmui.curation.json"), "utf8"));

/** shadcn primitives Dahomey ships with the Base UI API Calm UI's items are written against. */
export const EQUIVALENTS = ["button", "badge", "card", "input", "textarea", "label", "kbd", "accordion", "avatar", "checkbox", "radio-group", "switch", "table", "tabs", "tooltip", "select", "dialog"].filter((n) => !(curation.shipInstead ?? []).includes(n));

/** Calm UI's registry:ui items: Magic UI's patterns and marquee. */
const REGISTRY_UI = ["dot-pattern", "particles", "animated-grid-pattern", "marquee"];
/** Magic UI's components, as Calm UI copies them. */
const MAGIC_UI = ["dot-pattern", "particles", "animated-grid-pattern", "marquee", "border-beam"];

// ------------------------------------------------------------------ categories

/** The prefix of an item (hero-04 → hero). */
const family = (name) => name.replace(/-\d+$/, "");

const BLOCKS = {
  heros: ["hero"],
  fonctionnalites: ["features"],
  tarifs: ["pricing"],
  temoignages: ["testimonials"],
  equipe: ["team"],
  faq: ["faq"],
  chiffres: ["stats"],
  logos: ["logo-cloud"],
  "appels-action": ["cta", "banner"],
  navigation: ["navbar"],
  "pieds-de-page": ["footer"],
  blog: ["blog"],
  contact: ["contact"],
  connexion: ["login", "signup", "verification"],
  erreurs: ["not-found", "empty-state"],
  chronologies: ["timeline", "changelog"],
  integrations: ["integrations"],
  code: ["code-block"],
  raccourcis: ["keyboard-shortcuts"],
  comptes: ["profile", "members", "invite-member"],
  parcours: ["setup-guide", "order-confirmation"],
  carrousels: ["carousel-block"],
};
const COMPONENTS = {
  boutons: ["button"],
  badges: ["badge"],
  avatars: ["avatar"],
  cartes: ["card"],
  alertes: ["alert", "alert-dialog"],
  accordeons: ["accordion", "collapsible"],
  saisie: ["input", "input-otp"],
  textes: ["textarea"],
  selects: ["select"],
  cases: ["checkbox"],
  radios: ["radio-group"],
  interrupteurs: ["switch"],
  curseurs: ["slider"],
  menus: ["dropdown-menu", "navigation-menu"],
  "fils-ariane": ["breadcrumb"],
  pagination: ["pagination"],
  onglets: ["tabs"],
  tableaux: ["table"],
  "etats-vides": ["empty"],
  elements: ["item"],
  touches: ["kbd"],
  progression: ["progress", "spinner"],
  separateurs: ["separator"],
  carrousels: ["carousel"],
  infobulles: ["tooltip"],
};
const BLOCK_OF = Object.fromEntries(Object.entries(BLOCKS).flatMap(([c, list]) => list.map((f) => [f, `blocs-${c}`])));
const COMPONENT_OF = Object.fromEntries(Object.entries(COMPONENTS).flatMap(([c, list]) => list.map((f) => [f, c])));

function categoryOf(item) {
  if (curation.category?.[item.name]) return curation.category[item.name];
  if (item.type === "registry:ui") return "backgrounds";
  const fam = family(item.name);
  if (item.type === "registry:block") return BLOCK_OF[fam] ?? "blocs-fonctionnalites";
  return COMPONENT_OF[fam] ?? "elements";
}

// ------------------------------------------------------------------ copy and pictures

/** Faces (random users, generated faces, GitHub avatars) become Dahomey's bot portraits; the same URL, the same bot. */
const BOTS = ["orb", "capsule", "cube", "android", "blob", "drone", "kinetic", "monitor"];
const FACE = /https?:\/\/(?:randomuser\.me|mockmind-api\.uifaces\.co|github\.com)\/[^"'`\s)]*/g;
/** Photos and fffuel's gradient pictures become Dahomey's 3D renders (lib/demo-media). */
const PHOTO = /https?:\/\/(?:images\.pexels\.com|cdn\.pixabay\.com|(?:www\.)?fffuel\.co\/images)\/[^"'`\s)]*/g;
const RENDERS = ["laptop", "smartphone", "camera", "headphones", "plant", "cup", "kora", "djembe", "calabash", "jar", "mask", "watch", "speaker", "bulb", "rocket", "trophy", "gift", "envelope", "padlock", "magnifier", "microphone", "controller", "mouse", "stool", "hut", "cowrie", "bell", "orb"];
function hash(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}
/** Blocks about people: their stock photos are portraits, so they become bot portraits too. */
const PEOPLE = /^(team|testimonials|members|profile|invite-member|avatar)-/;
export function swapMedia(code, { people = false } = {}) {
  if (people) code = code.replace(PHOTO, (u) => `/demo-media/avatars/bot-${BOTS[hash(u) % BOTS.length]}.webp`);
  return code
    // Calm UI's own pictures (public/images of the repository, MIT), copied to public/demo-media/calmui;
    // the phone mockup (a real handset's design) is a Dahomey render instead.
    .replace(/(["'`])\/images\/cta-mobile\.png\1/g, "$1/demo-media/render-smartphone.webp$1")
    .replace(/(["'`])\/images\/(plan-smarter-illustration|scalable-interface-illustration|ascii-art)\.png\1/g, "$1/demo-media/calmui/$2.webp$1")
    .replace(FACE, (u) => (u.includes("${") ? `/demo-media/avatars/bot-orb.webp` : `/demo-media/avatars/bot-${BOTS[hash(u) % BOTS.length]}.webp`))
    .replace(PHOTO, (u) => `/demo-media/render-${RENDERS[hash(u) % RENDERS.length]}.webp`);
}

/** Brand names and the library's own name in sample copy, made neutral (licence headers keep the author's copyright). */
export function neutral(code) {
  let out = code;
  for (const [from, to] of curation.neutral ?? []) out = out.split(from).join(to);
  return out;
}

/** lucide's former brand icons (social links) → neutral lucide icons, keeping each local name. */
const BRAND_ICONS = { Dribbble: "Palette", Github: "Code", GitHub: "Code", Twitter: "AtSign", Twitch: "Radio", Linkedin: "Briefcase", Facebook: "Users", Instagram: "Camera", Youtube: "Play", Figma: "PenTool", Slack: "Hash", Gitlab: "GitBranch", Codepen: "CodeXml" };
export function swapBrandIcons(code) {
  return code.replace(/import\s*\{([^}]*)\}\s*from\s*["']lucide-react["'];?/g, (whole, list) => {
    const specs = list.split(",").map((p) => p.trim()).filter(Boolean).map((p) => {
      const [name, alias] = p.split(/\s+as\s+/);
      const base = name.replace(/Icon$/, "");
      if (!BRAND_ICONS[base]) return p;
      const swap = `${BRAND_ICONS[base]}${name.endsWith("Icon") ? "Icon" : ""}`;
      return `${swap} as ${alias ?? name}`;
    });
    return `import { ${specs.join(", ")} } from "lucide-react";`;
  });
}

/** A number after « # » in copy (« Order #4821 ») is not a colour: hidden from the theme mapping. */
const hideNumbers = (code) => code.replace(/#(\d{3,8})(?![0-9a-zA-Z_-])/g, (whole, digits) => (/^0+$/.test(digits) ? whole : `HASHNUM${digits}HASHNUM`));
const showNumbers = (code) => code.replace(/HASHNUM(\d+)HASHNUM/g, "#$1");

/** House style on a Calm UI file: radii 6/8/12, no shadows, glows or glass, flat fills, Dahomey tokens. */
function themeFile(code, item, rel) {
  let out = mapShapes(code);
  if (!curation.keepGradients?.includes(item.name)) out = flattenSvgGradients(flattenGradients(out));
  out = keepNeutrals(hideNumbers(out), (c) => mapTheme(c, { scheme: "light", file: rel }));
  out = showNumbers(out);
  // An interface that only extends is the type alias the lint rules ask for.
  out = out.replace(/\binterface (\w+)(<[^>{]*>)?\s+extends\s+([^{]+?)\s*\{\s*\}/g, (_, name, params, base) => `type ${name}${params ?? ""} = ${base.split(/,(?![^<]*>)/).map((b) => b.trim()).join(" & ")};`);
  // A block is a section of the page that shows it, never its <main>.
  out = out.replace(/<main(?=[\s>])/g, "<section").replace(/<\/main>/g, "</section>");
  // `min-h-screen` blocks fill their preview frame, not the visitor's whole window.
  for (const [from, to] of curation.patches?.[item.name] ?? []) {
    if (!out.includes(from) && rel.startsWith("blocks/") && !rel.includes(`/${item.name}/`)) continue;
    out = out.split(from).join(to);
  }
  for (const [from, to] of curation.filePatches?.[rel] ?? []) {
    if (!out.includes(from)) throw new Error(`${rel}: file patch no longer applies (${from.slice(0, 60)}…)`);
    out = out.split(from).join(to);
  }
  return out;
}

// ------------------------------------------------------------------ files

/** The specifiers a file imports. */
function importsOf(code) {
  return [...code.matchAll(/(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)(["'])([^"']+)\1/g)].map((m) => m[2]);
}
/** The primitive a specifier names (`@/registry/ui/button`, `@/registry/bases/base/ui/button`, `@/components/magicui/marquee`), or null. */
const primitiveOf = (spec) => spec.match(/^@\/(?:registry\/bases\/base\/ui|registry\/ui|components\/ui|components\/magicui)\/([\w-]+)$/)?.[1] ?? null;
const packageOf = (spec) => (spec.startsWith("@") ? spec.split("/").slice(0, 2).join("/") : spec.split("/")[0]);

/** Paths in our folder: blocks/<name>/…, components/<family>/<name>.tsx, primitives/<name>.tsx. */
function rel(file) {
  const p = file.path;
  const block = p.match(/^src\/registry\/blocks\/base\/([\w-]+)\/(?:components\/)?(.+)$/);
  if (block) return `blocks/${block[1]}/${block[2]}`;
  const variant = p.match(/^src\/components\/customized\/([\w-]+)\/(.+)$/);
  if (variant) return `components/${variant[1]}/${variant[2]}`;
  const prim = p.match(/^src\/(?:registry\/bases\/base\/ui|components\/ui|components\/magicui)\/(.+)$/);
  if (prim) return `primitives/${prim[1]}`;
  if (p.startsWith("src/hooks/")) return `hooks/${p.slice("src/hooks/".length)}`;
  return p.replace(/^src\//, "");
}

const titleWords = (name) => name.replace(/-/g, " ").replace(/^\w/, (c) => c.toUpperCase());

// ------------------------------------------------------------------ the source

export default {
  id: "calmui",
  prefix: "calm",
  name: "Calm UI",
  homepage: "https://calmui.dev",
  registryUrl: `${SITE}/registry.json`,
  itemUrl: (name) => `${SITE}/${name}.json`,
  sourceUrls: [`${SITE}/`],
  updatedAt: "2026-12-04",
  licence: {
    spdx: "MIT",
    copyright: "Copyright 2025 Calm UI",
    url: `${REPO}/blob/${SHA}/LICENSE`,
    thirdParty: [
      `- Source: https://calmui.dev, the free Calm UI registry (https://calmui.dev/r/registry.json; repository ${REPO}, commit ${SHA}, for the shadcn/ui primitives the items use).`,
      "- Licence: MIT, LICENSE file of the repository (« MIT License  Copyright 2025 Calm UI »). Calm UI Pro has a separate paid licence: none of it is used. The website's footer (« © 2026 Calm UI. All rights reserved. ») covers the website itself, not the MIT code.",
      "- Magic UI: the dot pattern, particles, animated grid pattern and marquee that Calm UI copies are Magic UI's components (MIT License, « Copyright (c) Magic UI », https://github.com/magicuidesign/magicui); they keep that notice. The shadcn/ui primitives shipped with some items (`primitives/`) keep shadcn/ui's MIT licence (Copyright (c) 2023 shadcn).",
      "- Used in: `registry/dahomey/calmui/`, installed into `components/dahomey/calmui/`.",
      "- Changes: Dahomey paths and colour tokens; Dahomey's own primitives (button, badge, card, input…) in place of shadcn's; radii 6/8/12, no shadows, glows or blurred backdrops, gradient fills made flat; stock photos and generated faces replaced by Dahomey renders and bot portraits; brand names in sample copy made neutral; check icons replaced by Dahomey's rosette. Calm UI's own illustrations (public/images of the repository, MIT) are copied, as WebP, to `public/demo-media/calmui/` for the previews.",
      "",
      'MIT License. Copyright 2025 Calm UI. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.',
    ].join("\n"),
  },
  theme: false,
  page: {
    route: "calm-ui",
    title: "Calm UI",
    section: "composants",
    icon: "calmui",
    lead: "sections de page (héros, fonctionnalités, tarifs, témoignages, équipe, questions fréquentes, chronologies, connexion…) et variantes de composants sur les primitives Dahomey. Chaque élément garde le contenu d'exemple de Calm UI et suit les jetons du thème.",
  },
  preview: {
    size: "md",
    interactive: true,
    categorySize: Object.fromEntries(Object.keys(BLOCKS).map((c) => [`blocs-${c}`, "lg"])),
    categoryFrame: { ...Object.fromEntries(Object.keys(BLOCKS).map((c) => [`blocs-${c}`, [1280, 800]])), ...(curation.categoryFrame ?? {}) },
    categoryWidth: curation.categoryWidth ?? {},
  },
  categories: {
    "blocs-heros": "Héros",
    "blocs-fonctionnalites": "Fonctionnalités",
    "blocs-tarifs": "Tarifs",
    "blocs-temoignages": "Témoignages",
    "blocs-equipe": "Équipe",
    "blocs-faq": "Questions fréquentes",
    "blocs-chiffres": "Chiffres clés",
    "blocs-logos": "Logos de clients",
    "blocs-appels-action": "Appels à l'action et bannières",
    "blocs-navigation": "Barres de navigation",
    "blocs-pieds-de-page": "Pieds de page",
    "blocs-blog": "Blog",
    "blocs-contact": "Contact",
    "blocs-connexion": "Connexion et vérification",
    "blocs-erreurs": "Pages 404 et états vides",
    "blocs-chronologies": "Chronologies et nouveautés",
    "blocs-integrations": "Intégrations",
    "blocs-code": "Blocs de code",
    "blocs-raccourcis": "Raccourcis clavier",
    "blocs-comptes": "Profils et membres",
    "blocs-parcours": "Premiers pas et commandes",
    "blocs-carrousels": "Carrousels de collection",
    boutons: "Boutons",
    badges: "Badges",
    avatars: "Avatars",
    cartes: "Cartes",
    alertes: "Alertes",
    accordeons: "Accordéons et repliables",
    saisie: "Champs de saisie",
    textes: "Zones de texte",
    selects: "Listes déroulantes",
    cases: "Cases à cocher",
    radios: "Boutons radio",
    interrupteurs: "Interrupteurs",
    curseurs: "Curseurs",
    menus: "Menus",
    "fils-ariane": "Fils d'Ariane",
    pagination: "Pagination",
    onglets: "Onglets",
    tableaux: "Tableaux",
    "etats-vides": "États vides",
    elements: "Éléments de liste",
    touches: "Touches clavier",
    progression: "Progression et chargement",
    separateurs: "Séparateurs",
    carrousels: "Carrousels",
    infobulles: "Infobulles",
    backgrounds: "Arrière-plans",
  },
  category: categoryOf,
  rel,
  title: (item) => curation.fr?.[item.name]?.[0] ?? item.title ?? titleWords(item.name),
  describe: (d) => d,
  equivalents: Object.fromEntries(EQUIVALENTS.map((n) => [n, n])),
  externals: Object.fromEntries(EQUIVALENTS.flatMap((n) => [[`@/registry/bases/base/ui/${n}`, `@/components/dahomey/${n}`], [`@/registry/ui/${n}`, `@/components/dahomey/${n}`]])),

  async loadIndex({ fetcher }) {
    const registry = await fetcher.getJson(`${SITE}/registry.json`);
    const fetched = await fetcher.getAll(registry.items.map((e) => `${SITE}/${e.name}.json`));
    /** A primitive at the pinned commit (Calm UI's Base UI copy of shadcn's), once. */
    const prims = new Map();
    const primitive = async (name) => {
      if (prims.has(name)) return prims.get(name);
      const path = `src/registry/bases/base/ui/${name}.tsx`;
      const content = await fetchText(`${RAW}/${path}`, cache).catch(() => null);
      const file = content ? { path, target: path.replace(/^src\//, ""), type: "registry:ui", content } : null;
      prims.set(name, file);
      return file;
    };
    const items = [];
    for (const [i, entry] of registry.items.entries()) {
      const served = fetched[i];
      if (!served) continue;
      // `target`: the alias path the files import each other by (`@/registry/blocks/base/…`, without `src/`).
      const own = served.files.map((f) => ({ path: f.path, target: f.path.replace(/^src\//, ""), type: f.type === "registry:block" ? "registry:component" : f.type, content: f.content }));
      const files = [...own];
      // An item imports its own files by their install path (`@/components/logos`, `@/hooks/…`): point those at the files it ships.
      const localOf = (spec) => {
        if (!spec.startsWith("@/")) return null;
        const tail = spec.slice(2);
        return own.find((f) => f.path.replace(/\.(tsx|ts)$/, "").endsWith(`/${tail.replace(/^components\//, "")}`) && !f.path.startsWith("src/registry/bases/")) ?? null;
      };
      for (const f of own) {
        f.content = f.content.replace(/(["'])(@\/[^"']+)\1/g, (whole, q, spec) => {
          if (spec === "@/lib/utils" || spec.startsWith("@/registry/blocks/") || spec.startsWith("@/registry/")) return whole;
          const hit = localOf(spec);
          return hit ? `${q}@/${hit.path.replace(/^src\//, "").replace(/\.(tsx|ts)$/, "")}${q}` : whole;
        });
      }
      // A file the registry forgets to serve (testimonials-09's logos) is read from the repository.
      for (const f of [...own]) {
        for (const spec of importsOf(f.content)) {
          if (!/^@\/components\/[\w-]+$/.test(spec) || primitiveOf(spec)) continue;
          const path = `src/${spec.slice(2)}.tsx`;
          if (files.some((x) => x.path === path)) continue;
          const content = await fetchText(`${RAW}/${path}`, cache).catch(() => null);
          if (content) files.push({ path, target: path.slice(4), type: "registry:component", content });
        }
      }
      // The primitives it reaches that Dahomey does not ship travel with it.
      const queue = [...files];
      const seen = new Set(files.map((f) => f.path));
      const used = new Set();
      while (queue.length) {
        const file = queue.shift();
        for (const spec of importsOf(file.content)) {
          const name = primitiveOf(spec);
          if (!name) continue;
          if (EQUIVALENTS.includes(name)) {
            used.add(name);
            continue;
          }
          // The registry:ui items (Magic UI's patterns, the marquee) are items of their own, installed by URL.
          if (REGISTRY_UI.includes(name)) continue;
          const prim = await primitive(name);
          if (!prim || seen.has(prim.path)) continue;
          seen.add(prim.path);
          files.push(prim);
          queue.push(prim);
        }
      }
      const packages = new Set();
      for (const f of files) for (const spec of importsOf(f.content)) if (!spec.startsWith("@/") && !spec.startsWith(".") && !["react", "react-dom", "cn"].includes(spec) && !spec.startsWith("next/")) packages.add(packageOf(spec));
      items.push({
        name: entry.name,
        title: entry.title,
        description: curation.fr?.[entry.name]?.[1] ?? entry.description,
        type: entry.type,
        dependencies: [...packages].sort(),
        // Dahomey's primitives by name (mapped to their URL), Calm UI's own items by URL.
        registryDependencies: [...[...used].sort(), ...(served.registryDependencies ?? []).filter((d) => d.startsWith(SITE))],
        files,
      });
    }
    return { items };
  },

  listed: (item) => !MAGIC_UI.includes(item.name) && !(curation.unlisted ?? {})[item.name],
  exclude: curation.exclude ?? {},
  prepare(item) {
    const missing = item.dependencies.find((d) => (curation.notCarried ?? []).includes(d));
    if (missing) return `needs ${missing}, which the site does not carry`;
    return null;
  },

  transformSource: (code, { item } = {}) => {
    let out = code
      // The `cn` package Calm UI's site uses is the project's cn() helper.
      .replace(/from (["'])cn\1/g, 'from "@/lib/utils"')
      .replace(/@\/registry\/ui\/([\w-]+)/g, (m, n) => (EQUIVALENTS.includes(n) ? m : `@/registry/bases/base/ui/${n}`))
      .replace(/@\/components\/magicui\/([\w-]+)/g, "@/registry/bases/base/ui/$1");
    // The registry:ui items are their own files: their importers point at them.
    out = out.replace(/@\/registry\/bases\/base\/ui\/(dot-pattern|particles|animated-grid-pattern|marquee)(["'])/g, "@/components/ui/$1$2");
    // The X (Twitter) logo on a testimonial's link button: lucide's arrow, the link it stands for.
    if (/const TwitterLogo = /.test(out)) {
      out = out.replace(/const TwitterLogo = \(props: ComponentProps<"svg">\) => \([\s\S]*?\n\);\n/, 'const TwitterLogo = (props: ComponentProps<"svg">) => <PostLinkIcon aria-hidden="true" className={props.className} />;\n');
      out = out.replace(/^((?:"use client";\s*)?)/, '$1import { ArrowUpRightIcon as PostLinkIcon } from "lucide-react";\n');
    }
    // shadcn's stylesheet (shadcn/tailwind.css) defines data-horizontal/data-vertical on Base UI's data-orientation;
    // written out, the classes work without it.
    out = out.replace(/(?<![\w-])data-(horizontal|vertical):/g, "data-[orientation=$1]:").replace(/(?<![\w-])data-selected:/g, "data-[selected=true]:");
    return swapMedia(neutral(rosettes(swapBrandIcons(out)).code), { people: PEOPLE.test(item?.name ?? "") });
  },
  // A check mark is Dahomey's rosette: the kit travels with the items that show one.
  extraFiles: [{ rel: "kit/rosette.tsx", title: "Rosette (Dahomey)", content: ROSETTE_KIT, addTo: (item) => item.files.some((f) => rosettes(f.content ?? "").used) }],
  transformFile: (code, { item, rel: r }) => (item ? themeFile(code, item, r) : code),

  reportNotes: [
    `Read from the free registry https://calmui.dev/r/registry.json (each item's files) and the repository ${REPO} at commit ${SHA} (the shadcn/ui primitives, Base UI flavour, that the items import).`,
    "Calm UI Pro has a paid licence: never fetched. The website's footer (« © 2026 Calm UI. All rights reserved. ») covers the site; the code is MIT.",
    `Dahomey's own primitives replace shadcn's where the API is the same (${EQUIVALENTS.join(", ")}); the others (field, input-group, item, empty, dropdown-menu, separator…) travel with the items, in primitives/.`,
    "Magic UI's dot pattern, particles, animated grid pattern, and marquee (copied by Calm UI, MIT) stay installable for the blocks that use them and are not listed.",
    ...Object.entries(curation.unlisted ?? {}).map(([n, why]) => `Installable but not listed: ${n} (${why}).`),
    "Gradient fills become flat tints, shadows, glows and blurred backdrops go, radii 16/24 become 12; colours map onto Dahomey's tokens. Stock photos and fffuel's gradient pictures are Dahomey renders, faces are Dahomey bot portraits; brand names and Calm UI's name in sample copy are neutral.",
  ],
};
