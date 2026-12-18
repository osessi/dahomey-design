import { normalizeText } from "@/lib/icons/search";
import { ILLU_LIBRARIES, ILLU_SUBJECTS, LIBRARIES, ILLU_SUBJECT_LABELS, type IlluIndexEntry, type IlluLibraryId, type IlluSubject } from "./types";

/*
 * Catalogue filters: a library, a subject and a query. Every word of the query
 * must start a word of the title, a tag (French or English), the library or the
 * subject, without accents. Pure.
 */

export type IlluFilter = { lib: IlluLibraryId | "all"; subject: IlluSubject | "all"; query: string };

const wordsOf = (e: IlluIndexEntry) =>
  normalizeText([e.title, ...e.tags, LIBRARIES[e.lib].name, LIBRARIES[e.lib].author, ILLU_SUBJECT_LABELS[e.subject], e.slug.replace(/-/g, " ")].join(" "))
    .split(" ")
    .filter(Boolean);

const cache = new WeakMap<IlluIndexEntry, string[]>();
const words = (e: IlluIndexEntry) => {
  let w = cache.get(e);
  if (!w) cache.set(e, (w = wordsOf(e)));
  return w;
};

export function matchesQuery(e: IlluIndexEntry, query: string): boolean {
  const terms = normalizeText(query).split(" ").filter(Boolean);
  if (!terms.length) return true;
  const own = words(e);
  return terms.every((t) => own.some((w) => w.startsWith(t)));
}

export function filterIllustrations(entries: IlluIndexEntry[], f: IlluFilter): IlluIndexEntry[] {
  return entries.filter((e) => (f.lib === "all" || e.lib === f.lib) && (f.subject === "all" || e.subject === f.subject) && matchesQuery(e, f.query));
}

/** Counts per library (for the current subject and query) and per subject (for the current library and query). */
export function illuCounts(entries: IlluIndexEntry[], f: IlluFilter) {
  const q = entries.filter((e) => matchesQuery(e, f.query));
  return {
    libs: ILLU_LIBRARIES.map((lib) => ({ id: lib, count: q.filter((e) => e.lib === lib && (f.subject === "all" || e.subject === f.subject)).length })),
    subjects: ILLU_SUBJECTS.map((s) => ({ id: s, count: q.filter((e) => e.subject === s && (f.lib === "all" || e.lib === f.lib)).length })),
  };
}
