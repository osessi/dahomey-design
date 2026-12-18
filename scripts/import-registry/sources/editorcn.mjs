// editorcn (https://www.rtecn.space): rich text editors on Tiptap (a toolbar editor, a block editor with a
// slash menu and drag handles) and the templates built from them (document editor, note page, comment box,
// e-mail composer, rich text form field), MIT, Abdullah Mukadam. Read from the repository's built registry
// (apps/web/public/r/styles/base-nova, the Base UI style) at the pinned commit below.
//
// - The templates import shadcn's popover and dropdown menu: the repository's own Base UI copies
//   (packages/ui) ship with them, installable and not listed. Button, avatar, kbd and tooltip are Dahomey's.
// - The Mermaid diagram extension is left out (mermaid is a 130 MB package for one block); the editors keep
//   every other extension. The code block still highlights Mermaid source, without the live diagram.
// - Previews are the docs' demos, rewritten with French, neutral sample content and Dahomey's avatars.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { fetchText } from "../lib/fetch.mjs";

export const SHA = "87d4328538d30855e106f3bdc05ad3dec17f76e5";
const REPO = "https://github.com/shadcn-labs/editorcn";
const RAW = `https://raw.githubusercontent.com/shadcn-labs/editorcn/${SHA}`;
const here = dirname(fileURLToPath(import.meta.url));
const cache = join(here, "../.cache/editorcn/text");
const get = (path) => fetchText(`${RAW}/${path}`, cache);
const curation = JSON.parse(readFileSync(join(here, "editorcn.curation.json"), "utf8"));
const STYLE = "apps/web/public/r/styles/base-nova";
const SITE = "https://www.rtecn.space/r/styles/base-nova/";

/** shadcn primitives the templates import that Dahomey has no twin for: the repository's Base UI copies. */
const PARTS = {
  popover: { path: "packages/ui/src/components/popover.tsx", deps: ["@base-ui/react"] },
  "dropdown-menu": { path: "packages/ui/src/components/dropdown-menu.tsx", deps: ["@base-ui/react", "lucide-react"] },
};

/** Replaces each phrase of a file; a phrase that no longer matches stops the import (the source changed). */
function apply(code, pairs, where) {
  let out = code;
  for (const [from, to] of pairs) {
    const re = from.startsWith("re:") ? new RegExp(from.slice(3), "m") : null;
    if (re ? !re.test(out) : !out.includes(from)) throw new Error(`editorcn: patch for ${where} no longer applies: ${from.slice(0, 80)}`);
    out = re ? out.replace(re, to) : out.split(from).join(to);
  }
  return out;
}

export default {
  id: "editorcn",
  prefix: "ed",
  name: "editorcn",
  homepage: "https://www.rtecn.space",
  registryUrl: `${REPO} (${STYLE})`,
  sourceUrls: [SITE],
  updatedAt: "2026-12-07",
  licence: {
    spdx: "MIT",
    copyright: "Copyright (c) 2026 Abdullah Mukadam",
    url: `${REPO}/blob/${SHA}/LICENSE`,
    thirdParty: "",
  },
  scheme: "light",
  page: {
    route: "editorcn",
    title: "editorcn",
    section: "composants",
    icon: "editorcn",
    lead: "des éditeurs de texte riche sur Tiptap : barre d'outils complète, éditeur par blocs avec menu « / » et poignées, éditeur de document, page de notes, zone de commentaires, rédaction d'e-mail et champ de formulaire. Tout est éditable dans l'aperçu.",
  },
  preview: {
    size: "lg",
    interactive: true,
    categoryWidth: { editeurs: 1040, champs: 720 },
  },
  categories: curation.categories,
  title: (item) => curation.fr[item.name]?.[0] ?? item.title,
  describe: (d) => d,
  category: (item) => curation.category[item.name] ?? "editeurs",
  listed: (item) => Boolean(curation.category[item.name]),
  exclude: curation.exclude,
  equivalents: { button: "button", avatar: "avatar", kbd: "kbd", tooltip: "tooltip" },
  externals: { "@editorcn/ui/lib/utils": "@/lib/utils", "@/components/ui/button": "@/components/dahomey/button" },

  async loadIndex() {
    const licence = await get("LICENSE");
    this.licence.thirdParty = [
      `- Source: ${this.homepage}, repository ${REPO} at commit ${SHA}: the built registry of the Base UI style (\`${STYLE}/*.json\`), the Base UI popover and dropdown menu of \`packages/ui\`, and the docs demos (\`apps/web/src/components\`).`,
      "- Licence: MIT, « Copyright (c) 2026 Abdullah Mukadam » (LICENSE of the repository, reproduced below).",
      "- Used in: `registry/dahomey/editorcn/`, installed into `components/dahomey/editorcn/`; demos in `components/imported/demos/editorcn/` (site previews only).",
      "- Changes (every file carries a notice saying it was adapted): Dahomey paths and tokens; Dahomey's button, avatar, kbd and tooltip in place of shadcn's; the Mermaid extension and the code block's live Mermaid preview removed; French interface labels; the docs demos rewritten with French, neutral sample content.",
      "- Depends on Tiptap (@tiptap/*, MIT, ueberdosis), prettier (MIT) and xss (MIT), installed from npm; their source is not copied.",
      "",
      "```text",
      licence.trimEnd(),
      "```",
    ].join("\n");
    const index = JSON.parse(await get(`${STYLE}/registry.json`));
    const items = [];
    for (const entry of index.items) {
      const item = JSON.parse(await get(`${STYLE}/${entry.name}.json`));
      const [title, description] = curation.fr[entry.name] ?? [item.title, item.description];
      // The Mermaid extension is not imported: the full editors drop it (see curation.patches).
      // Dependencies on the source's own items, by URL: by name, so they resolve to our copies.
      const registryDependencies = (item.registryDependencies ?? []).filter((d) => !/\/mermaid\.json$/.test(d)).map((d) => (d.startsWith(SITE) ? d.slice(SITE.length).replace(/\.json$/, "") : d));
      const dependencies = (item.dependencies ?? []).map((d) => d.replace(/@(?:>=|\^)[^@]*$/, "")).filter((d) => d !== "mermaid");
      // The registry build leaves `./icon-placeholder` for the shadcn CLI to fill with the project's icon
      // library: the repository's lucide version of it ships with the item.
      const files = [...item.files];
      if (entry.name === "editor" || entry.name === "block-editor") {
        const dir = entry.name === "editor" ? "editor" : "block-editor";
        files.push({ path: `packages/${dir}/src/icons/icon-placeholder.tsx`, target: `@components/${dir}/icons/icon-placeholder.tsx`, type: "registry:component", content: await get(`packages/${dir}/src/icons/icon-placeholder.tsx`) });
        if (!dependencies.includes("lucide-react")) dependencies.push("lucide-react");
      }
      items.push({ ...item, files, title, description, registryDependencies, dependencies });
    }
    for (const [name, part] of Object.entries(PARTS)) {
      const content = await get(part.path);
      items.push({ name, type: "registry:ui", title: name, description: "", dependencies: part.deps, files: [{ path: `components/ui/${name}.tsx`, target: `components/ui/${name}.tsx`, type: "registry:ui", content }] });
    }
    return { items };
  },

  transformSource(code, { file }) {
    const key = (file.target ?? file.path).replace(/^@/, "");
    // A var() broken over several lines would be misread by the token mapping: one line.
    let out = key.endsWith(".css") ? code.replace(/var\(\s*\n\s*(--[\w-]+),\s*\n([\s\S]*?)\n\s*\)/g, (_, v, rest) => `var(${v}, ${rest.replace(/\s*\n\s*/g, " ").trim()})`) : code;
    if (curation.patches[key]) out = apply(out, curation.patches[key], key);
    if (curation.copy[key]) out = apply(out, curation.copy[key], key);
    // Interface labels: the French default of every label the components declare.
    if (/core\/labels\.ts$/.test(key)) out = out.replace(/(\n\s+\w+: )"([^"]+)",/g, (whole, head, en) => (curation.labels[en] ? `${head}"${curation.labels[en]}",` : whole));
    out = out.replace(/toLocaleString\(\)/g, 'toLocaleString("fr-FR")');
    return out;
  },

  // House style: no frosted glass, no drop shadows on floating panels (scroll-edge fades stay: they are functional).
  transformFile: (code, { rel }) =>
    (rel.endsWith(".css") ? code.replace(/(^|\n|,\s*)\.dark /g, '$1:is(.dark, [data-theme="dark"]) ') : code)
      .replace(/bg-\[color-mix\(in_srgb,var\(--rte-strip\)_80%,transparent\)\] backdrop-blur-lg/g, "bg-[var(--rte-strip)]")
      .replace(/ ?(?:supports-backdrop-filter:)?backdrop-blur-(?:xs|sm|md|lg|xl)\b/g, "")
      .replace(/ shadow-(?:md|lg|xl|2xl)\b/g, "")
      // Accent text (links, mentions, reply toggles) brought towards the ink: readable on every surface (WCAG AA).
      // GitHub Light's orange and red tokens on a tinted code block fall under AA: nudged towards the ink.
      .replace(/color: var\(--shiki-light\);/g, "color: color-mix(in srgb, var(--shiki-light) 72%, var(--foreground));")
      .replace(/(\n\s*)color: var\(--primary\);/g, "$1color: color-mix(in srgb, var(--primary) 70%, var(--foreground));")
      .replace(/(?<![\w-])text-primary(?![\w-])/g, "text-[color-mix(in_srgb,var(--primary)_70%,var(--foreground))]"),

  async demo(item) {
    const code = curation.demos[item.name];
    return code ? { code, origin: "components/__demo__.tsx" } : null;
  },
  demoFiles: () => ({ "people.tsx": curation.people }),

  reportNotes: [
    `Read at commit ${SHA} of ${REPO}: ${STYLE} (built registry, Base UI style), packages/ui (popover, dropdown menu) and the docs demos.`,
    "New dependencies: 31 @tiptap/* packages 3.35.1, prettier 3.10.2 (code block formatting, loaded on demand), xss 1.0.17 (static renderer), all MIT.",
  ],
};
