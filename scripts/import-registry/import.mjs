// Imports a third-party shadcn registry into Dahomey Design.
//   node scripts/import-registry/import.mjs <source> [--refresh] [--offline]
//
// Reads scripts/import-registry/sources/<source>.mjs, fetches every item of the
// source registry (read-only, cached in .cache/), and writes:
//   apps/www/registry/dahomey/<source>/…        the files, with Dahomey paths, tokens and a licence notice
//   apps/www/registry-<source>.json             one registry item per imported item
//   apps/www/lib/imported/<source>/meta.json    what the catalogue page lists (counts, categories, items)
//   apps/www/lib/imported/<source>/previews.tsx the live previews, loaded one by one
//   apps/www/lib/imported/catalog.json          every imported source, for « Par source » and the routes
//   (each meta item carries `usage`: its sub-section of the sidebar, see usage/ and README.md)
//   scripts/import-registry/reports/<source>.md imported, flagged and excluded items, and why
//   THIRD_PARTY.md                               the source's licence (once)
// Re-running gives the same output; files the source no longer ships are removed.
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { mapRegistryDependencies } from "./lib/deps.mjs";
import { createFetcher } from "./lib/fetch.mjs";
import { addLicenceHeader } from "./lib/header.mjs";
import { buildLookup, placement, relPath, rewriteImports } from "./lib/paths.mjs";
import { detectEffects, drawsOnCanvas, mapTheme } from "./lib/theme.mjs";
import { fileItem, subIds } from "./usage/classify.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "../..");
const www = join(root, "apps/www");

const args = process.argv.slice(2);
const id = args.find((a) => !a.startsWith("--"));
if (!id) {
  console.error("usage: node scripts/import-registry/import.mjs <source> [--refresh] [--offline]");
  process.exit(1);
}
const { default: source } = await import(pathToFileURL(join(here, "sources", `${id}.mjs`)).href);
// What check.mjs found does not compile: demos to drop, items to exclude.
const checksFile = join(here, "sources", `${id}.checks.json`);
const checks = existsSync(checksFile) ? JSON.parse(readFileSync(checksFile, "utf8")) : { demoFails: [], typeFails: {} };
// Hand fixes kept across re-imports: patches/<source>.mjs (search/replace on files and demos) and
// demos/<source>/<slug>.tsx (a demo written for Dahomey, used in place of the source's).
const patchesFile = join(here, "patches", `${id}.mjs`);
const patches = existsSync(patchesFile) ? (await import(pathToFileURL(patchesFile).href)).default : {};
const overrideDir = join(here, "demos", id);
const demoOverride = (slug) => (existsSync(join(overrideDir, `${slug}.tsx`)) ? readFileSync(join(overrideDir, `${slug}.tsx`), "utf8") : null);
const unusedPatches = new Set([...Object.keys(patches.files ?? {}).map((k) => `file:${k}`), ...Object.keys(patches.demos ?? {}).map((k) => `demo:${k}`)]);
/** Applies [search, replace] pairs; a search that no longer matches stops the import (the source changed: look again). */
function applyPatches(code, list, where) {
  let out = code;
  for (const [from, to] of list ?? []) {
    const hit = typeof from === "string" ? out.includes(from) : from.test(out);
    if (!hit) throw new Error(`patch for ${where} no longer applies: ${String(from).slice(0, 80)}`);
    out = typeof from === "string" ? out.split(from).join(to) : out.replace(from, to);
  }
  return out;
}
const fetcher = createFetcher(join(here, ".cache", id), { refresh: args.includes("--refresh"), offline: args.includes("--offline") });
source.setFetcher?.(fetcher);

const main = JSON.parse(readFileSync(join(www, "registry.json"), "utf8"));
const homepage = main.homepage;
// Items that read Dahomey's surfaces or brand colours bring them, as Button does.
const DAHOMEY_CSS_VARS = main.items.find((i) => i.name === "button").cssVars;
const UPDATED = source.updatedAt ?? "2026-12-03";

// ------------------------------------------------------------------ names
const rename = (s) => Object.entries(source.renames ?? {}).reduce((out, [from, to]) => out.replace(new RegExp(from, "gi"), (m) => (m[0] === m[0].toUpperCase() ? to[0].toUpperCase() + to.slice(1) : to)), s);
const slugOf = (name) => rename(source.slug ? source.slug(name) : name);
const registryName = (name) => {
  // A source may keep some items' own names (another library it gathers on the same page).
  const own = source.registryName?.(name);
  if (own) return own;
  const slug = slugOf(name);
  return slug.startsWith(`${source.prefix}-`) ? slug : `${source.prefix}-${slug}`;
};

// Names already taken by Dahomey's own registries (never overwrite one of ours).
const taken = new Map();
for (const f of readdirSync(www).filter((f) => /^registry(-[\w-]+)?\.json$/.test(f) && f !== `registry-${id}.json`)) {
  for (const item of JSON.parse(readFileSync(join(www, f), "utf8")).items ?? []) taken.set(item.name, f);
}
const catalogFile = join(www, "lib/imported/catalog.json");
const catalog = existsSync(catalogFile) ? JSON.parse(readFileSync(catalogFile, "utf8")) : [];

// ------------------------------------------------------------------ fetch
// A source that is not a shadcn registry (a library in a repository) builds its own index, files included.
const index = source.loadIndex ? await source.loadIndex({ fetcher }) : await fetcher.getJson(source.registryUrl);
if (!index?.items) throw new Error(`${source.registryUrl}: no items`);
source.onIndex?.(index);
const excluded = new Map(); // source name → reason
const exclude = (name, reason) => {
  if (!excluded.has(name)) excluded.set(name, reason);
};

const candidates = [];
for (const entry of index.items) {
  const reason = source.skip?.(entry);
  if (reason) {
    exclude(entry.name, reason);
    continue;
  }
  if (checks.typeFails[(source.slug ?? ((n) => n))(entry.name)]) {
    exclude(entry.name, `does not type-check: ${checks.typeFails[(source.slug ?? ((n) => n))(entry.name)]}`);
    continue;
  }
  const excludeReason = source.exclude?.[entry.name] ?? patches.exclude?.[entry.name];
  if (excludeReason) {
    exclude(entry.name, excludeReason);
    continue;
  }
  const pattern = (source.excludePatterns ?? []).find(([re]) => re.test(entry.name));
  if (pattern) {
    exclude(entry.name, pattern[1]);
    continue;
  }
  candidates.push(entry);
}
const fetched = source.loadIndex ? candidates : await fetcher.getAll(candidates.map((e) => source.itemUrl(e.name)));

const items = [];
for (const [i, entry] of candidates.entries()) {
  const item = fetched[i];
  if (!item) {
    exclude(entry.name, "not served by the registry (404)");
    continue;
  }
  const full = { ...entry, ...item };
  // `prepare` may read more about the item (its meta in the source repository) and refuse it.
  const reason = (await source.prepare?.(full)) ?? (await source.skipItem?.(full));
  if (reason) {
    exclude(entry.name, reason);
    continue;
  }
  if (!full.files?.length || full.files.some((f) => typeof f.content !== "string")) {
    exclude(entry.name, "item without file contents");
    continue;
  }
  items.push(full);
}

// ------------------------------------------------------------------ cascade: items that need an excluded item go too
const sourceNames = new Set(items.map((i) => i.name));
const internalName = (raw) => {
  const dep = raw.replace(/\?.*$/, "");
  if (source.namespace && dep.startsWith(`${source.namespace}/`)) return dep.slice(source.namespace.length + 1);
  for (const prefix of source.sourceUrls ?? []) if (dep.startsWith(prefix)) return dep.slice(prefix.length).replace(/\.json$/, "");
  return /^[a-z0-9-]+$/.test(dep) && index.items.some((e) => e.name === dep) ? dep : null;
};
for (let changed = true; changed; ) {
  changed = false;
  for (const item of items) {
    if (!sourceNames.has(item.name)) continue;
    const missing = (item.registryDependencies ?? []).map(internalName).find((n) => n && !sourceNames.has(n));
    if (missing) {
      sourceNames.delete(item.name);
      exclude(item.name, `needs ${missing}, which is excluded (${excluded.get(missing) ?? "not in the registry"})`);
      changed = true;
    }
  }
}
const kept = items.filter((i) => sourceNames.has(i.name));

// ------------------------------------------------------------------ files
const allFiles = [];
for (const item of kept) {
  for (const file of item.files) {
    const rel = rename(source.rel ? source.rel(file, item) : relPath(file.target ?? file.path, { strip: source.strip, folder: source.folder }));
    allFiles.push({ ...file, rel, item: item.name });
  }
}
for (const extra of source.extraFiles ?? []) allFiles.push({ path: extra.rel, rel: extra.rel, type: "registry:lib", content: extra.content, title: extra.title, extra: true });
const lookup = buildLookup(allFiles);

const written = new Map(); // rel → content
const conflicts = [];
const flags = new Map(); // item name → Set of kinds
const notes = new Map(); // item name → Set of notes
const note = (map, name, value) => {
  if (!map.has(name)) map.set(name, new Set());
  map.get(name).add(value);
};
const licenceInfo = (title) => ({ title, source: { name: source.name, homepage: source.homepage }, licence: source.licence });

function transform(file, item) {
  let code = file.content;
  if (source.transformSource) code = source.transformSource(code, { file, item });
  const { code: rewired, unresolved } = rewriteImports(code, { rel: file.rel, origin: file.path, lookup, externals: { ...(source.externals ?? {}), ...(item?.externals ?? {}) } });
  code = rewired;
  for (const spec of unresolved) if (item) note(notes, item.name, `unresolved import ${spec}`);
  const canvas = drawsOnCanvas(code);
  // A generator that computes with its colours (palettes from a name) keeps them: `keepLiteralColors`.
  if (source.theme !== false) code = mapTheme(code, { scheme: source.scheme, cssVars: source.cssVars, file: file.rel, literals: !source.keepLiteralColors });
  if (source.transformFile) code = source.transformFile(code, { file, item, rel: file.rel });
  if (patches.files?.[file.rel]) {
    code = applyPatches(code, patches.files[file.rel], file.rel);
    unusedPatches.delete(`file:${file.rel}`);
  }
  if (item) {
    for (const kind of detectEffects(code)) if (!(source.acknowledged ?? {})[kind]) note(flags, item.name, kind);
    if (canvas) note(flags, item.name, "canvas colours");
  }
  // A file several items ship (shared helpers) is named after the source, so every copy is the same.
  const shared = allFiles.filter((f) => f.rel === file.rel).length > 1;
  return addLicenceHeader(code, file.rel, licenceInfo(item && !shared ? rename(item.title ?? item.name) : `${source.name}, ${file.rel}`));
}

const registryItems = [];
const metaItems = [];
for (const item of kept) {
  const ours = registryName(item.name);
  if (taken.has(ours)) {
    exclude(item.name, `name ${ours} is already a Dahomey item (${taken.get(ours)})`);
    continue;
  }
  if (registryItems.some((r) => r.name === ours)) {
    exclude(item.name, `name ${ours} collides with another item of the source`);
    continue;
  }
  const deps = mapRegistryDependencies(item.registryDependencies ?? [], {
    homepage,
    namespace: source.namespace,
    sourceUrls: source.sourceUrls,
    equivalents: source.equivalents,
    ourName: (n) => (sourceNames.has(n) ? registryName(n) : null),
  });
  item.externals = deps.externals;
  const files = allFiles.filter((f) => f.item === item.name);
  for (const extra of (source.extraFiles ?? []).filter((e) => e.addTo?.(item))) files.push(allFiles.find((f) => f.extra && f.rel === extra.rel));
  const out = [];
  for (const file of files) {
    const content = file.extra ? addLicenceHeader(file.content, file.rel, licenceInfo(file.title ?? source.name)) : transform(file, item);
    if (written.has(file.rel) && written.get(file.rel) !== content) {
      // Two items ship different files at the same path: keep the first, report the second.
      if (!file.extra) conflicts.push(`${file.rel} (${item.name})`);
    } else written.set(file.rel, content);
    const place = placement(id, file.rel);
    out.push({ path: place.path, type: file.type === "registry:file" ? "registry:lib" : (file.type ?? "registry:ui"), target: place.target });
  }
  const sources = files.map((f) => written.get(f.rel) ?? "").join("\n");
  const usesDahomeyTokens = /\b(?:surface-[123]|brand-[23])\b/.test(sources);
  const title = rename(source.title ? source.title(item) : (item.title ?? item.name));
  const description = (source.describe ?? ((t) => t))(rename(item.description ?? ""));
  const category = source.category(item);
  const mainFile = files.find((f) => !f.extra && /\.(tsx|jsx)$/.test(f.rel)) ?? files.find((f) => !f.extra);
  const exportName = source.exportName?.(item) ?? componentExport(written.get(mainFile.rel) ?? "", item.name);
  const entry = {
    name: ours,
    type: item.type === "registry:block" ? "registry:block" : item.type === "registry:lib" ? "registry:lib" : item.type === "registry:hook" ? "registry:hook" : "registry:ui",
    title,
    description,
    ...(item.dependencies?.length ? { dependencies: item.dependencies } : {}),
    ...(item.devDependencies?.length ? { devDependencies: item.devDependencies } : {}),
    ...(deps.registryDependencies.length ? { registryDependencies: deps.registryDependencies } : {}),
    files: out,
    ...(usesDahomeyTokens ? { cssVars: DAHOMEY_CSS_VARS } : {}),
    // CSS the item adds to the project's stylesheet (a Tailwind @source for a package's classes), and its setup note.
    ...(item.css && Object.keys(item.css).length ? { css: item.css } : {}),
    ...(item.docs ? { docs: item.docs } : {}),
    meta: {
      title,
      description,
      category: source.page.section,
      source: id,
      family: category,
      pro: false,
      isNew: true,
      updatedAt: UPDATED,
      licence: item.itemLicence ?? `${source.licence.spdx}, ${source.licence.copyright}`,
      ...(flags.has(item.name) ? { review: [...flags.get(item.name)] } : {}),
    },
  };
  registryItems.push(entry);
  // A part other items install (a shared helper, or a primitive Dahomey already ships) stays a registry
  // item but is not listed in the catalogue: `listed` returns false.
  if (source.listed && !source.listed(item)) continue;
  // One registry item can show as several catalogue entries (the styles of one avatar component).
  const variants = source.expand?.(item) ?? [null];
  for (const v of variants) metaItems.push({
    ...(v ? { slug: v.slug, title: v.title, description: v.description ?? description, category: v.category ?? category, props: v.props } : {}),
    slug: slugOf(item.name),
    name: ours,
    title,
    description,
    category,
    file: mainFile.rel,
    files: files.map((f) => f.rel),
    exportName,
    dependencies: item.dependencies ?? [],
    needs: deps.internal.map((n) => slugOf(n)),
    ...(flags.has(item.name) ? { review: [...flags.get(item.name)] } : {}),
    ...(item.credit ? { credit: item.credit } : {}),
    ...(v ? { slug: v.slug, title: v.title, description: v.description ?? description, category: v.category ?? category } : {}),
  });
}

// ------------------------------------------------------------------ demos: how the site previews items that need props
// A source with demos (its repository's demo files, or the usage snippet of its docs) gets one
// file per item in components/imported/demos/<source>/, importing the item by its alias. They
// are the site's previews, not registry items.
const demoDir = join(www, "components/imported/demos", id);
const demos = new Map(); // slug → content
if (source.demo) {
  const keptItems = kept.filter((i) => metaItems.some((m) => m.name === registryName(i.name)));
  const codes = await mapLimit(keptItems, 6, (item) => source.demo(item, { fetcher }).catch((e) => (note(notes, item.name, `demo: ${e.message}`), null)));
  for (const [i, item] of keptItems.entries()) {
    const slug = slugOf(item.name);
    const own = demoOverride(slug);
    if (own) {
      demos.set(slug, addLicenceHeader(/^\s*["']use client["']/.test(own) ? own : `"use client";\n\n${own}`, "demo.tsx", licenceInfo(`${rename(item.title ?? item.name)} demo`)));
      continue;
    }
    const found = codes[i];
    if (!found) continue;
    // A demo is its code, or { code, origin } when it imports its neighbours relatively.
    const { code, origin } = typeof found === "string" ? { code: found, origin: undefined } : found;
    if (checks.demoFails.includes(slug)) {
      note(notes, item.name, "demo does not compile, left out");
      continue;
    }
    const { code: rewired, unresolved } = rewriteImports(code, { rel: `__demo__/${slug}.tsx`, origin, lookup, externals: { ...(source.externals ?? {}), ...(item.externals ?? {}) } });
    // Imports of the source's files were made relative to a fake folder: point them at the registry by alias.
    let out = rewired.replace(/(["'])\.\.\/([^"']+)\1/g, (m, q, rel) => `${q}@/registry/dahomey/${id}/${rel}${q}`);
    if (unresolved.length) {
      note(notes, item.name, `demo left out, it imports ${unresolved.join(", ")}`);
      continue;
    }
    if (source.theme !== false) out = mapTheme(out, { scheme: source.scheme, cssVars: source.cssVars, file: "demo.tsx" });
    // Names the snippet uses without defining them (check.mjs lists them): stand-ins, types as any.
    const stubbed = checks.stubs?.[slug] ?? [];
    // A stand-in can replace a handler, never the data a preview shows: such a demo would render empty.
    const asData = stubbed.filter((n) => /^[a-z_$]/.test(n)).find((n) => new RegExp(`(?<!\\bon[A-Z]\\w*)=\\{\\s*${n}\\b(?!\\s*\\()|\\{\\s*\\.\\.\\.${n}\\b|>\\s*\\{\\s*${n}\\b`).test(out));
    if (asData) {
      note(notes, item.name, `demo left out: its snippet takes \`${asData}\` from the app`);
      continue;
    }
    if (stubbed.length) {
      const values = stubbed.filter((n) => /^[a-z_$]/.test(n));
      const types = stubbed.filter((n) => /^[A-Z]/.test(n));
      const decl = [...types.map((n) => `// eslint-disable-next-line @typescript-eslint/no-explicit-any -- the docs snippet leaves it to the app\ntype ${n} = any;`), ...values.map((n) => `const ${n} = stub();`)].join("\n");
      out = out.replace(/(\n)(export (default )?function)/, `\nimport { stub } from "../stub";\n\n${decl}\n$1$2`);
    }
    if (source.transformDemo) out = source.transformDemo(out, { item });
    if (patches.demos?.[slug]) {
      out = applyPatches(out, patches.demos[slug], `demo ${slug}`);
      unusedPatches.delete(`demo:${slug}`);
    }
    if (!/export default/.test(out)) {
      const first = out.match(/export\s+function\s+([A-Z]\w*)/)?.[1];
      if (!first) {
        note(notes, item.name, "demo left out, it exports no component");
        continue;
      }
      out += `\nexport default ${first};\n`;
    }
    if (!/^\s*["']use client["']/.test(out)) out = `"use client";\n\n${out}`;
    demos.set(slug, addLicenceHeader(out, "demo.tsx", licenceInfo(`${rename(item.title ?? item.name)} demo`)));
  }
  for (const m of metaItems) m.demo = demos.has(m.slug);
  // Files the demos share (sample content), written next to them.
  for (const [name, content] of Object.entries((await source.demoFiles?.()) ?? {})) {
    const themed = source.theme === false ? content : mapTheme(content, { scheme: source.scheme, cssVars: source.cssVars, file: name });
    demos.set(name.replace(/\.tsx$/, ""), addLicenceHeader(themed, name, licenceInfo(`${source.name} demo kit`)));
  }
}
for (const m of metaItems) m.preview = Boolean(m.demo || (m.exportName && !source.demoOnly));
// A source whose items only render through a demo: an item left without one has nothing to show.
// Items other items install stay (with a code-only card): they are needed.
if (source.demoOnly) {
  const needed = new Set(metaItems.flatMap((i) => i.needs));
  for (let i = metaItems.length - 1; i >= 0; i--) {
    const m = metaItems[i];
    if (m.demo || needed.has(m.slug)) continue;
    exclude(kept.find((k) => registryName(k.name) === m.name).name, "no working demo to preview it");
    registryItems.splice(registryItems.findIndex((r) => r.name === m.name), 1);
    metaItems.splice(i, 1);
  }
  const used = new Set(registryItems.flatMap((r) => r.files.map((f) => f.path.slice(`registry/dahomey/${id}/`.length))));
  for (const rel of [...written.keys()]) if (!used.has(rel)) written.delete(rel);
}
mkdirSync(demoDir, { recursive: true });
for (const [slug, content] of demos) {
  const path = join(demoDir, `${slug}.tsx`);
  if (!existsSync(path) || readFileSync(path, "utf8") !== content) writeFileSync(path, content);
}
for (const f of readdirSync(demoDir)) if (!demos.has(f.replace(/\.tsx$/, ""))) rmSync(join(demoDir, f));
if (!demos.size) rmSync(demoDir, { recursive: true, force: true });

// ------------------------------------------------------------------ write files, drop stale ones
const dir = join(www, "registry/dahomey", id);
for (const [rel, content] of written) {
  const path = join(dir, rel);
  mkdirSync(dirname(path), { recursive: true });
  if (!existsSync(path) || readFileSync(path, "utf8") !== content) writeFileSync(path, content);
}
const walk = (d) => (existsSync(d) ? readdirSync(d).flatMap((n) => (statSync(join(d, n)).isDirectory() ? walk(join(d, n)) : [join(d, n)])) : []);
for (const path of walk(dir)) if (!written.has(relative(dir, path).split("\\").join("/"))) rmSync(path);
for (const d of walk(dir).map((p) => dirname(p))) if (existsSync(d) && !readdirSync(d).length) rmSync(d, { recursive: true });

const write = (path, text) => {
  mkdirSync(dirname(path), { recursive: true });
  if (!existsSync(path) || readFileSync(path, "utf8") !== text) writeFileSync(path, text);
};

write(join(www, `registry-${id}.json`), `${JSON.stringify({ $schema: "https://ui.shadcn.com/schema/registry.json", name: main.name, homepage, items: registryItems }, null, 2)}\n`);

const categories = Object.entries(source.categories).map(([cid, label]) => ({ id: cid, label, count: metaItems.filter((i) => i.category === cid).length })).filter((c) => c.count > 0);
for (const item of metaItems) if (!source.categories[item.category]) throw new Error(`${item.slug}: unknown category ${item.category}`);
// Every item joins one usage sub-section of the sidebar (usage/sources.mjs maps the source's sub-categories).
const usageIds = subIds();
for (const item of metaItems) {
  item.usage = fileItem(id, item).sub;
  if (!usageIds.has(item.usage)) throw new Error(`${item.slug}: unknown usage sub-section ${item.usage}`);
}
const meta = {
  id,
  name: source.name,
  homepage: source.homepage,
  licence: { spdx: source.licence.spdx, copyright: source.licence.copyright, url: source.licence.url },
  // A page gathering several libraries lists each one's licence.
  ...(source.credits ? { credits: source.credits } : {}),
  page: source.page,
  preview: {
    ...(source.preview ?? {}),
    // Props of the catalogue entries that are variants of one item.
    ...(metaItems.some((m) => m.props) ? { perItem: { ...(source.preview?.perItem ?? {}), ...Object.fromEntries(metaItems.filter((m) => m.props).map((m) => [m.slug, m.props])) } } : {}),
  },
  count: metaItems.length,
  categories,
  items: metaItems,
};
write(join(www, "lib/imported", id, "meta.json"), `${JSON.stringify(meta, null, 1)}\n`);

const importPath = (rel) => `@/registry/dahomey/${id}/${rel.replace(/\.(tsx|ts|jsx|js)$/, "").replace(/\/index$/, "")}`;
write(
  join(www, "lib/imported", id, "previews.ts"),
  `// Generated by scripts/import-registry/import.mjs. Do not edit.\n// The live preview of each ${source.name} item, loaded only when it is shown.\nimport type { PreviewLoaders } from "../types";\n\nexport const PREVIEWS: PreviewLoaders = {\n${metaItems
    .filter((i) => i.demo || (i.exportName && !source.demoOnly))
    .map((i) =>
      i.demo
        ? `  ${JSON.stringify(i.slug)}: () => import(${JSON.stringify(`@/components/imported/demos/${id}/${i.slug}`)}).then((m) => m.default),`
        : `  ${JSON.stringify(i.slug)}: () => import(${JSON.stringify(importPath(i.file))}).then((m) => m.${i.exportName}),`,
    )
    .join("\n")}\n};\n`,
);

// The catalogue of every imported source: one entry per source, kept in import order.
const summary = { id, name: source.name, title: source.page.title, route: source.page.route, section: source.page.section, icon: source.page.icon, count: metaItems.length };
const nextCatalog = catalog.some((c) => c.id === id) ? catalog.map((c) => (c.id === id ? summary : c)) : [...catalog, summary];
write(catalogFile, `${JSON.stringify(nextCatalog, null, 2)}\n`);

write(
  join(www, "lib/imported/previews.ts"),
  `// Generated by scripts/import-registry/import.mjs. Do not edit.\nimport type { PreviewLoaders } from "./types";\n\n/** Each source's preview table, loaded with the source's page. */\nexport const SOURCE_PREVIEWS: Record<string, () => Promise<PreviewLoaders>> = {\n${nextCatalog.map((c) => `  ${JSON.stringify(c.id)}: () => import("./${c.id}/previews").then((m) => m.PREVIEWS),`).join("\n")}\n};\n`,
);

// registry:build builds every registry file: add ours once.
const pkgPath = join(www, "package.json");
const pkg = readFileSync(pkgPath, "utf8");
if (!pkg.includes(`registry-${id}.json`)) writeFileSync(pkgPath, pkg.replace(/("registry:build": ")/, `$1shadcn build registry-${id}.json && `));

// THIRD_PARTY.md: the licence, once per source.
const thirdParty = join(root, "THIRD_PARTY.md");
const marker = `<!-- import-registry:${id} -->`;
const tp = readFileSync(thirdParty, "utf8");
if (!tp.includes(marker)) {
  writeFileSync(
    thirdParty,
    `${tp.trimEnd()}\n\n${marker}\n## ${source.name}\n\n${source.licence.thirdParty}\n`,
  );
}

// ------------------------------------------------------------------ report
const flagged = metaItems.filter((i) => i.review);
const lines = [
  `# ${source.name} import`,
  "",
  `Source: ${source.homepage} (${source.registryUrl}). Licence: ${source.licence.spdx}, ${source.licence.copyright}.`,
  "",
  `| | count |`,
  `| --- | --- |`,
  `| items in the source registry | ${index.items.length} |`,
  `| imported | ${metaItems.length} |`,
  `| flagged for review | ${flagged.length} |`,
  `| excluded | ${excluded.size} |`,
  "",
  "## Categories",
  "",
  ...categories.map((c) => `- ${c.label}: ${c.count}`),
  "",
  ...(source.reportNotes?.length ? ["## Notes", "", ...source.reportNotes.map((n) => `- ${n}`), ""] : []),
  "## Flagged for review",
  "",
  flagged.length ? "Effects the house style forbids, kept as the source draws them until reviewed." : "None.",
  "",
  ...flagged.map((i) => `- ${i.name}: ${i.review.join(", ")}`),
  "",
  "## Excluded",
  "",
  ...(excluded.size ? groupReasons(excluded) : ["None."]),
  "",
  ...(conflicts.length ? ["## Path conflicts (first file kept)", "", ...conflicts.map((c) => `- ${c}`), ""] : []),
  ...(notes.size ? ["## Notes per item", "", ...[...notes].map(([n, s]) => `- ${registryName(n)}: ${[...s].join("; ")}`), ""] : []),
];
write(join(here, "reports", `${id}.md`), `${lines.join("\n")}\n`);

if (unusedPatches.size) throw new Error(`patches that matched no file or demo: ${[...unusedPatches].join(", ")}`);
console.log(`${source.name}: ${metaItems.length} imported, ${flagged.length} flagged, ${excluded.size} excluded, ${written.size} files`);

// ------------------------------------------------------------------ helpers
async function mapLimit(list, limit, fn) {
  const out = new Array(list.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: limit }, async () => {
      while (next < list.length) {
        const i = next++;
        out[i] = await fn(list[i], i);
      }
    }),
  );
  return out;
}

function groupReasons(map) {
  const by = new Map();
  for (const [name, reason] of map) {
    if (!by.has(reason)) by.set(reason, []);
    by.get(reason).push(name);
  }
  return [...by].map(([reason, names]) => `- ${reason} (${names.length}): ${names.join(", ")}`);
}

/** The component an item's main file exports: the one named after the item, else the default, else the first. */
export function componentExport(code, name) {
  const pascal = name.replace(/(^|[-_])(\w)/g, (_, __, c) => c.toUpperCase());
  const named = [...code.matchAll(/export\s+(?:const|function|class)\s+([A-Z]\w*)/g)].map((m) => m[1]);
  const listed = [...code.matchAll(/export\s*\{([^}]+)\}/g)].flatMap((m) => m[1].split(",").map((s) => s.trim().split(/\s+as\s+/).pop()));
  const all = [...named, ...listed.filter((n) => /^[A-Z]/.test(n))];
  if (all.includes(pascal)) return pascal;
  if (/export\s+default\b/.test(code)) return "default";
  return all[0] ?? null;
}

