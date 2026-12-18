// mdxcn (https://mdxcn.dev): Markdown-friendly components drawn with text glyphs (callouts, steps, shell
// sessions, changelogs, and charts, tables and diagrams made of characters), MIT, Keshav Bagaade. Read from
// the repository's built registry (public/r) at the pinned commit below; the previews are the docs'
// examples (components/docs/examples.tsx), written again with French, neutral sample content.
//
// - No MDX compiler is needed: every component reads plain React children (<ul>, <table>, <pre>…) or props,
//   which is what MDX hands it. The previews pass JSX children, offline.
// - Colours: the source's own --graph-* palette is mapped to Dahomey's tokens (accent → --primary,
//   second and third series → --brand-2 / --brand-3, frame and muted ink → the foreground), so the figures
//   follow the site's ten themes. The dashed frame is drawn with repeating gradients: a functional line,
//   not a decorative gradient.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { fetchText } from "../lib/fetch.mjs";

export const SHA = "b90cfb6e84e71384029062092491224bce4e9aa9";
const REPO = "https://github.com/shadcn-labs/mdxcn";
const RAW = `https://raw.githubusercontent.com/shadcn-labs/mdxcn/${SHA}`;
const here = dirname(fileURLToPath(import.meta.url));
const cache = join(here, "../.cache/mdxcn/text");
const get = (path) => fetchText(`${RAW}/${path}`, cache);
const curation = JSON.parse(readFileSync(join(here, "mdxcn.curation.json"), "utf8"));

/** The --graph-* palette on Dahomey's tokens; the source's values stay as the fallback outside Dahomey. */
const CSS = {
  "@theme inline": {
    "--color-graph-accent": "var(--graph-accent)",
    "--color-graph-accent-2": "var(--graph-accent-2)",
    "--color-graph-accent-3": "var(--graph-accent-3)",
    "--color-graph-frame": "var(--graph-frame)",
    "--color-graph-muted": "var(--graph-muted)",
    "--color-graph-faint": "var(--graph-faint)",
    "--color-contrast-14": "var(--contrast-14)",
    "--color-contrast-23": "var(--contrast-23)",
    "--color-contrast-45": "var(--contrast-45)",
    "--color-contrast-70": "var(--contrast-70)",
  },
  ":root": {
    "--graph-accent": "color-mix(in oklab, var(--primary) 72%, var(--foreground))",
    "--graph-accent-2": "var(--brand-2, oklch(0.58 0.14 70))",
    "--graph-accent-3": "var(--brand-3, oklch(0.5 0.12 165))",
    "--graph-frame": "color-mix(in oklab, var(--foreground) 34%, transparent)",
    "--graph-muted": "var(--muted-foreground)",
    "--graph-faint": "color-mix(in oklab, var(--foreground) 16%, transparent)",
    "--contrast-14": "color-mix(in oklab, var(--foreground) 14%, var(--background))",
    "--contrast-23": "color-mix(in oklab, var(--foreground) 23%, var(--background))",
    "--contrast-45": "color-mix(in oklab, var(--foreground) 55%, var(--background))",
    "--contrast-70": "color-mix(in oklab, var(--foreground) 80%, var(--background))",
  },
};

const ITEM_CSS = {
  "@utility graph-frame": {
    "background-image":
      "repeating-linear-gradient(to right, var(--graph-frame) 0 2px, transparent 2px 7px), repeating-linear-gradient(to bottom, var(--graph-frame) 0 2px, transparent 2px 7px), repeating-linear-gradient(to right, var(--graph-frame) 0 2px, transparent 2px 7px), repeating-linear-gradient(to bottom, var(--graph-frame) 0 2px, transparent 2px 7px)",
    "background-repeat": "repeat-x, repeat-y, repeat-x, repeat-y",
    "background-position": "0 0, 100% 0, 0 100%, 0 0",
    "background-size": "100% 1px, 1px 100%, 100% 1px, 1px 100%",
  },
  "@utility graph-rule": { height: "1px", "background-image": "repeating-linear-gradient(to right, var(--graph-frame) 0 2px, transparent 2px 7px)" },
  "@utility graph-rule-y": { width: "1px", "background-image": "repeating-linear-gradient(to bottom, var(--graph-frame) 0 2px, transparent 2px 7px)" },
};

export const SITE_CSS = { ...CSS, ...ITEM_CSS };

/**
 * What an install adds to the project's stylesheet. The shadcn CLI writes rules and @utility blocks but not
 * a bare @theme block, so the colour utilities the components use are declared one by one.
 */
const INSTALL_CSS = {
  ":root": CSS[":root"],
  ...ITEM_CSS,
  ...Object.fromEntries(
    [["text-graph-accent", "--graph-accent"], ["text-graph-accent-2", "--graph-accent-2"], ["text-graph-accent-3", "--graph-accent-3"], ["text-graph-frame", "--graph-frame"], ["text-graph-muted", "--graph-muted"], ["text-graph-faint", "--graph-faint"]].map(([name, v]) => [`@utility ${name}`, { color: `var(${v})` }]),
  ),
  "@utility decoration-graph-frame": { "text-decoration-color": "var(--graph-frame)" },
};

/** Replaces each phrase of a file; a phrase that no longer matches stops the import (the source changed). */
function apply(code, pairs, where) {
  let out = code;
  for (const [from, to] of pairs) {
    if (!out.includes(from)) throw new Error(`mdxcn: copy for ${where} no longer applies: ${from}`);
    out = out.split(from).join(to);
  }
  return out;
}

const TAG = /<([A-Z]\w*)/g;

export default {
  id: "mdxcn",
  prefix: "mdx",
  name: "mdxcn",
  homepage: "https://mdxcn.dev",
  registryUrl: `${REPO} (public/r)`,
  updatedAt: "2026-12-07",
  licence: {
    spdx: "MIT",
    copyright: "Copyright (c) 2026 Keshav Bagaade",
    url: `${REPO}/blob/${SHA}/LICENSE`,
    thirdParty: "",
  },
  page: {
    route: "mdxcn",
    title: "mdxcn",
    section: "composants",
    icon: "mdxcn",
    lead: "des composants pour Markdown et MDX dessinés en caractères : encadrés, étapes, sessions de terminal, journaux de versions, et des graphiques, tableaux et schémas faits de glyphes dans un cadre en pointillés. On les écrit avec des listes et des tableaux, comme du texte.",
  },
  preview: { size: "md", interactive: false, categoryWidth: { contenu: 560, schemas: 560, donnees: 560, graphiques: 520, temps: 520 } },
  categories: curation.categories,
  title: (item) => curation.fr[item.name]?.[0] ?? item.title,
  describe: (d) => d,
  category: (item) => curation.category[item.name] ?? "contenu",
  listed: (item) => Boolean(curation.category[item.name]),
  exclude: curation.exclude,

  async loadIndex() {
    const licence = await get("LICENSE");
    this.licence.thirdParty = [
      `- Source: ${this.homepage}, repository ${REPO} at commit ${SHA}: the built registry (\`public/r/*.json\`) and the docs examples (\`components/docs/examples.tsx\`).`,
      "- Licence: MIT, « Copyright (c) 2026 Keshav Bagaade » (LICENSE of the repository, reproduced below).",
      "- Used in: `registry/dahomey/mdxcn/`, installed into `components/dahomey/mdxcn/`; demos in `components/imported/demos/mdxcn/` (site previews only); the site's palette mapping in `styles/mdxcn.css`.",
      "- Changes (every file carries a notice saying it was adapted): Dahomey paths; the --graph-* palette mapped to Dahomey's tokens; visible labels and number formats in French; the docs examples rewritten with French, neutral sample content.",
      "",
      "```text",
      licence.trimEnd(),
      "```",
    ].join("\n");
    const index = JSON.parse(await get("public/r/registry.json"));
    const items = [];
    for (const entry of index.items) {
      const item = JSON.parse(await get(`public/r/${entry.name}.json`));
      const [title, description] = curation.fr[entry.name] ?? [entry.title, entry.description];
      const { cssVars: _cssVars, ...rest } = item;
      items.push({ ...entry, ...rest, title, description, ...(item.css || item.cssVars ? { css: INSTALL_CSS } : {}) });
    }
    return { items };
  },

  transformSource(code, { file }) {
    let out = code.replace(/toLocaleString\("en-US"/g, 'toLocaleString("fr-FR"');
    const rel = file.path.replace(/^registry\/default\//, "");
    if (curation.copy[rel]) out = apply(out, curation.copy[rel], rel);
    return out;
  },

  // The docs example of each item, rewritten with French sample content, on the preview's surface.
  async demo(item) {
    const jsx = curation.demos[item.name];
    if (!jsx) return null;
    const names = [...new Set([...jsx.matchAll(TAG)].map((m) => m[1]))];
    const code = [
      `import { ${names.join(", ")} } from "@/registry/default/${item.name}/${item.name}";`,
      "",
      "export default function Demo() {",
      "  return (",
      '    <div className="w-full text-foreground" style={{ "--graph-surface": "var(--surface-2)" } as import("react").CSSProperties}>',
      jsx.replace(/^/gm, "      "),
      "    </div>",
      "  );",
      "}",
      "",
    ].join("\n");
    return { code, origin: `registry/default/${item.name}/__demo__.tsx` };
  },

  reportNotes: [
    `Read at commit ${SHA} of ${REPO}: public/r (built registry) and components/docs/examples.tsx (docs examples).`,
    "No new dependency: motion is already a site dependency.",
  ],
};
