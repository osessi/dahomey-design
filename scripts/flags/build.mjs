#!/usr/bin/env node
/*
 * Builds the flag collection of the site (/drapeaux):
 *
 *   flag-icons (MIT, npm)     4:3 and 1:1 drawings of every ISO 3166-1 country
 *                             and of a few regions and organisations
 *   circle-flags (MIT, npm)   circular drawings, and regions, peoples and
 *                             historical flags the others lack
 *   Wikimedia Commons         public-domain files (commons.json, checked by
 *                             SHA-1): US states, Canadian provinces, Australian
 *                             and German states, organisations, pride flags,
 *                             maritime signal flags
 *   catalogue.mjs             names, kinds, places; two plain flags drawn here
 *
 * Every file is cleaned and checked (scripts/shared/svg-clean.mjs). Names: the
 * catalogue, flag-icons (English) and the platform's ICU data (French); codes
 * and regions: UN M49 (m49.json). Writes apps/www/public/flags/data (generated,
 * not committed): index.json, and svg/<rect|square|circle>/<id>.svg.
 *
 * Usage: node scripts/flags/build.mjs [--force]
 */
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { mkdir, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { cleanSvg, innerOf, RefusedSvg, viewBoxOf } from "../shared/svg-clean.mjs";
import { download, fileWithSha1 } from "../shared/sources.mjs";
import { CIRCLE_EXTRA, COMMONS, CONTINENTS, DRAWN, FLAG_ICONS_EXTRA, ISO_EXTRA, KINDS, LEFT_OUT } from "./catalogue.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../..");
const OUT = path.join(root, "apps/www/public/flags/data");
const FLAG_ICONS = path.join(root, "node_modules/flag-icons");
const CIRCLE_FLAGS = path.join(root, "node_modules/circle-flags/flags");

const readJson = (file) => JSON.parse(readFileSync(file, "utf8"));

/** English names where flag-icons' differ from the usual form. */
const EN_NAMES = { ax: "Åland Islands", sh: "Saint Helena, Ascension and Tristan da Cunha", tr: "Türkiye" };
/** French names where the platform's are abbreviated. */
const FR_NAMES = { hk: "Hong Kong", mo: "Macao", va: "Vatican", um: "Îles mineures éloignées des États-Unis" };

/** A registry-safe id: lowercase letters, digits and single hyphens. */
export const flagId = (key) => key.toLowerCase().replace(/^other\//, "").replace(/_/g, "-");
export const VALID_ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** The 4:3 or 1:1 frame of a drawing of another shape: cropped to fill, or whole. */
export function framed(svg, width, height, fit) {
  const [x, y, w, h] = viewBoxOf(svg);
  const aspect = fit === "meet" ? "xMidYMid meet" : "xMidYMid slice";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}"><svg width="${width}" height="${height}" viewBox="${x} ${y} ${w} ${h}" preserveAspectRatio="${aspect}">${innerOf(svg)}</svg></svg>`;
}

/** A circle-flags drawing without its circular mask: the square it is drawn on. */
export function unmasked(svg) {
  return svg.replace(/<mask id="[^"]+"><circle cx="256" cy="256" r="256" fill="#fff"\/><\/mask><g mask="url\(#[^"]+\)">([\s\S]*)<\/g><\/svg>$/, "$1</svg>");
}

async function commonsFile(id, meta) {
  const cached = await fileWithSha1([meta.url], meta.sha1, `commons-${id}.svg`);
  if (cached) return cached.toString("utf8");
  // The file changed on Commons since sync.mjs: find the pinned revision in its history.
  const params = new URLSearchParams({
    action: "query",
    format: "json",
    prop: "imageinfo",
    iiprop: "sha1|url",
    iilimit: "50",
    titles: `File:${meta.file}`,
  });
  const data = JSON.parse((await download(`https://commons.wikimedia.org/w/api.php?${params}`)).toString("utf8"));
  const revisions = Object.values(data.query.pages)[0]?.imageinfo ?? [];
  const pinned = revisions.find((r) => r.sha1 === meta.sha1);
  const found = pinned ? await fileWithSha1([pinned.url], meta.sha1, `commons-${id}.svg`) : null;
  if (!found) throw new Error(`${id}: the pinned revision of ${meta.file} is gone; run scripts/flags/sync.mjs`);
  return found.toString("utf8");
}

function fingerprint() {
  const hash = createHash("sha256");
  for (const file of readdirSync(here).filter((f) => /\.(mjs|json)$/.test(f)).sort()) hash.update(readFileSync(path.join(here, file)));
  hash.update(readFileSync(path.join(root, "scripts/shared/svg-clean.mjs")));
  for (const pkg of ["flag-icons", "circle-flags", "svgo"]) hash.update(`${pkg}@${readJson(path.join(root, "node_modules", pkg, "package.json")).version}`);
  return hash.digest("hex").slice(0, 12);
}

async function main() {
  const v = fingerprint();
  const indexFile = path.join(OUT, "index.json");
  if (!process.argv.includes("--force") && existsSync(indexFile)) {
    try {
      if (readJson(indexFile).v === v) {
        console.log(`flags: up to date (${v})`);
        return;
      }
    } catch {
      // Rebuild.
    }
  }

  const m49 = readJson(path.join(here, "m49.json"));
  const commons = readJson(path.join(here, "commons.json"));
  const frNames = new Intl.DisplayNames(["fr"], { type: "region" });
  const flagIconsVersion = readJson(path.join(FLAG_ICONS, "package.json")).version;
  const circleVersion = readJson(path.join(root, "node_modules/circle-flags/package.json")).version;

  const tmp = `${OUT}.tmp`;
  await rm(tmp, { recursive: true, force: true });
  for (const shape of ["rect", "square", "circle"]) await mkdir(path.join(tmp, "svg", shape), { recursive: true });

  /** id → entry */
  const flags = new Map();
  const refused = [];
  let bytes = 0;

  async function put(id, shape, svg, source) {
    try {
      const clean = cleanSvg(svg, `f-${id}-${shape}`, { precision: 2 });
      await writeFile(path.join(tmp, "svg", shape, `${id}.svg`), clean);
      bytes += clean.length;
      flags.get(id).shapes[shape] = source;
      return clean;
    } catch (error) {
      if (!(error instanceof RefusedSvg)) throw error;
      refused.push(`${id} ${shape}: ${error.message}`);
      return null;
    }
  }

  const add = (id, data) => {
    if (!VALID_ID.test(id)) throw new Error(`invalid id ${id}`);
    if (flags.has(id)) throw new Error(`duplicate flag ${id}`);
    flags.set(id, { id, shapes: {}, ...data });
    return flags.get(id);
  };

  // 1. flag-icons: ISO 3166-1 countries and its own extras.
  for (const c of readJson(path.join(FLAG_ICONS, "country.json"))) {
    if (c.code === "xx") continue;
    const id = c.code;
    const extra = FLAG_ICONS_EXTRA[id];
    if (!c.iso && !extra) throw new Error(`flag-icons ${id} has no catalogue entry`);
    if (c.iso) {
      const facts = m49[id] ?? ISO_EXTRA[id];
      if (!facts) throw new Error(`no M49 facts for ${id}`);
      add(id, {
        kind: "country",
        en: EN_NAMES[id] ?? c.name,
        fr: FR_NAMES[id] ?? frNames.of(id.toUpperCase()),
        alpha2: id.toUpperCase(),
        alpha3: facts.alpha3,
        numeric: facts.numeric,
        continent: facts.continent,
        region: facts.region,
      });
    } else {
      add(id, { ...extra, alpha2: extra.alpha2 ?? null });
    }
    await put(id, "rect", readFileSync(path.join(FLAG_ICONS, "flags/4x3", `${id}.svg`), "utf8"), "flag-icons");
    await put(id, "square", readFileSync(path.join(FLAG_ICONS, "flags/1x1", `${id}.svg`), "utf8"), "flag-icons");
  }

  // 2. Wikimedia Commons (public domain, pinned by SHA-1) and the flags drawn here.
  for (const entry of COMMONS) {
    const meta = commons[entry.id];
    if (!meta) {
      refused.push(`${entry.id}: no free file (see commons.json)`);
      continue;
    }
    const { id, title: _title, fit = "slice", ...data } = entry;
    const flag = flags.get(id) ?? add(id, { ...data, alpha2: null });
    flag.commons = { file: meta.file, page: meta.page, license: meta.license, author: meta.author };
    let source;
    try {
      source = cleanSvg(await commonsFile(id, meta), `f-${id}-src`, { precision: 2 });
    } catch (error) {
      if (!(error instanceof RefusedSvg)) throw error;
      refused.push(`${id}: ${error.message}`);
      continue;
    }
    const [, , w, h] = viewBoxOf(source);
    flag.ratio = Math.round((w / h) * 1000) / 1000;
    flag.fit = fit;
    if (!flag.shapes.rect) await put(id, "rect", framed(source, 640, 480, fit), "commons");
    if (fit === "slice" && !flag.shapes.square) await put(id, "square", framed(source, 512, 512, fit), "commons");
  }
  for (const [id, drawn] of Object.entries(DRAWN)) {
    const { rect, square, ...data } = drawn;
    add(id, { ...data, alpha2: null });
    await put(id, "rect", rect, "dahomey");
    await put(id, "square", square, "dahomey");
  }

  // 3. circle-flags: circles of what exists, and what only it has.
  const circleFiles = [
    ...readdirSync(CIRCLE_FLAGS).filter((f) => f.endsWith(".svg")).map((f) => f.slice(0, -4)),
    ...readdirSync(path.join(CIRCLE_FLAGS, "other")).filter((f) => f.endsWith(".svg")).map((f) => `other/${f.slice(0, -4)}`),
  ];
  const unknown = [];
  for (const key of circleFiles.sort()) {
    if (key === "xx" || LEFT_OUT[key]) continue;
    const svg = readFileSync(path.join(CIRCLE_FLAGS, `${key}.svg`), "utf8");
    const extra = CIRCLE_EXTRA[key];
    let id = flags.has(key) ? key : null;
    if (extra?.same) {
      id = extra.same;
      if (!flags.has(id)) {
        unknown.push(`${key} → ${id} (missing target)`);
        continue;
      }
    } else if (!id && extra) {
      id = flagId(key);
      add(id, { ...extra, alpha2: extra.alpha2 ?? null });
    } else if (!id) {
      unknown.push(key);
      continue;
    }
    const flag = flags.get(id);
    if (!flag.shapes.circle) await put(id, "circle", svg, "circle-flags");
    // A flag only circle-flags draws: its square is the circle's, unmasked.
    if (!flag.shapes.square && !flag.shapes.rect) await put(id, "square", unmasked(svg), "circle-flags");
  }
  if (unknown.length) throw new Error(`circle-flags files with no catalogue entry: ${unknown.join(", ")}`);

  // 4. Places: subdivisions take their parent's; others keep their own continent.
  for (const flag of flags.values()) {
    if (flag.parent) {
      const parent = flags.get(flag.parent);
      if (!parent) throw new Error(`${flag.id}: unknown parent ${flag.parent}`);
      flag.continent ??= parent.continent;
      flag.region ??= parent.region;
    }
    flag.region ??= null;
    if (!CONTINENTS[flag.continent]) throw new Error(`${flag.id}: no continent`);
    if (!flag.en || !flag.fr) throw new Error(`${flag.id}: missing a name`);
  }

  const kindOrder = Object.keys(KINDS);
  const list = [...flags.values()]
    .filter((f) => Object.keys(f.shapes).length > 0)
    .sort((a, b) => kindOrder.indexOf(a.kind) - kindOrder.indexOf(b.kind) || a.fr.localeCompare(b.fr, "fr"));

  const count = (key) => {
    const map = new Map();
    for (const f of list) map.set(f[key], (map.get(f[key]) ?? 0) + 1);
    return map;
  };
  const kinds = count("kind");
  const continents = count("continent");
  const regionMap = new Map();
  for (const f of list) {
    if (!f.region) continue;
    const r = regionMap.get(f.region[0]) ?? { id: f.region[0].toLowerCase().replace(/[^a-z]+/g, "-"), en: f.region[0], fr: f.region[1], continent: f.continent, count: 0 };
    r.count++;
    regionMap.set(f.region[0], r);
  }
  const bySource = {};
  for (const f of list) for (const s of Object.values(f.shapes)) bySource[s] = (bySource[s] ?? 0) + 1;
  const flagsBySource = {};
  for (const f of list) for (const s of new Set(Object.values(f.shapes))) flagsBySource[s] = (flagsBySource[s] ?? 0) + 1;

  const index = {
    v,
    total: list.length,
    iso: list.filter((f) => f.kind === "country" && f.alpha3).length,
    sources: [
      { id: "flag-icons", name: "flag-icons", url: "https://github.com/lipis/flag-icons", version: flagIconsVersion, license: "MIT", copyright: "Copyright (c) 2013 Panayiotis Lipiridis", flags: flagsBySource["flag-icons"] ?? 0 },
      { id: "circle-flags", name: "circle-flags", url: "https://github.com/HatScripts/circle-flags", version: circleVersion, license: "MIT", copyright: "Copyright (c) 2026 HatScripts", flags: flagsBySource["circle-flags"] ?? 0 },
      { id: "commons", name: "Wikimedia Commons", url: "https://commons.wikimedia.org", version: null, license: "Public domain", copyright: null, flags: flagsBySource.commons ?? 0 },
      { id: "dahomey", name: "Dahomey Design", url: "https://github.com/osessi/dahomey-design", version: null, license: "MIT", copyright: null, flags: flagsBySource.dahomey ?? 0 },
    ],
    kinds: kindOrder.filter((k) => kinds.has(k)).map((id) => ({ id, en: KINDS[id][0], fr: KINDS[id][1], count: kinds.get(id) })),
    continents: Object.keys(CONTINENTS).filter((k) => continents.has(k)).map((id) => ({ id, en: CONTINENTS[id][0], fr: CONTINENTS[id][1], count: continents.get(id) })),
    regions: [...regionMap.values()].sort((a, b) => a.fr.localeCompare(b.fr, "fr")),
    flags: list.map((f) => ({
      id: f.id,
      kind: f.kind,
      en: f.en,
      fr: f.fr,
      ...(f.alpha2 ? { alpha2: f.alpha2 } : {}),
      ...(f.alpha3 ? { alpha3: f.alpha3, numeric: f.numeric } : {}),
      continent: f.continent,
      region: f.region ? f.region[0].toLowerCase().replace(/[^a-z]+/g, "-") : null,
      ...(f.parent ? { parent: f.parent } : {}),
      shapes: f.shapes,
      ...(f.commons ? { commons: f.commons } : {}),
      ...(f.ratio ? { ratio: f.ratio, fit: f.fit } : {}),
    })),
  };
  await writeFile(path.join(tmp, "index.json"), JSON.stringify(index));
  await writeFile(path.join(tmp, "report.json"), JSON.stringify({ v, total: list.length, kinds: Object.fromEntries(kinds), bySource, flagsBySource, refused, leftOut: LEFT_OUT }, null, 2));
  await rm(OUT, { recursive: true, force: true });
  await rename(tmp, OUT);
  console.log(
    `flags: ${list.length} (${index.kinds.map((k) => `${k.id} ${k.count}`).join(", ")}); files ${JSON.stringify(bySource)}, ${(bytes / 1e6).toFixed(1)} MB; ${refused.length} refused`,
  );
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    console.error(error);
    process.exit(1);
  });
}

export { main as buildFlags };
