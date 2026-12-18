import type { IconCategory, IconSearchFile } from "./types";

/*
 * Icon search, in English and French, without accents: every word of the query
 * must start a keyword of the icon (its name, its set's tags, their French
 * words) or a word of its category. Pure: built once from the data files.
 */

/** Lowercase, without accents or ligatures, words separated by spaces. */
export function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .replace(/œ/g, "oe")
    .replace(/æ/g, "ae")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export type SearchableIndex = {
  /** Icon names, in display order. */
  list: string[];
  cat: number[];
  categories: IconCategory[];
};

export type IconSearch = {
  /** Indexes of the matching icons, best first. Empty query: null. */
  search: (query: string) => number[] | null;
};

const STOP_WORDS = ["et", "and", "de", "des", "du", "la", "le", "les"];

/** Sorted words with the keyword ids they stand for. */
type Dictionary = { words: string[]; targets: number[][] };

function buildDictionary(entries: Map<string, Set<number>>): Dictionary {
  const words = [...entries.keys()].sort();
  return { words, targets: words.map((w) => [...(entries.get(w) ?? [])]) };
}

/** Index of the first word >= prefix. */
function lowerBound(words: string[], prefix: string): number {
  let lo = 0;
  let hi = words.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (words[mid] < prefix) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

/** Targets of every word starting with `term` (only exact matches for one letter). */
function lookup(dict: Dictionary, term: string): Set<number> {
  const out = new Set<number>();
  for (let i = lowerBound(dict.words, term); i < dict.words.length && dict.words[i].startsWith(term); i++) {
    if (term.length === 1 && dict.words[i] !== term) break;
    for (const t of dict.targets[i]) out.add(t);
  }
  return out;
}

export function createIconSearch(index: SearchableIndex, keywords?: IconSearchFile): IconSearch {
  const count = index.list.length;
  const names = index.list.map((n) => normalizeText(n));

  // Keyword dictionary: English words and their French words → keyword ids.
  const kw = new Map<string, Set<number>>();
  const add = (map: Map<string, Set<number>>, word: string, id: number) => {
    for (const w of normalizeText(word).split(" ")) {
      if (w.length < 2 && !/^[a-z0-9]$/.test(w)) continue;
      if (!map.has(w)) map.set(w, new Set());
      map.get(w)!.add(id);
    }
  };
  const iconsOf: number[][] = [];
  if (keywords) {
    keywords.words.forEach((word, id) => {
      add(kw, word, id);
      for (const fr of keywords.fr[word] ?? []) add(kw, fr, id);
    });
    keywords.icons.forEach((ids, icon) => {
      for (const id of ids) (iconsOf[id] ??= []).push(icon);
    });
  }
  const keywordDict = buildDictionary(kw);

  // Category labels, both languages, without their small words.
  const cats = new Map<string, Set<number>>();
  index.categories.forEach((c, i) => {
    add(cats, c.fr, i);
    add(cats, c.en, i);
  });
  for (const word of STOP_WORDS) cats.delete(word);
  const categoryDict = buildDictionary(cats);

  const nameWords = names.map((n) => n.split(" "));
  type Match = { hits: Set<number>; words: Set<string>; cats: Set<number> };

  function matches(term: string): Match {
    const hits = new Set<number>();
    const ids = lookup(keywordDict, term);
    for (const id of ids) for (const icon of iconsOf[id] ?? []) hits.add(icon);
    const words = new Set([...ids].map((id) => keywords!.words[id]));
    const inCategories = lookup(categoryDict, term);
    // Names are searched directly too (before the keywords are loaded, and for digits).
    for (let i = 0; i < count; i++) {
      if (inCategories.has(index.cat[i])) hits.add(i);
      else if (!keywords && (names[i].startsWith(term) || names[i].includes(` ${term}`))) hits.add(i);
    }
    return { hits, words, cats: inCategories };
  }

  return {
    search(query) {
      const terms = normalizeText(query).split(" ").filter(Boolean);
      if (terms.length === 0) return null;
      const found = terms.map(matches);
      let result = found[0].hits;
      for (const { hits } of found.slice(1)) result = new Set([...result].filter((i) => hits.has(i)));
      if (result.size === 0) return [];
      const phrase = terms.join(" ");
      // Name first, then a name word reached through a tag or a translation, then the category.
      const score = (i: number) => {
        const name = names[i];
        let points = 0;
        if (name === phrase) points = 40;
        else if (name.startsWith(phrase)) points = 30;
        else if (terms.every((t) => name.startsWith(t) || name.includes(` ${t}`))) points = 20;
        else if (terms.some((t) => name.includes(t))) points = 10;
        for (const m of found) {
          if (nameWords[i].some((w) => m.words.has(w))) points += 3;
          if (m.cats.has(index.cat[i])) points += 2;
        }
        return points;
      };
      return [...result]
        .map((i) => [i, score(i)] as const)
        .sort((a, b) => b[1] - a[1] || nameWords[a[0]].length - nameWords[b[0]].length || a[0] - b[0])
        .map(([i]) => i);
    },
  };
}
