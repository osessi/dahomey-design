// Files every imported item into one usage sub-section of the sidebar (apps/www/lib/usage/taxonomy.json)
// and writes it as `usage` on the item, in apps/www/lib/imported/<source>/meta.json.
//   node scripts/import-registry/usage/classify.mjs           write the `usage` fields
//   node scripts/import-registry/usage/classify.mjs --check   fail if a field is missing or stale
// It fails when a source's sub-category has no destination, or points to an unknown sub-section:
// every import must be filed by usage (see scripts/import-registry/README.md).
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { CHART_GATE, CHART_RULES, DESC_RULES, NAME_RULES, TOP_RULES } from "./rules.mjs";
import { OVERRIDES, SOURCE_MAP, SPLITS } from "./sources.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const www = join(here, "../../../apps/www");
const readJson = (rel) => JSON.parse(readFileSync(join(www, rel), "utf8"));

/** Every sub-section id of the tree. */
export function subIds() {
  return new Set(readJson("lib/usage/taxonomy.json").sections.flatMap((s) => s.subs.map((x) => x.id)));
}

const firstSentence = (d = "") => d.split(/(?<=[.:;])\s/)[0].toLowerCase();
const find = (rules, text) => rules.find(([, re]) => re.test(text))?.[0];

/** Where one item goes, and how it was decided (`category`, `override`, `name`, `desc` or `fallback`). */
export function fileItem(source, item) {
  const map = SOURCE_MAP[source];
  if (!map) throw new Error(`usage: no SOURCE_MAP entry for source « ${source} » (scripts/import-registry/usage/sources.mjs)`);
  const target = map[item.category];
  if (!target) throw new Error(`usage: ${source} sub-category « ${item.category} » has no destination (scripts/import-registry/usage/sources.mjs)`);
  const override = OVERRIDES[`${source}/${item.slug}`];
  let sub, how;
  if (override) [sub, how] = [override, "override"];
  else if (!target.startsWith("~")) [sub, how] = [target, "category"];
  else {
    const name = `${item.slug.replace(/-/g, " ")} ${item.title}`.toLowerCase();
    const byName = find(TOP_RULES, name) ?? (CHART_GATE.test(name) ? find(CHART_RULES, name) : undefined) ?? find(NAME_RULES, name);
    const byDesc = byName ? undefined : find(DESC_RULES, firstSentence(item.description));
    [sub, how] = byName ? [byName, "name"] : byDesc ? [byDesc, "desc"] : [target.slice(1), "fallback"];
  }
  if (how !== "override") {
    const name = `${item.slug.replace(/-/g, " ")} ${item.title}`.toLowerCase();
    const split = SPLITS[sub]?.find(([, re]) => re.test(name));
    if (split) sub = split[0];
  }
  return { sub, how };
}

/** Files every item of every imported source. Returns the per-item results and the metas, updated. */
export function classifyAll() {
  const ids = subIds();
  const catalog = readJson("lib/imported/catalog.json");
  const results = [];
  const metas = [];
  for (const s of catalog) {
    const path = join(www, "lib/imported", s.id, "meta.json");
    if (!existsSync(path)) continue;
    const text = readFileSync(path, "utf8");
    const meta = JSON.parse(text);
    for (const item of meta.items) {
      const { sub, how } = fileItem(s.id, item);
      if (!ids.has(sub)) throw new Error(`usage: ${s.id}/${item.slug} filed into unknown sub-section « ${sub} »`);
      results.push({ source: s.id, slug: item.slug, title: item.title, category: item.category, sub, how });
      item.usage = sub;
    }
    metas.push({ path, text, next: `${JSON.stringify(meta, null, 1)}\n` });
  }
  return { results, metas };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const check = process.argv.includes("--check");
  const { results, metas } = classifyAll();
  const stale = metas.filter((m) => m.text !== m.next);
  if (check) {
    if (stale.length) {
      console.error(`usage: stale \`usage\` fields in ${stale.map((m) => m.path.split("lib/imported/")[1]).join(", ")}: run node scripts/import-registry/usage/classify.mjs`);
      process.exit(1);
    }
  } else for (const m of stale) writeFileSync(m.path, m.next);
  const how = results.reduce((acc, r) => ((acc[r.how] = (acc[r.how] ?? 0) + 1), acc), {});
  console.log(`usage: ${results.length} items filed`, how);
  const fallback = results.filter((r) => r.how === "fallback");
  if (fallback.length && process.argv.includes("--list")) for (const r of fallback) console.log(`  default: ${r.source}/${r.slug} → ${r.sub}`);
}
