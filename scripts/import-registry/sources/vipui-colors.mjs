// The colour scales of the « Thèmes et palettes » page, from vip/ui's 18 scales (MIT, pinned commit):
// twelve steps each, in light and dark, in OKLCH. Two are left out: gold, and bronze its muted metal
// neighbour (no gold in Dahomey). vip/ui's 13 full themes are not imported: they would replace the
// project's background, surfaces and primary, which Dahomey's own ten themes own.
//   apps/www/lib/colors/scales.json     what the page shows
//   apps/www/registry-colors.json       one installable item per scale: --<name>-1…12 and bg-<name>-1…12
//   node scripts/import-registry/sources/vipui-colors.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createFetcher } from "../lib/fetch.mjs";
import { RAW } from "./vipui-kit.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const www = join(here, "../../../apps/www");
const fetcher = createFetcher(join(here, "../.cache/vipui"));
const homepage = JSON.parse(readFileSync(join(www, "registry.json"), "utf8")).homepage;

/** slug, French name, kind, what it is for. */
const SCALES = [
  ["gray", "Gris", "neutral", "Fonds, bordures et texte. Sans aucune teinte, il ne colore pas les autres."],
  ["slate", "Ardoise", "neutral", "Un neutre froid, à marier avec le bleu, l'indigo ou le cyan."],
  ["sage", "Sauge", "neutral", "Un neutre vert, à marier avec le vert ou la sarcelle."],
  ["mauve", "Mauve", "neutral", "Un neutre violacé, à marier avec le rouge, le violet, la prune ou le rose."],
  ["sand", "Sable", "neutral", "Un neutre chaud, à marier avec l'orange."],
  ["red", "Rouge", "accent", "Erreurs et actions destructives."],
  ["orange", "Orange", "accent", "Avertissements et urgences qui ne doivent pas passer pour des erreurs."],
  ["yellow", "Jaune", "accent", "Surlignage et attention. Le texte sur l'étape 9 est foncé dans les deux modes."],
  ["green", "Vert", "accent", "Réussite et confirmation."],
  ["teal", "Sarcelle", "accent", "Accents calmes et données."],
  ["cyan", "Cyan", "accent", "Accents froids et information."],
  ["blue", "Bleu", "accent", "Liens, focus et actions principales."],
  ["indigo", "Indigo", "accent", "Un bleu profond pour une marque ou l'action principale."],
  ["violet", "Violet", "accent", "Accents et catégories qui doivent se distinguer du bleu."],
  ["plum", "Prune", "accent", "Un violet riche pour une marque ou des accents expressifs."],
  ["pink", "Rose", "accent", "Étiquettes, surlignage et accents expressifs."],
];

const scales = [];
const items = [];
for (const [slug, name, kind, use] of SCALES) {
  const item = await fetcher.getJson(`${RAW}/public/r/${slug}.json`);
  const ramp = (mode) => Array.from({ length: 12 }, (_, i) => item.cssVars[mode][`${slug}-${i + 1}`]);
  scales.push({ slug, name, kind, use, light: ramp("light"), dark: ramp("dark") });
  items.push({
    name: `echelle-${slug}`,
    type: "registry:theme",
    title: `Échelle ${name.toLowerCase()}`,
    description: `${use} Douze étapes en OKLCH, en clair et en sombre : --${slug}-1 à --${slug}-12 et les classes bg-${slug}-1, text-${slug}-11…`,
    docs: `L'échelle ajoute --${slug}-1 à --${slug}-12 pour le mode clair et le mode sombre, sans toucher à tes autres variables. Les classes comme bg-${slug}-3 marchent après l'installation. Aperçu : ${homepage}/docs/themes#échelles-de-couleurs`,
    cssVars: item.cssVars,
    files: [],
    meta: { licence: "MIT, Copyright (c) 2026 vip/ui contributors", source: "vipui" },
  });
}

writeFileSync(join(www, "lib/colors/scales.json"), `${JSON.stringify(scales, null, 1)}\n`);
writeFileSync(join(www, "registry-colors.json"), `${JSON.stringify({ $schema: "https://ui.shadcn.com/schema/registry.json", name: "dahomey", homepage, items }, null, 2)}\n`);
const pkgPath = join(www, "package.json");
const pkg = readFileSync(pkgPath, "utf8");
if (!pkg.includes("registry-colors.json")) writeFileSync(pkgPath, pkg.replace(/("registry:build": ")/, "$1shadcn build registry-colors.json && "));
console.log(`${scales.length} scales`);
