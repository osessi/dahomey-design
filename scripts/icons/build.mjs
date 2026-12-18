#!/usr/bin/env node
/*
 * Builds the icon library of the site from the icon sets on npm (devDependencies
 * of the workspace root): normalises every icon to a 24×24 grid, sorts it into
 * the shared taxonomy, indexes its keywords, and writes compact JSON to
 * apps/www/public/icons/data (generated, not committed):
 *
 *   index.json     sets, categories, and per icon: name, set, category, chunk
 *   search.json    keyword vocabulary, French words, keywords of each icon
 *   chunks/N.json  drawings of the icons, in index order, about 100 kB each
 *
 * Usage: node scripts/icons/build.mjs [--force]
 * Skips the work when the output already matches the sets and this script.
 */
import { createHash } from "node:crypto";
import { mkdir, readFile, readdir, rename, rm, writeFile } from "node:fs/promises";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { LEXICON_FR } from "./lexicon-fr.mjs";
import { NODE_FILL, NODE_STROKE, UnsupportedSvg, encodeNodes, normalizeBody } from "./svg.mjs";
import {
  CATEGORIES,
  ICONOIR_CATEGORIES,
  PHOSPHOR_CATEGORIES,
  TABLER_CATEGORIES,
  anyWordCategory,
  isBrand,
  leadingCategory,
  tokens,
} from "./taxonomy.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../..");
const OUT = path.join(root, "apps/www/public/icons/data");
const CHUNK_BYTES = 100_000;

/**
 * The sets, in priority order: an icon whose drawing is identical to one of an
 * earlier set is left out. `exclude` drops a set's variants from its base icons;
 * `fill`, `duotone` and `weights` name the suffixes of its own variants.
 */
const SETS = [
  {
    id: "keyline",
    pkg: "@iconify-json/keyline-icons",
    name: "Keyline Icons",
    copyright: "Copyright (c) 2026 Keyline Icons",
    url: "https://github.com/keyline-icons/keyline-icons",
    exclude: /-(fill|duotone|two-tone)$|-sharp($|-)/,
    fill: "-fill",
    duotone: "-duotone",
  },
  {
    id: "lucide",
    pkg: "@iconify-json/lucide",
    name: "Lucide",
    copyright: "Copyright (c) 2026 Lucide Icons and Contributors; parts Copyright (c) 2013-present Cole Bemis (Feather, MIT)",
    url: "https://github.com/lucide-icons/lucide",
  },
  {
    id: "tabler",
    pkg: "@iconify-json/tabler",
    name: "Tabler Icons",
    copyright: "Copyright (c) 2020-2026 Paweł Kuna",
    url: "https://github.com/tabler/tabler-icons",
    exclude: /-filled$/,
    fill: "-filled",
  },
  {
    id: "phosphor",
    pkg: "@iconify-json/ph",
    name: "Phosphor Icons",
    copyright: "Copyright (c) 2023 Phosphor Icons",
    url: "https://github.com/phosphor-icons/core",
    exclude: /-(thin|light|bold|fill|duotone)$/,
    fill: "-fill",
    duotone: "-duotone",
    weights: ["-light", "-bold"],
  },
  {
    id: "iconoir",
    pkg: "@iconify-json/iconoir",
    name: "Iconoir",
    copyright: "Copyright (c) 2021 Luca Burgio",
    url: "https://github.com/iconoir-icons/iconoir",
    exclude: /-solid$/,
    fill: "-solid",
  },
  {
    id: "heroicons",
    pkg: "@iconify-json/heroicons",
    name: "Heroicons",
    copyright: "Copyright (c) Tailwind Labs, Inc.",
    url: "https://github.com/tailwindlabs/heroicons",
    exclude: /-(solid|20-solid|16-solid)$/,
    fill: "-solid",
  },
  {
    id: "mynaui",
    pkg: "@iconify-json/mynaui",
    name: "Myna UI Icons",
    copyright: "Copyright (c) Praveen Juge",
    url: "https://github.com/praveenjuge/mynaui-icons",
    exclude: /-solid$/,
    fill: "-solid",
  },
  {
    id: "hugeicons",
    pkg: "@iconify-json/hugeicons",
    name: "Hugeicons (free)",
    copyright: "Copyright (c) 2025 Hugeicons",
    url: "https://github.com/hugeicons/hugeicons",
  },
];

/** Licences accepted: permissive, no redistribution limit. */
const PERMISSIVE = new Set(["MIT", "ISC", "Apache-2.0", "CC0-1.0", "Unlicense"]);

/** Reads a JSON file of an installed package (some packages do not export them). */
const pkgJson = (name, file) => JSON.parse(readFileSync(path.join(root, "node_modules", name, file), "utf8"));
const pkgVersion = (name) => pkgJson(name, "package.json").version;

async function fingerprint() {
  const hash = createHash("sha256");
  for (const file of (await readdir(here)).sort()) {
    if (file.endsWith(".mjs")) hash.update(await readFile(path.join(here, file)));
  }
  for (const name of [...SETS.map((s) => s.pkg), "@tabler/icons", "lucide-static", "@phosphor-icons/core"]) {
    hash.update(`${name}@${pkgVersion(name)}`);
  }
  return hash.digest("hex").slice(0, 12);
}

/** Categories and tags the sets publish themselves, by set and icon name. */
async function setMetadata() {
  const tabler = pkgJson("@tabler/icons", "icons.json");
  const lucideTags = pkgJson("lucide-static", "tags.json");
  const { icons: phosphor } = await import("@phosphor-icons/core");
  const iconoir = pkgJson("@iconify-json/iconoir", "metadata.json");

  const category = { tabler: new Map(), phosphor: new Map(), iconoir: new Map() };
  const tags = { tabler: new Map(), lucide: new Map(), phosphor: new Map() };
  const phosphorBrands = new Set();

  for (const icon of Object.values(tabler)) {
    const c = TABLER_CATEGORIES[icon.category];
    if (c) category.tabler.set(icon.name, c);
    tags.tabler.set(icon.name, icon.tags ?? []);
  }
  for (const [name, list] of Object.entries(lucideTags)) tags.lucide.set(name, list);
  for (const icon of phosphor) {
    if (icon.categories.includes("brands")) phosphorBrands.add(icon.name);
    const match = PHOSPHOR_CATEGORIES.find(([key]) => icon.categories.includes(key));
    if (match) category.phosphor.set(icon.name, match[1]);
    tags.phosphor.set(icon.name, icon.tags.filter((t) => !t.startsWith("*")));
  }
  for (const [cat, names] of Object.entries(iconoir.categories ?? {})) {
    const c = ICONOIR_CATEGORIES[cat];
    if (c) for (const name of names) if (!category.iconoir.has(name)) category.iconoir.set(name, c);
  }
  // Any set's category for a name, as a hint for the sets that have none.
  const byName = new Map();
  for (const map of [category.tabler, category.phosphor, category.iconoir]) {
    for (const [name, c] of map) if (!byName.has(name)) byName.set(name, c);
  }
  // Brand logos the sets mark themselves: Phosphor's "brands", Iconoir's "Social"
  // (but for its few generic icons), Tabler's "Brand".
  const iconoirGeneric = /^(thumbs-(up|down)|hashtag|rss-feed.*|post(-solid)?|badge-check)$/;
  const brands = {
    phosphor: phosphorBrands,
    iconoir: new Set((iconoir.categories?.Social ?? []).filter((n) => !iconoirGeneric.test(n))),
    tabler: new Set(Object.values(tabler).filter((i) => i.category === "Brand").map((i) => i.name)),
  };
  return { category, tags, byName, brands };
}

function categoryOf(set, name, meta) {
  return (
    leadingCategory(name) ??
    meta.category[set]?.get(name) ??
    meta.byName.get(name) ??
    anyWordCategory(name) ??
    "divers"
  );
}

function keywordsOf(set, name, meta) {
  const words = new Set(tokens(name));
  const own = meta.tags[set]?.get(name) ?? (set === "keyline" ? meta.tags.lucide.get(name) : undefined) ?? [];
  for (const tag of own) for (const w of tokens(String(tag).replace(/[^a-z0-9\s-]/gi, " "))) if (w.length > 1) words.add(w);
  return [...words].slice(0, 28);
}

function normalize(json, name) {
  const icon = json.icons[name];
  if (!icon || icon.hidden) return null;
  const width = icon.width ?? json.width ?? json.info?.height ?? 16;
  const height = icon.height ?? json.height ?? json.info?.height ?? 16;
  try {
    return normalizeBody(icon.body, width, height);
  } catch (error) {
    if (error instanceof UnsupportedSvg) return null;
    throw error;
  }
}

async function main() {
  const force = process.argv.includes("--force");
  const version = await fingerprint();
  if (!force) {
    try {
      const current = JSON.parse(await readFile(path.join(OUT, "index.json"), "utf8"));
      if (current.v === version) {
        console.log(`icons: up to date (${current.total} icons, ${current.sets.length} sets)`);
        return;
      }
    } catch {
      // No output yet.
    }
  }

  const meta = await setMetadata();
  const seen = new Map();
  const icons = [];
  const sets = [];

  for (const [setIndex, set] of SETS.entries()) {
    const json = pkgJson(set.pkg, "icons.json");
    const info = pkgJson(set.pkg, "info.json");
    if (!PERMISSIVE.has(info.license.spdx)) throw new Error(`${set.name}: licence ${info.license.spdx} is not accepted`);
    const stats = { brands: 0, unsupported: 0, duplicates: 0 };
    let count = 0;

    for (const name of Object.keys(json.icons)) {
      if (set.exclude?.test(name)) continue;
      if (isBrand(name, set.id) || meta.brands[set.id]?.has(name)) {
        stats.brands++;
        continue;
      }
      const base = normalize(json, name);
      if (!base || base.nodes.length === 0) {
        if (!json.icons[name]?.hidden) stats.unsupported++;
        continue;
      }
      const kind = base.stroked ? undefined : "f";
      const fallback = kind === "f" ? NODE_FILL : NODE_STROKE;
      const data = { b: encodeNodes(base.nodes, fallback) };
      if (kind) data.k = kind;

      const key = JSON.stringify(data.b);
      if (seen.has(key)) {
        stats.duplicates++;
        continue;
      }
      seen.set(key, `${set.id}-${name}`);

      if (set.fill) {
        const fill = normalize(json, name + set.fill);
        if (fill?.nodes.length) data.f = encodeNodes(fill.nodes, NODE_FILL);
      }
      if (set.duotone) {
        const duo = normalize(json, name + set.duotone);
        if (duo?.nodes.length) data.d = encodeNodes(duo.nodes, fallback);
      }
      if (set.weights) {
        const weights = set.weights.map((suffix) => normalize(json, name + suffix));
        if (weights.every((w) => w?.nodes.length)) data.w = weights.map((w) => encodeNodes(w.nodes, NODE_FILL));
      }

      icons.push({
        name,
        set: setIndex,
        category: categoryOf(set.id, name, meta),
        keywords: keywordsOf(set.id, name, meta),
        data,
      });
      count++;
    }

    sets.push({
      id: set.id,
      name: set.name,
      license: info.license.spdx,
      copyright: set.copyright,
      url: set.url,
      licenseUrl: `/licenses/icons/${set.id}.txt`,
      version: info.version ?? null,
      pkg: `${set.pkg}@${pkgVersion(set.pkg)}`,
      count,
      ...stats,
    });
  }

  // Display order: category, then name, then set priority.
  const catIndex = new Map(CATEGORIES.map((c, i) => [c.id, i]));
  icons.sort(
    (a, b) => catIndex.get(a.category) - catIndex.get(b.category) || a.name.localeCompare(b.name) || a.set - b.set,
  );

  // Chunks of drawings, about CHUNK_BYTES each.
  const chunks = [[]];
  let size = 0;
  for (const icon of icons) {
    const bytes = JSON.stringify(icon.data).length;
    if (size + bytes > CHUNK_BYTES && chunks.at(-1).length) {
      chunks.push([]);
      size = 0;
    }
    icon.chunk = chunks.length - 1;
    chunks.at(-1).push(icon.data);
    size += bytes + 1;
  }

  // Keyword vocabulary.
  const vocab = new Map();
  const wordId = (w) => {
    if (!vocab.has(w)) vocab.set(w, vocab.size);
    return vocab.get(w);
  };
  const keywordIds = icons.map((icon) => icon.keywords.map(wordId));
  const words = [...vocab.keys()];
  const fr = {};
  for (const w of words) if (LEXICON_FR.has(w)) fr[w] = LEXICON_FR.get(w);

  const categories = CATEGORIES.map((c) => ({ ...c, count: icons.filter((i) => i.category === c.id).length })).filter(
    (c) => c.count > 0,
  );
  const flags = icons.map((i) => (i.data.f ? 1 : 0) | (i.data.d ? 2 : 0) | (i.data.k === "f" ? 4 : 0));
  const index = {
    v: version,
    total: icons.length,
    chunks: chunks.length,
    sets,
    categories,
    names: icons.map((i) => i.name).join("|"),
    set: icons.map((i) => i.set),
    cat: icons.map((i) => categories.findIndex((c) => c.id === i.category)),
    chunk: icons.map((i) => i.chunk),
    flags,
  };

  // Written aside, then swapped in with renames: a reader (or a second run)
  // never sees a half-written output.
  const tmp = `${OUT}.tmp-${process.pid}`;
  const old = `${OUT}.old-${process.pid}`;
  await rm(tmp, { recursive: true, force: true });
  await mkdir(path.join(tmp, "chunks"), { recursive: true });
  await writeFile(path.join(tmp, "search.json"), JSON.stringify({ v: version, words, fr, icons: keywordIds }));
  await Promise.all(chunks.map((c, i) => writeFile(path.join(tmp, "chunks", `${i}.json`), JSON.stringify(c))));
  await writeFile(path.join(tmp, "index.json"), JSON.stringify(index));
  await rename(OUT, old).catch(() => undefined);
  await rename(tmp, OUT);
  await rm(old, { recursive: true, force: true });

  console.log(`icons: ${icons.length} icons from ${sets.length} sets, ${chunks.length} chunks`);
  for (const s of sets) {
    console.log(
      `  ${s.id.padEnd(10)} ${String(s.count).padStart(5)}  (${s.license}; left out: ${s.brands} brands, ${s.duplicates} duplicates, ${s.unsupported} unsupported)`,
    );
  }
}

await main();
