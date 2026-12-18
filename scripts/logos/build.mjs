#!/usr/bin/env node
/*
 * Builds the brand logo collection of the site (/logos) from two open
 * collections, pinned to a commit and downloaded once into the cache:
 *
 *   SVGL (pheralb/svgl, MIT): every logo, its categories, light/dark and
 *   wordmark variants, the brand's site and guidelines when SVGL lists them.
 *   Logoforge (terravidhal/logoforge, MIT): only brands SVGL lacks, and only
 *   files Logoforge publishes under CC0 or as public domain (never the files
 *   it marks "trademark", taken from brand sites without a licence).
 *   Simple Icons (simple-icons/simple-icons, CC0): brands neither has, as
 *   « Outils et intégrations », in their official colour (scripts/logos/simple-icons.mjs).
 *
 * Every file is optimised, its ids prefixed and checked against an allowlist
 * (scripts/shared/svg-clean.mjs); a refused file leaves its logo out. Writes
 * apps/www/public/logos/data (generated, not committed):
 *
 *   index.json        sources, categories, and every logo with its variants
 *   svg/<file>.svg    the cleaned drawings
 *
 * Usage: node scripts/logos/build.mjs [--force]
 */
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { mkdir, readdir, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as acorn from "acorn";
import { cleanSvg, RefusedSvg } from "../shared/svg-clean.mjs";
import { githubAt } from "../shared/sources.mjs";
import { CATEGORIES, LOGOFORGE_CATEGORY, SVGL_CATEGORY } from "./categories.mjs";
import { slugify } from "./slugify.mjs";
import { curationOf } from "./simple-icons-curation-index.mjs";
import { createBrandMatcher, iconColours, iconSvg, licenseRefusal, otherNames, readSimpleIconsData, SIMPLE_ICONS, simpleIconSlug } from "./simple-icons.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../..");
const OUT = path.join(root, "apps/www/public/logos/data");

/** Upstream pins. Bump deliberately, rebuild and read the report. */
export const SOURCES = {
  svgl: {
    id: "svgl",
    name: "SVGL",
    repo: "pheralb/svgl",
    sha: "6c10b9ecc11b3f088d2f2af76f51e35e8e68b02d",
    url: "https://svgl.app",
    license: "MIT",
    copyright: "Copyright (c) 2022 Pablo Hdez",
  },
  logoforge: {
    id: "logoforge",
    name: "Logoforge",
    repo: "terravidhal/logoforge",
    sha: "9234ee7ef782e8ee298601dd14075ed770337652",
    url: "https://logoforge.terravidhal.me",
    license: "MIT",
    copyright: "Copyright (c) 2026 Vidhal Elame",
  },
  simpleIcons: SIMPLE_ICONS,
};

/** Logoforge brands SVGL has under another name. */
const SAME_AS_SVGL = new Set(["Google Colab"]);

/** Licences of Logoforge files that may be redistributed. */
const FREE_FILE = new Set(["CC0-1.0", "public-domain"]);

/** A brand name for matching: no accents, no spaces, no common parent prefix. */
export function brandKey(name) {
  return slugify(name)
    .replace(/^(adobe|aws|amazon|google|microsoft|apple|the)-/, "")
    .replace(/-(js|io|dev|app|ai|hq|inc|cloud)$/, "")
    .replace(/-/g, "");
}

const hostOf = (url) => {
  try {
    const u = new URL(url);
    return (u.hostname.replace(/^www\./, "") + u.pathname.replace(/\/+$/, "")).toLowerCase();
  } catch {
    return null;
  }
};

/**
 * A JavaScript literal as data: objects, arrays, strings, numbers, booleans,
 * null and template strings without expressions. Any other node (a call, an
 * identifier, a spread, a getter, a computed key…) is refused: nothing of the
 * upstream file is ever executed.
 */
export function literalValue(node) {
  switch (node.type) {
    case "Literal":
      if (node.regex || typeof node.value === "bigint") throw new Error("unsupported literal");
      return node.value;
    case "TemplateLiteral":
      if (node.expressions.length) throw new Error("template literal with expressions");
      return node.quasis.map((q) => q.value.cooked).join("");
    case "ArrayExpression":
      return node.elements.map((element) => {
        if (!element) throw new Error("array hole");
        return literalValue(element);
      });
    case "ObjectExpression": {
      const out = Object.create(null);
      for (const prop of node.properties) {
        if (prop.type !== "Property" || prop.kind !== "init" || prop.computed || prop.method || prop.shorthand) {
          throw new Error("unsupported property");
        }
        const key = prop.key.type === "Identifier" ? prop.key.name : prop.key.type === "Literal" ? String(prop.key.value) : null;
        if (key === null || key === "__proto__" || key === "constructor" || key === "prototype") throw new Error("unsupported key");
        out[key] = literalValue(prop.value);
      }
      return { ...out };
    }
    default:
      throw new Error(`unsupported node ${node.type}`);
  }
}

/**
 * Reads SVGL's src/data/svgs.ts as data. Its only statements are a type import
 * and `export const svgs: iSVG[] = [ … ];`: the type annotation is removed, the
 * rest parsed with acorn, and the array read with literalValue.
 */
export function readSvglData(source) {
  const body = source
    .replace(/^\s*import\s+type\s[^;]+;\s*$/gm, "")
    .replace(/export\s+const\s+svgs\s*:\s*iSVG\[\]\s*=/, "export const svgs =");
  const program = acorn.parse(body, { ecmaVersion: "latest", sourceType: "module" });
  const [statement, ...rest] = program.body;
  const declaration = statement?.type === "ExportNamedDeclaration" ? statement.declaration : null;
  const declarator = declaration?.type === "VariableDeclaration" && declaration.declarations.length === 1 ? declaration.declarations[0] : null;
  if (rest.length || !declarator || declarator.id.name !== "svgs" || declarator.init?.type !== "ArrayExpression") {
    throw new Error("unexpected shape of svgs.ts");
  }
  return literalValue(declarator.init);
}

/** A variant: one file for both themes, or a light and a dark file. */
const variantFiles = (value) =>
  typeof value === "string" ? { single: value } : value && typeof value === "object" ? { light: value.light, dark: value.dark } : null;

const SVGL_ROUTE = /^\/?library\/[a-zA-Z0-9][a-zA-Z0-9._-]*\.svg$/;

function fingerprint(files) {
  const hash = createHash("sha256");
  for (const file of files) hash.update(readFileSync(file));
  for (const s of Object.values(SOURCES)) hash.update(`${s.repo}@${s.sha}`);
  hash.update(JSON.stringify(JSON.parse(readFileSync(path.join(root, "node_modules/svgo/package.json"), "utf8")).version));
  return hash.digest("hex").slice(0, 12);
}

async function main() {
  const force = process.argv.includes("--force");
  const scripts = [
    ...(await readdir(here)).filter((f) => f.endsWith(".mjs")).sort().map((f) => path.join(here, f)),
    path.join(root, "scripts/shared/svg-clean.mjs"),
  ];
  const v = fingerprint(scripts);
  const indexFile = path.join(OUT, "index.json");
  if (!force && existsSync(indexFile)) {
    try {
      if (JSON.parse(readFileSync(indexFile, "utf8")).v === v) {
        console.log(`logos: up to date (${v})`);
        return;
      }
    } catch {
      // Rebuild.
    }
  }

  const [svglDir, forgeDir, siDir] = await Promise.all([
    githubAt(SOURCES.svgl.repo, SOURCES.svgl.sha),
    githubAt(SOURCES.logoforge.repo, SOURCES.logoforge.sha),
    githubAt(SOURCES.simpleIcons.repo, SOURCES.simpleIcons.sha),
  ]);

  const tmp = `${OUT}.tmp`;
  await rm(tmp, { recursive: true, force: true });
  await mkdir(path.join(tmp, "svg"), { recursive: true });

  const logos = [];
  const refused = [];
  const slugs = new Set();
  const written = new Map();
  const catIds = Object.keys(CATEGORIES);

  /** Cleans one file and writes it as svg/<name>.svg; null when refused. */
  async function emit(name, source, what) {
    try {
      const svg = cleanSvg(source, `lg-${name}`);
      await writeFile(path.join(tmp, "svg", `${name}.svg`), svg);
      written.set(name, svg.length);
      return name;
    } catch (error) {
      if (!(error instanceof RefusedSvg)) throw error;
      refused.push(`${what}: ${error.message}`);
      return null;
    }
  }

  /** Writes a variant's files; returns its form (1 single, 2 light/dark) or 0. */
  async function emitVariant(base, files, read, what) {
    if (!files) return 0;
    if (files.single) return (await emit(base, read(files.single), what)) ? 1 : 0;
    if (!files.light || !files.dark) return 0;
    const light = await emit(`${base}-light`, read(files.light), `${what} light`);
    const dark = await emit(`${base}-dark`, read(files.dark), `${what} dark`);
    return light && dark ? 2 : 0;
  }

  /** A slug of its own: the subtitle when there is one, else the site's host, else a number. */
  const uniqueSlug = (title, url, subtitle) => {
    const base = slugify(subtitle ? `${title} ${subtitle}` : title) || "logo";
    let slug = base;
    if (slugs.has(slug)) {
      const host = hostOf(url)?.split("/")[0];
      const byHost = host ? (slugify(host.split(".")[0]) === base ? slugify(host) : `${base}-${slugify(host.split(".")[0])}`) : null;
      if (byHost && !slugs.has(byHost)) slug = byHost;
      for (let n = 2; slugs.has(slug); n++) slug = `${base}-${n}`;
    }
    slugs.add(slug);
    return slug;
  };

  // SVGL: everything.
  const svgl = readSvglData(readFileSync(path.join(svglDir, "src/data/svgs.ts"), "utf8"));
  const library = path.join(svglDir, "static");
  const readSvgl = (route) => {
    if (!SVGL_ROUTE.test(route)) throw new RefusedSvg(`route ${route}`);
    return readFileSync(path.join(library, route), "utf8");
  };
  const svglKeys = new Set();
  const svglHosts = new Set();
  for (const entry of svgl) {
    const cats = (Array.isArray(entry.category) ? entry.category : [entry.category]).map((c) => SVGL_CATEGORY[c]);
    if (cats.some((c) => !c)) throw new Error(`unknown SVGL category in ${entry.title}: ${entry.category}`);
    const slug = uniqueSlug(entry.title, entry.url, entry.subTitle);
    let icon = 0;
    let wordmark = 0;
    try {
      icon = await emitVariant(slug, variantFiles(entry.route), readSvgl, `svgl ${entry.title}`);
      wordmark = icon ? await emitVariant(`${slug}-wordmark`, variantFiles(entry.wordmark), readSvgl, `svgl ${entry.title} wordmark`) : 0;
    } catch (error) {
      if (!(error instanceof RefusedSvg)) throw error;
      refused.push(`svgl ${entry.title}: ${error.message}`);
    }
    if (!icon) {
      slugs.delete(slug);
      continue;
    }
    const routes = [entry.route, entry.wordmark]
      .flatMap((r) => (typeof r === "string" ? [r] : r ? [r.light, r.dark] : []))
      .map((r) => r.replace(/^\/?library\//, ""));
    svglKeys.add(brandKey(entry.title));
    const host = hostOf(entry.url);
    if (host) svglHosts.add(host);
    logos.push({
      slug,
      title: entry.title,
      ...(entry.subTitle ? { subtitle: entry.subTitle } : {}),
      cats: [...new Set(cats)].map((c) => catIds.indexOf(c)),
      url: entry.url ?? null,
      guidelines: entry.brandUrl ?? null,
      source: 0,
      icon,
      wordmark,
      files: routes,
      license: null,
    });
  }

  // Logoforge: brands SVGL lacks, free files only.
  const forge = JSON.parse(readFileSync(path.join(forgeDir, "data/logos.json"), "utf8")).logos;
  const readForge = (slug) => (file) => {
    if (!/^[a-z0-9-]+$/.test(slug) || !/^[a-z0-9-]+\.svg$/.test(file)) throw new RefusedSvg(`path ${slug}/${file}`);
    return readFileSync(path.join(forgeDir, "logos", slug, file), "utf8");
  };
  let forgeSkippedDuplicate = 0;
  let forgeSkippedLicence = 0;
  for (const entry of forge) {
    const names = [entry.name, ...(entry.aliases ?? [])];
    const host = entry.url ? hostOf(entry.url) : null;
    if (SAME_AS_SVGL.has(entry.name) || names.some((n) => svglKeys.has(brandKey(n))) || (host && svglHosts.has(host))) {
      forgeSkippedDuplicate++;
      continue;
    }
    const free = (variant) => entry.variants.includes(variant) && FREE_FILE.has(entry.sources?.[variant]?.license);
    if (!free("icon")) {
      forgeSkippedLicence++;
      continue;
    }
    const slug = uniqueSlug(entry.name, entry.url);
    const read = readForge(entry.slug);
    const iconFiles = free("icon-dark") ? { light: "icon.svg", dark: "icon-dark.svg" } : { single: "icon.svg" };
    const wordFiles = free("wordmark") ? (free("wordmark-dark") ? { light: "wordmark.svg", dark: "wordmark-dark.svg" } : { single: "wordmark.svg" }) : null;
    const icon = await emitVariant(slug, iconFiles, read, `logoforge ${entry.name}`);
    if (!icon) {
      slugs.delete(slug);
      continue;
    }
    const wordmark = await emitVariant(`${slug}-wordmark`, wordFiles, read, `logoforge ${entry.name} wordmark`);
    const used = [...Object.values(iconFiles), ...(wordmark ? Object.values(wordFiles) : [])];
    const licences = [...new Set(used.map((f) => entry.sources[f.replace(/\.svg$/, "")].license))];
    const origins = [...new Set(used.map((f) => entry.sources[f.replace(/\.svg$/, "")].origin))];
    const cats = [...new Set((entry.categories ?? []).map((c) => LOGOFORGE_CATEGORY[c]).filter(Boolean))];
    logos.push({
      slug,
      title: entry.name,
      ...(entry.aliases?.length ? { aliases: entry.aliases } : {}),
      cats: (cats.length ? cats : ["software"]).map((c) => catIds.indexOf(c)),
      url: entry.url ?? null,
      guidelines: entry.guidelines ?? null,
      source: 1,
      icon,
      wordmark,
      files: used.map((f) => `${entry.slug}/${f}`),
      license: { file: licences.join(" + "), origin: origins.join(" + ") },
    });
  }

  // Simple Icons: brands the collection lacks, icons whose own licence allows it, in the official colour.
  const sameBrand = createBrandMatcher(logos);
  const siDuplicates = [];
  const siLicence = [];
  const siSkippedUnreadable = [];
  /** Reason → titles of the icons the curation leaves out. */
  const siCurated = {};
  let siAttributed = 0;
  let siMono = 0;
  for (const entry of readSimpleIconsData(readFileSync(path.join(siDir, "data/simple-icons.json"), "utf8"))) {
    const existing = sameBrand(entry);
    if (existing) {
      siDuplicates.push(`${entry.title} = ${existing.slug}`);
      continue;
    }
    const refusal = licenseRefusal(entry);
    if (refusal) {
      siLicence.push(`${entry.title}: ${refusal}`);
      continue;
    }
    const siSlug = simpleIconSlug(entry);
    if (!/^[a-z0-9_]+$/.test(siSlug)) throw new Error(`bad Simple Icons slug ${siSlug}`);
    const curation = curationOf(entry.title, siSlug);
    if (curation.excluded) {
      (siCurated[curation.excluded] ??= []).push(entry.title);
      continue;
    }
    const upstream = readFileSync(path.join(siDir, "icons", `${siSlug}.svg`), "utf8");
    const colours = iconColours(entry.hex);
    const draw = (colour) => {
      const svg = iconSvg(upstream, colour);
      if (!svg) throw new RefusedSvg("not a single-path Simple Icons file");
      return svg;
    };
    const slug = uniqueSlug(entry.title, null);
    let icon = 0;
    try {
      icon = await emitVariant(slug, colours.single ? { single: colours.single } : { light: colours.light, dark: colours.dark }, draw, `simple-icons ${entry.title}`);
    } catch (error) {
      if (!(error instanceof RefusedSvg)) throw error;
      siSkippedUnreadable.push(`${entry.title}: ${error.message}`);
    }
    if (!icon) {
      slugs.delete(slug);
      continue;
    }
    if (entry.license && entry.license.type !== "CC0-1.0") siAttributed++;
    if (colours.mono) siMono++;
    const aliases = otherNames(entry);
    logos.push({
      slug,
      title: entry.title,
      ...(aliases.length ? { aliases } : {}),
      cats: curation.categories.map((c) => {
        if (!catIds.includes(c)) throw new Error(`unknown category ${c} for ${entry.title}`);
        return catIds.indexOf(c);
      }),
      url: null,
      guidelines: typeof entry.guidelines === "string" && /^https?:\/\//.test(entry.guidelines) ? entry.guidelines : null,
      source: 2,
      icon,
      wordmark: 0,
      files: [`${siSlug}.svg`],
      license: entry.license
        ? { file: entry.license.type, origin: typeof entry.license.url === "string" ? entry.license.url : entry.source }
        : null,
      hex: entry.hex.toUpperCase(),
      ...(colours.mono ? { mono: colours.mono } : {}),
    });
  }

  logos.sort((a, b) => a.title.localeCompare(b.title, "en", { sensitivity: "base" }) || a.slug.localeCompare(b.slug));
  const counts = new Map();
  for (const logo of logos) for (const c of logo.cats) counts.set(c, (counts.get(c) ?? 0) + 1);
  const categories = catIds
    .map((id, i) => ({ id, en: CATEGORIES[id][0], fr: CATEGORIES[id][1], count: counts.get(i) ?? 0, i }))
    .filter((c) => c.count > 0);
  // Re-index the categories to the ones in use.
  const remap = new Map(categories.map((c, at) => [c.i, at]));
  for (const logo of logos) logo.cats = logo.cats.map((c) => remap.get(c));

  const bySource = [0, 1, 2].map((s) => logos.filter((l) => l.source === s).length);
  const index = {
    v,
    total: logos.length,
    sources: Object.values(SOURCES).map((s, i) => ({
      id: s.id,
      name: s.name,
      url: s.url,
      repo: `https://github.com/${s.repo}`,
      commit: s.sha,
      license: s.license,
      copyright: s.copyright,
      count: bySource[i],
    })),
    categories: categories.map(({ id, en, fr, count }) => ({ id, en, fr, count })),
    logos,
  };
  await writeFile(path.join(tmp, "index.json"), JSON.stringify(index));
  await writeFile(
    path.join(tmp, "report.json"),
    JSON.stringify(
      {
        v,
        total: logos.length,
        bySource,
        forgeSkippedDuplicate,
        forgeSkippedLicence,
        simpleIcons: { attributed: siAttributed, mono: siMono, duplicates: siDuplicates, licence: siLicence, curated: siCurated, unreadable: siSkippedUnreadable },
        refused,
      },
      null,
      2,
    ),
  );
  await rm(OUT, { recursive: true, force: true });
  await rename(tmp, OUT);
  const bytes = [...written.values()].reduce((a, b) => a + b, 0);
  console.log(
    `logos: ${logos.length} (SVGL ${bySource[0]}, Logoforge ${bySource[1]}, Simple Icons ${bySource[2]}), ${written.size} files, ${(bytes / 1e6).toFixed(1)} MB; ` +
      `${refused.length} refused, Logoforge: ${forgeSkippedDuplicate} already in SVGL, ${forgeSkippedLicence} without a free file; ` +
      `Simple Icons: ${siDuplicates.length} already in, ${siLicence.length} left out for their licence, ` +
      `${Object.values(siCurated).flat().length} left out by the curation, ${siSkippedUnreadable.length} unreadable`,
  );
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    console.error(error);
    process.exit(1);
  });
}

// For the tests.
export { main as buildLogos, slugify };
