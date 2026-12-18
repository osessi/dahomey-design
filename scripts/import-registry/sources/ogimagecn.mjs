// ogimagecn (https://ogimagecn.com): Open Graph image templates written as React components for Satori
// (next/og), MIT, Shadcn Labs. Read from the repository's built registry (public/r) at the pinned commit.
//
// - The templates are plain <div>s with inline styles (what Satori turns into a PNG): they render as they
//   are in a browser, so each preview is the 1200 × 630 card itself, offline, scaled into its frame.
// - Card colours are image colours (Satori has no CSS variables): kept as literals. Decorative radial glows
//   and gradient fills are flattened; the shade that keeps text readable over a photo stays.
// - Sample content is French and neutral; photos and products are Dahomey's own pictures.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { fetchText } from "../lib/fetch.mjs";

export const SHA = "4d3d108abd44856cc924a3c6e02a5d37d02d5457";
const REPO = "https://github.com/shadcn-labs/ogimagecn";
const RAW = `https://raw.githubusercontent.com/shadcn-labs/ogimagecn/${SHA}`;
const SITE = "https://ogimagecn.com/r/";
const here = dirname(fileURLToPath(import.meta.url));
const cache = join(here, "../.cache/ogimagecn/text");
const get = (path) => fetchText(`${RAW}/${path}`, cache);
const curation = JSON.parse(readFileSync(join(here, "ogimagecn.curation.json"), "utf8"));

const pascal = (slug) => slug.replace(/(^|-)(\w)/g, (_, __, c) => c.toUpperCase());

/** Decorative glows and gradient fills, flattened (the photo's legibility shade is kept). */
function flatten(code) {
  return code
    .replace(/\n\s*backgroundImage:\s*\n?\s*"radial-gradient\([^"]*\)",/g, "")
    .replace(/`radial-gradient\(circle at 50% 50%, rgba\(124,58,237,0\.2\), transparent 60%\)`/g, '"none"')
    .replace(/"linear-gradient\(135deg, #6366f1 0%, #a855f7 100%\)"/g, '"#6366f1"')
    .replace(/"linear-gradient\(135deg, #0f172a 0%, #1e3a8a 45%, #7c3aed 100%\)"/g, '"#0f172a"')
    .replace(/"linear-gradient\(135deg, #60EFFF, #0061FF\)"/g, '"#0061FF"')
    // Coloured glows under the logo tile and the dashboard: removed.
    .replace(/\n\s*boxShadow: "0 24px 80px rgba\(124,58,237,0\.33\)",/g, "")
    .replace(/\n\s*boxShadow: "0 -10px 80px rgba\(99,102,241,0\.25\)",/g, "")
    // The dashboard mock-up's copy.
    .replace(/(\n\s*)Revenue(\n)/, "$1Chiffre d'affaires$2")
    .replace(/(\n\s*)\$346,723(\n)/, "$1346 723 €$2");
}

export default {
  id: "ogimagecn",
  prefix: "og",
  name: "ogimagecn",
  homepage: "https://ogimagecn.com",
  registryUrl: `${REPO} (public/r)`,
  sourceUrls: [SITE],
  updatedAt: "2026-12-07",
  theme: false,
  licence: { spdx: "MIT", copyright: "Copyright (c) 2026 Shadcn Labs", url: `${REPO}/blob/${SHA}/LICENSE`, thirdParty: "" },
  page: {
    route: "ogimagecn",
    title: "ogimagecn",
    section: "composants",
    icon: "ogimagecn",
    lead: "des modèles d'images de partage (Open Graph, 1200 × 630) écrits en composants React pour Satori : article, nouveautés, produit, profil, évènement, chiffre clé, recette, citation, bibliothèque de composants. Chaque aperçu est la carte elle-même.",
  },
  preview: { size: "md", frame: [1200, 630] },
  categories: { cartes: "Images de partage" },
  title: (item) => curation.fr[item.name]?.[0] ?? item.title,
  describe: (d) => d,
  category: () => "cartes",
  listed: (item) => Boolean(curation.props[item.name]),
  exclude: {
    owner: "a real company's card (Owner, restaurants): its logo and pictures load from its own site",
    shiori: "a real app's card (Shiori): its logo loads from its own site",
  },

  async loadIndex() {
    const licence = await get("LICENSE");
    this.licence.thirdParty = [
      `- Source: ${this.homepage}, repository ${REPO} at commit ${SHA}: the built registry (\`public/r/*.json\`).`,
      "- Licence: MIT, « Copyright (c) 2026 Shadcn Labs » (LICENSE of the repository, reproduced below).",
      "- Used in: `registry/dahomey/ogimagecn/`, installed into `components/dahomey/ogimagecn/`; demos in `components/imported/demos/ogimagecn/` (site previews only).",
      "- Changes (every file carries a notice saying it was adapted): Dahomey paths; decorative radial glows and gradient fills flattened; French, neutral sample content in the demos.",
      "",
      "```text",
      licence.trimEnd(),
      "```",
    ].join("\n");
    const index = JSON.parse(await get("public/r/registry.json"));
    const items = [];
    for (const entry of index.items) {
      const item = JSON.parse(await get(`public/r/${entry.name}.json`));
      const [title, description] = curation.fr[entry.name] ?? [item.title, item.description];
      const registryDependencies = (item.registryDependencies ?? []).map((d) => (d.startsWith(SITE) ? d.slice(SITE.length).replace(/\.json$/, "") : d));
      items.push({ ...item, title, description, registryDependencies });
    }
    return { items };
  },

  transformSource: (code) => flatten(code),

  async demo(item) {
    const props = curation.props[item.name];
    if (!props) return null;
    const name = pascal(item.name);
    return {
      code: [
        `import { ${name} } from "@/components/og/${item.name}";`,
        "",
        `const props = ${JSON.stringify(props, null, 2)};`,
        "",
        "export default function Demo() {",
        `  return <div data-og-card="" style={{ width: 1200, height: 630, display: "flex" }}><${name} {...props} /></div>;`,
        "}",
        "",
      ].join("\n"),
      origin: "components/og/__demo__.tsx",
    };
  },

  reportNotes: [`Read at commit ${SHA} of ${REPO}: public/r. No new dependency.`],
};
