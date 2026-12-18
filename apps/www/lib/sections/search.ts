/** One house item as the hero prompt demo searches it. */
export type CatalogEntry = { title: string; lead: string; href: string; collection: string };

const fold = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
const STOP = new Set(["une", "des", "les", "pour", "avec", "dans", "sur", "qui", "que", "mon", "mes", "son", "ses", "the", "and", "aux", "est", "pas", "plus", "par"]);

/** The house items that answer a brief best: rare words weigh more, a word in the title triple. */
export function searchCatalog(catalog: CatalogEntry[], brief: string, limit = 6) {
  const words = [
    ...new Set(
      fold(brief)
        .split(/[^a-z0-9]+/)
        .filter((w) => w.length > 2 && !STOP.has(w))
        .map((w) => (w.length > 5 ? w.slice(0, w.length - 1) : w)),
    ),
  ];
  if (!words.length) return [];
  const docs = catalog.map((item) => ({ item, title: fold(item.title), lead: fold(item.lead) }));
  const weight = new Map(words.map((w) => [w, Math.log((docs.length + 1) / (docs.filter((d) => d.title.includes(w) || d.lead.includes(w)).length + 1))]));
  return docs
    .map((d) => ({ item: d.item, score: words.reduce((n, w) => n + (weight.get(w) ?? 0) * ((d.title.includes(w) ? 3 : 0) + (d.lead.includes(w) ? 1 : 0)), 0) }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || a.item.title.localeCompare(b.item.title, "fr"))
    .slice(0, limit)
    .map((x) => x.item);
}
