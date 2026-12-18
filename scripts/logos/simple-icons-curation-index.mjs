/*
 * Lookup over scripts/logos/simple-icons-curation.mjs: the categories of a
 * Simple Icons icon, or the reason it is left out.
 */
import { EXCLUDED, KEEP } from "./simple-icons-curation.mjs";

/** The reason given to icons listed nowhere. */
export const NOT_A_TOOL = "not a tool or integration (consumer, industrial, media, transport, retail, bank, game or public brand)";

const keep = new Map();
for (const [category, titles] of Object.entries(KEEP)) {
  for (const title of titles) {
    if (!keep.has(title)) keep.set(title, []);
    if (!keep.get(title).includes(category)) keep.get(title).push(category);
  }
}
const excluded = new Map(Object.entries(EXCLUDED).flatMap(([reason, titles]) => titles.map((t) => [t, reason])));

/** `{ categories }` for a kept icon, `{ excluded: reason }` otherwise. An exclusion wins over a listing. */
export function curationOf(title, slug) {
  const reason = excluded.get(`@${slug}`) ?? excluded.get(title);
  if (reason) return { excluded: reason };
  const categories = keep.get(`@${slug}`) ?? keep.get(title);
  return categories?.length ? { categories } : { excluded: NOT_A_TOOL };
}
