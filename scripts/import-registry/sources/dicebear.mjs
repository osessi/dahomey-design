// DiceBear avatar styles (https://www.dicebear.com), by sub-category of style: « Style Notion »,
// « Dessinés » (Open Peeps, Lorelei), « Voxels », « Pixel ».
//
// The code that draws them is @dicebear/core (MIT), a pinned npm dependency. Each style is a
// JSON definition whose artwork has its own licence, chosen by its artist: only CC0 1.0 styles
// are imported, each one checked against the licence its definition declares (the import stops
// otherwise). CC BY 4.0 styles, styles under their artist's own terms and the Bootstrap icon
// style are left out, as are CC0 styles that are patterns rather than faces, or too plain.
// The definitions come from @dicebear/styles, pinned, read-only.
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { cleanSvg, innerOf } from "../../shared/svg-clean.mjs";
import { githubAt } from "../../shared/sources.mjs";

const STYLES_VERSION = "10.6.0";
const CORE = "@dicebear/core@^10.7.0";
const CDN = `https://cdn.jsdelivr.net/npm/@dicebear/styles@${STYLES_VERSION}`;
const here = dirname(fileURLToPath(import.meta.url));
const AVATAR = readFileSync(join(here, "dicebear/avatar.tsx"), "utf8");
const MARK = "Adapted for Dahomey Design";

// Notion Avatar Maker (https://github.com/Mayandev/notion-avatar): its original parts, read at a
// pinned commit. README: « Assets licensed under CC0 »; the app's code is MIT. The parts are the
// files the app composes (public/avatar/preview, each on the same 1080 × 1080 canvas), cleaned and
// checked like every imported SVG; nothing is redrawn. They join the « Style Notion » category.
const NOTION = { repo: "Mayandev/notion-avatar", sha: "7c312403bfa35cb06726c6a6b1756251cceccdd4" };
const NOTION_KINDS = {
  face: ["Visages", "FACE"],
  hair: ["Coiffures", "HAIR"],
  eyes: ["Yeux", "EYES"],
  eyebrows: ["Sourcils", "EYEBROWS"],
  nose: ["Nez", "NOSE"],
  mouth: ["Bouches", "MOUTH"],
  glasses: ["Lunettes", "GLASSES"],
  beard: ["Barbes", "BEARD"],
  accessories: ["Accessoires", "ACCESSORIES"],
  details: ["Détails", "DETAILS"],
  festival: ["Fêtes", "FESTIVAL"],
};
const NOTION_CREDIT = "Notion Avatar Maker by Mayandev (Phillip Zou), illustrations by Felix Wong (Noto avatar pack), CC0 1.0 (https://creativecommons.org/publicdomain/zero/1.0/)";
const NOTION_FILES = ["notion-avatar.tsx", "notion-avatar-gallery.tsx", "notion-avatar-maker.tsx"];
const NOTION_SRC = Object.fromEntries(NOTION_FILES.map((f) => [f, readFileSync(join(here, "dicebear", f), "utf8")]));
const pascal = (s) => s.replace(/(^|-)(\w)/g, (_, __, c) => c.toUpperCase());
/** Registry name → catalogue entry of the Notion Avatar items. */
const NOTION_ITEMS = {
  "notion-avatar": { title: "Notion Avatar", component: "NotionAvatar", description: "Avatars au trait noir composés des pièces originales de Notion Avatar Maker : le même nom donne toujours le même avatar, ou chaque pièce se choisit." },
  "notion-avatar-maker": { title: "Notion Avatar, atelier", component: "NotionAvatarMaker", description: "L'atelier de Notion Avatar Maker : choisis chaque pièce, tire au hasard, retourne, télécharge le SVG." },
  ...Object.fromEntries(
    Object.entries(NOTION_KINDS).map(([kind, [label]]) => [
      `notion-avatar-${kind}`,
      { kind, title: `Notion Avatar : ${label.toLowerCase()}`, component: `NotionAvatar${pascal(kind)}`, description: `Toutes les pièces « ${label.toLowerCase()} » de Notion Avatar Maker, sur le même avatar.` },
    ]),
  ),
};
const notionHeader = (what) => `/**\n * ${what}\n * ${NOTION_CREDIT}. The app's own code (MIT) is not reused.\n * Source: https://github.com/${NOTION.repo} at ${NOTION.sha.slice(0, 7)}.\n * ${MARK}: paths. See THIRD_PARTY.md.\n */\n`;
const withNotionHeader = (code, what) => (code.startsWith('"use client";') ? `"use client";\n\n${notionHeader(what)}\n${code.slice('"use client";'.length).replace(/^\n+/, "")}` : `${notionHeader(what)}\n${code}`);

/** The parts of one kind, cleaned, as the inner markup of their 1080 canvas; "" for « none ». */
function notionParts(dir, kind) {
  const read = (folder) =>
    readdirSync(folder)
      .filter((f) => /^\d+\.svg$/.test(f))
      .sort((a, b) => parseInt(a) - parseInt(b))
      .map((f) => {
        // The app stacks each file's content inside <svg fill="none">, the face in a white group: the
        // file is cleaned in that same context, so that no fill the app relies on is read as a default.
        const raw = readFileSync(join(folder, f), "utf8");
        const open = raw.match(/<svg[^>]*>/)?.[0] ?? "";
        const box = open.match(/viewBox="([^"]+)"/)?.[1] ?? "";
        const inner = raw.slice(raw.indexOf(open) + open.length, raw.lastIndexOf("</svg>"));
        const wrapped = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}"><g fill="${kind === "face" ? "#ffffff" : "none"}">${inner}</g></svg>`;
        const svg = cleanSvg(wrapped, `na-${kind}-${folder.split("/").pop()}-${parseInt(f)}`);
        // Same origin and width as the canvas (two files run a little taller): stacked as the app stacks them.
        if (!/viewBox="0 0 1080 \d+"/.test(svg)) throw new Error(`notion-avatar: ${kind}/${f} is not on the 1080 canvas`);
        return innerOf(svg);
      });
  if (kind !== "festival") return read(join(dir, kind));
  // Index 0 of each feast is empty: one « none », then the Christmas and Halloween pieces.
  return ["", ...["christmas", "halloween"].flatMap((f) => read(join(dir, "festival", f)).slice(1))];
}

// Theme colours. Line art needs a light ground in every theme: a tint of each brand colour.
const tint = (v) => `color-mix(in oklab, var(${v}) 34%, white)`;
const TINTS = [tint("--primary"), tint("--brand-2"), tint("--brand-3")];
const BRAND = ["var(--primary)", "var(--brand-2)", "var(--brand-3)"];

/** The styles imported, by DiceBear id: category, title, component, theme colours, description. */
const KEPT = {
  notionists: {
    category: "notion",
    title: "Notionists",
    component: "NotionistsAvatar",
    colors: { background: TINTS },
    description: "Personnages en buste au trait noir, coiffures, lunettes et gestes variés.",
  },
  "notionists-neutral": {
    category: "notion",
    title: "Notionists visage",
    component: "NotionistsNeutralAvatar",
    colors: { background: TINTS },
    description: "Le visage seul des Notionists : yeux, sourcils, nez et bouche au trait.",
  },
  "open-peeps": {
    category: "dessines",
    title: "Open Peeps",
    component: "OpenPeepsAvatar",
    colors: { background: TINTS, clothing: BRAND },
    description: "Personnages dessinés à la main, coiffures, expressions, barbes et accessoires variés ; les vêtements prennent les couleurs du thème.",
  },
  lorelei: {
    category: "dessines",
    title: "Lorelei",
    component: "LoreleiAvatar",
    colors: { background: TINTS },
    description: "Portraits au trait noir, coiffures et expressions variées.",
  },
  "voxel-art": {
    category: "voxels",
    title: "Voxel Art",
    component: "VoxelArtAvatar",
    colors: { background: TINTS, shirt: BRAND },
    animated: true,
    description: "Personnages en cubes, en trois quarts ; le haut prend les couleurs du thème. Avec l'option animated, ils clignent des yeux (sauf si le mouvement est réduit).",
  },
  "voxel-bot": {
    category: "voxels",
    title: "Voxel Bot",
    component: "VoxelBotAvatar",
    colors: { background: TINTS },
    animated: true,
    description: "Robots en cubes, écrans et antennes variés. Avec l'option animated, ils clignent et s'étirent (sauf si le mouvement est réduit).",
  },
  "pixel-art": {
    category: "pixel",
    title: "Pixel Art",
    component: "PixelArtAvatar",
    colors: { background: TINTS, clothing: BRAND },
    // A pixel grid reads better in a rounded square than cut by a circle.
    shape: "rounded",
    description: "Portraits en 16 × 16 pixels, coiffures, lunettes et chapeaux ; les vêtements prennent les couleurs du thème.",
  },
};

/** CC0 styles left out after review, and why. */
const DROPPED = {
  blobs: "a pattern, not a face",
  cameo: "too plain (flat shape, two strokes)",
  clay: "cute mascots off the house style, saturated palette",
  constellation: "a star map, not a face",
  critters: "flat monsters, saturated palette",
  cutouts: "rough collage faces, below the bar next to the kept styles",
  disco: "a pattern, not a face",
  gaze: "too plain (flat shape, two dots)",
  glass: "glass effect (glassmorphism is forbidden)",
  identicon: "geometric identicon, too plain",
  "initial-face": "too plain (flat square, letter and dots)",
  initials: "letters only",
  landscape: "a landscape, not a face",
  "line-face": "too plain (three strokes)",
  loops: "a pattern, not a face",
  marbles: "decorative gradients",
  moods: "flat emoji faces with drop shadows",
  patchwork: "a pattern, not a face",
  "lorelei-neutral": "too sparse: a few face strokes on a disc, below the bar next to Lorelei",
  "pixel-art-neutral": "too plain (a skin square with eyes and mouth)",
  pixelbot: "dot-matrix face on a dark grid, below the bar next to Voxel Bot",
  planets: "planets, not faces",
  rings: "geometric rings, too plain",
  shadows: "silhouettes, too plain",
  "shape-grid": "a pattern, not a face",
  shapes: "geometric shapes, not a face",
  slice: "abstract shapes, not a face",
  sprouts: "potted plants, saturated palette",
  squircles: "a pattern, not a face",
  stack: "stacked stones, not a face",
  stripes: "a pattern, not a face",
  thumbs: "too plain (flat blob with a smile)",
  triangles: "a pattern, not a face",
  waves: "a pattern, not a face",
  weave: "a pattern, not a face",
};

const header = (lines) => `/**\n${[...lines, `${MARK}: theme colours, paths. See THIRD_PARTY.md.`].map((l) => ` * ${l}`).join("\n")}\n */\n`;
const withHeader = (code, lines) => (code.startsWith('"use client";') ? `"use client";\n\n${header(lines)}\n${code.slice('"use client";'.length).replace(/^\n+/, "")}` : `${header(lines)}\n${code}`);

const credit = (def) => `${def.meta.source?.name ?? ""} by ${def.meta.creator?.name}, ${def.meta.license.name} (${def.meta.license.url})`;

function definitionFile(id, def) {
  const lines = [
    `${KEPT[id].title} style definition, from DiceBear @dicebear/styles ${STYLES_VERSION} (https://www.dicebear.com).`,
    `Illustrations: ${credit(def)}. Source: ${def.meta.source?.url ?? def.meta.creator?.url}.`,
    "Definition format: Copyright (c) 2024 Florian Körner, MIT licence.",
  ];
  // A JSON string, parsed once: lighter on type-checking and parsing than a large object literal.
  const code = `import type { StyleDefinition } from "@dicebear/core";\n\nconst definition = JSON.parse(${JSON.stringify(JSON.stringify(def))}) as StyleDefinition;\n\nexport default definition;\n`;
  return withHeader(code, lines);
}

function componentFile(id, def) {
  const k = KEPT[id];
  const colors = `{\n${Object.entries(k.colors)
    .map(([name, values]) => `  ${name}: [\n${values.map((v) => `    ${JSON.stringify(v)},`).join("\n")}\n  ],`)
    .join("\n")}\n}`;
  const animated = k.animated
    ? `\n  /** Blinks (and moves, for some styles) in a loop, unless the visitor prefers reduced motion. */\n  animated?: boolean;`
    : "";
  const code = `"use client";

import { DicebearAvatar, type DicebearAvatarProps } from "./avatar";
import definition from "./styles/${id}";

/** Colours picked per seed: the ground, then the parts that follow the theme. */
export const ${camel(id)}Colors = ${colors};

export type ${k.component}Props = Omit<DicebearAvatarProps, "definition">${animated ? ` & {${animated}\n}` : ""};

/** ${k.title}: ${k.description} */
export function ${k.component}({ colors, options${k.animated ? ", animated = false" : ""}${k.shape ? `, shape = ${JSON.stringify(k.shape)}` : ""}, ...props }: ${k.component}Props) {
  return <DicebearAvatar definition={definition} colors={colors ?? ${camel(id)}Colors} options={${k.animated ? `animated ? { animationVariant: "medium", ...options } : options` : "options"}}${k.shape ? " shape={shape}" : ""} {...props} />;
}
`;
  return withHeader(code, [`${k.title} avatar, drawn by DiceBear (https://www.dicebear.com), @dicebear/core MIT, Copyright (c) 2024 Florian Körner.`, `Illustrations: ${credit(def)}.`]);
}

// Filled by loadIndex: the artist, work and licence of every imported style, as its definition declares them.
const credits = [];

const camel = (id) => id.replace(/-(\w)/g, (_, c) => c.toUpperCase());

export default {
  id: "dicebear",
  prefix: "dicebear",
  name: "DiceBear",
  homepage: "https://www.dicebear.com",
  registryUrl: `${CDN}/package.json`,
  licence: {
    spdx: "MIT (code) et CC0 1.0 (illustrations)",
    copyright: "Copyright (c) 2024 Florian Körner ; illustrations versées au domaine public par leurs auteurs",
    url: "https://www.dicebear.com/licenses/",
    get thirdParty() {
      return [
      `- Source: https://www.dicebear.com. Engine: \`@dicebear/core\` 10.7.0 (npm dependency, MIT). Style definitions: \`@dicebear/styles\` ${STYLES_VERSION} (https://github.com/dicebear/styles), read pinned.`,
      "- Licences: the DiceBear code is MIT (« MIT License  Copyright (c) 2024 Florian Körner »). Each style's artwork has its own licence (https://www.dicebear.com/licenses/); only CC0 1.0 styles are used, each checked against the licence its definition declares:",
      ...credits,
      "- Open Peeps by Pablo Stanley: CC0 per https://www.openpeeps.com (« The library is in the public domain under the CC0 License »).",
      "- Not used: CC BY 4.0 styles, styles under their artist's own terms (Avataaars, Bottts), the Bootstrap-based icon style.",
      "- Used in: `registry/dahomey/dicebear/`, installed into `components/dahomey/dicebear/`.",
      "- Changes: Dahomey wrapper component; colours of the ground and clothing follow the theme (`--primary`, `--brand-2`, `--brand-3`).",
      "",
      "MIT License. Copyright (c) 2024 Florian Körner. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the \"Software\"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED \"AS IS\", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.",
    ].join("\n");
    },
  },
  async loadIndex({ fetcher }) {
    const pkg = await fetcher.getJson(`${CDN}/package.json`);
    const ids = Object.keys(pkg.exports)
      .map((k) => k.match(/^\.\/([\w-]+)\.json$/)?.[1])
      .filter(Boolean)
      .sort();
    const defs = await fetcher.getAll(ids.map((id) => `${CDN}/dist/${id}.min.json`));
    const avatar = withHeader(AVATAR.replace(/^"use client";\n+/, '"use client";\n\n'), [
      "DiceBear avatar for Dahomey Design: draws a style definition with @dicebear/core (https://www.dicebear.com),",
      "MIT licence, Copyright (c) 2024 Florian Körner.",
    ]);
    // Notion Avatar Maker: the parts of each kind, the composer and the maker.
    const notionDir = join(await githubAt(NOTION.repo, NOTION.sha), "public/avatar/preview");
    const readme = readFileSync(join(notionDir, "../../../README.md"), "utf8");
    if (!readme.includes("Assets licensed under [CC0]")) throw new Error("notion-avatar: the README no longer licenses the assets under CC0: refusing to import them");
    const partFiles = Object.entries(NOTION_KINDS).map(([kind, [label, constant]]) => {
      const parts = notionParts(notionDir, kind);
      const code = `/** ${label}: ${parts.filter(Boolean).length} pieces${parts[0] ? "" : ", index 0 is none"}. Inner markup of the 1080 × 1080 canvas. */\nexport const ${constant}: readonly string[] = ${JSON.stringify(parts, null, 1)};\n`;
      return { path: `notion-avatar/parts/${kind}.ts`, type: "registry:lib", content: withNotionHeader(code, `${label} of Notion Avatar Maker, the original files cleaned (ids prefixed, editor data removed).`) };
    });
    const notionFile = (f, what) => ({ path: `notion-avatar/${f}`, type: "registry:ui", content: withNotionHeader(NOTION_SRC[f], what) });
    const composer = notionFile("notion-avatar.tsx", "Notion Avatar: the parts stacked as the app does, with its white outline.");
    const gallery = notionFile("notion-avatar-gallery.tsx", "Every variant of one part of Notion Avatar Maker.");
    const notionEntry = (name, files, extra = {}) => ({
      name,
      type: "registry:ui",
      licence: "CC0 1.0",
      credit: "Notion Avatar Maker",
      itemLicence: "CC0 1.0, illustrations by Felix Wong for Notion Avatar Maker (the app's MIT code is not reused)",
      title: NOTION_ITEMS[name].title,
      description: `${NOTION_ITEMS[name].description} Illustrations de Felix Wong pour Notion Avatar Maker, CC0 1.0.`,
      files,
      ...extra,
    });
    const notionItems = [
      notionEntry("notion-avatar", [composer, gallery, ...partFiles]),
      notionEntry("notion-avatar-maker", [notionFile("notion-avatar-maker.tsx", "Notion Avatar maker: pick, shuffle, flip, download.")], { registryDependencies: ["notion-avatar"] }),
      ...Object.keys(NOTION_KINDS).map((kind) => {
        const name = `notion-avatar-${kind}`;
        const code = `"use client";\n\nimport { NotionAvatarGallery, type NotionAvatarGalleryProps } from "./notion-avatar-gallery";\n\n/** ${NOTION_ITEMS[name].description} */\nexport function ${NOTION_ITEMS[name].component}(props: Omit<NotionAvatarGalleryProps, "part">) {\n  return <NotionAvatarGallery part="${kind}" {...props} />;\n}\n`;
        return notionEntry(name, [{ path: `notion-avatar/${name}.tsx`, type: "registry:ui", content: withNotionHeader(code, NOTION_ITEMS[name].title) }], { registryDependencies: ["notion-avatar"] });
      }),
    ];
    return {
      items: [...notionItems, ...ids.map((id, i) => {
        const def = defs[i];
        const licence = def?.meta?.license?.name ?? "unknown";
        const entry = { name: id, licence, artist: def?.meta?.creator?.name, type: "registry:ui", credit: "DiceBear" };
        if (!KEPT[id]) return entry;
        if (licence !== "CC0 1.0") throw new Error(`dicebear: ${id} is ${licence}, not CC0 1.0: refusing to import it`);
        credits.push(`  - ${KEPT[id].title} (\`${id}\`): ${credit(def)}; source ${def.meta.source?.url ?? def.meta.creator?.url}.`);
        return {
          ...entry,
          title: KEPT[id].title,
          description: `${KEPT[id].description} Illustrations de ${def.meta.creator.name}, ${licence}.`,
          dependencies: [CORE],
          files: [
            { path: `${id}.tsx`, type: "registry:ui", content: componentFile(id, def) },
            { path: "avatar.tsx", type: "registry:ui", content: avatar },
            { path: `styles/${id}.ts`, type: "registry:lib", content: definitionFile(id, def) },
          ],
        };
      })],
    };
  },
  skip(entry) {
    if (KEPT[entry.name] || NOTION_ITEMS[entry.name]) return null;
    if (entry.licence !== "CC0 1.0") return `artwork licence ${entry.licence}${entry.artist ? ` (${entry.artist})` : ""}: only CC0 styles are imported`;
    return DROPPED[entry.name] ?? "not reviewed";
  },
  rel: (file) => file.path,
  theme: false,
  exportName: (item) => (KEPT[item.name] ?? NOTION_ITEMS[item.name]).component,
  // Notion Avatar items keep their own names (they are not DiceBear styles).
  registryName: (name) => (NOTION_ITEMS[name] ? name : null),
  credits: [
    { name: "DiceBear", homepage: "https://www.dicebear.com", licence: { spdx: "MIT (code) et CC0 1.0 (illustrations)", copyright: "Copyright (c) 2024 Florian Körner ; illustrations versées au domaine public par leurs auteurs", url: "https://www.dicebear.com/licenses/" } },
    { name: "Notion Avatar Maker", homepage: "https://github.com/Mayandev/notion-avatar", licence: { spdx: "CC0 1.0", copyright: "Illustrations de Felix Wong, versées au domaine public ; le code de l'application (MIT) n'est pas repris", url: "https://creativecommons.org/publicdomain/zero/1.0/" } },
  ],
  page: {
    route: "avatars-illustres",
    title: "Avatars illustrés",
    section: "avatars",
    icon: "avatarIllus",
    lead: "avatars illustrés : des styles tirés d'un nom (toujours le même personnage pour la même personne) et les pièces originales de Notion Avatar Maker à composer, en SVG, avec le fond et, selon le style, les vêtements aux couleurs du thème.",
  },
  // Interactive: the Notion Avatar maker is used in place, on its page.
  preview: { size: "sm", interactive: true, props: { size: 112 }, detailProps: { size: 240 } },
  categories: { notion: "Style Notion", dessines: "Dessinés", voxels: "Voxels", pixel: "Pixel" },
  category: (item) => (NOTION_ITEMS[item.name] ? "notion" : KEPT[item.name].category),
  expand(item) {
    if (NOTION_ITEMS[item.name]) return [{ slug: item.name, title: NOTION_ITEMS[item.name].title, category: "notion", props: { seed: "Afi" } }];
    const names = ["Afi", "Kossi", "Sêssi", "Mawu", "Ayaba", "Dossou", "Hounsa", "Yawa"];
    const i = Object.keys(KEPT).indexOf(item.name);
    return [{ slug: item.name, title: KEPT[item.name].title, category: KEPT[item.name].category, props: { seed: names[i % names.length], ...(KEPT[item.name].animated ? { animated: true } : {}) } }];
  },
  reportNotes: [
    `Engine: @dicebear/core 10.7.0 (MIT) as an npm dependency of every item, rather than a copy: it is small (no dependencies), maintained, and installs with the item (\`${CORE}\`). Version 10 is used because it draws from plain JSON definitions, so each item ships only its own CC0 style, never the other styles' artwork (\`@dicebear/styles\` bundles every style, CC BY and artist-terms ones included). 11.x came out on 25 Nov 2026 and is not pinned yet.`,
    "Each style's definition is checked at import against the licence it declares: anything but CC0 1.0 stops the import.",
    "Theme: the ground is a tint of --primary, --brand-2 or --brand-3 (picked per seed); Open Peeps' clothes, Voxel Art's tops and Pixel Art's clothes take the brand colours. Line art stays on a light ground in both modes, where black strokes read.",
  ],
};
