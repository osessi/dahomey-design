import { normalizeText } from "@/lib/icons/search";
import type { LogoIndex } from "./types";

/*
 * Logo search, without accents: every word of the query must start a word of
 * the brand's name, its other names, its slug or one of its categories (French
 * or English). The name comes first in the ranking. Pure.
 */

const STOP_WORDS = new Set(["et", "and", "de", "des", "du", "la", "le", "les", "of", "the"]);

export type LogoSearch = (query: string) => number[] | null;

export function createLogoSearch(index: Pick<LogoIndex, "logos" | "categories">): LogoSearch {
  const catWords = index.categories.map((c) => normalizeText(`${c.fr} ${c.en}`).split(" ").filter((w) => !STOP_WORDS.has(w)));
  const names = index.logos.map((l) => normalizeText(l.title));
  const compact = names.map((n) => n.replace(/ /g, ""));
  const words = index.logos.map((l, i) => {
    const own = normalizeText([l.title, l.subtitle ?? "", ...(l.aliases ?? []), l.slug.replace(/-/g, " ")].join(" ")).split(" ");
    return { own: [...new Set([...own, compact[i]])], cats: [...new Set(l.cats.flatMap((c) => catWords[c] ?? []))] };
  });

  return (query) => {
    const all = normalizeText(query).split(" ").filter(Boolean);
    if (!all.length) return null;
    // Small words only count alone ("de" in "base de données" does not).
    const meaningful = all.filter((w) => !STOP_WORDS.has(w));
    const terms = meaningful.length ? meaningful : all;
    const phrase = terms.join(" ");
    const joined = terms.join("");
    const out: [number, number][] = [];
    words.forEach((w, i) => {
      let score = 0;
      for (const term of terms) {
        if (w.own.some((x) => x.startsWith(term))) score += 3;
        else if (w.cats.some((x) => x.startsWith(term))) score += 1;
        else if (compact[i].includes(joined) && joined.length > 2) score += 2;
        else return;
      }
      if (names[i] === phrase || compact[i] === joined) score += 40;
      else if (names[i].startsWith(phrase) || compact[i].startsWith(joined)) score += 20;
      out.push([i, score]);
    });
    return out.sort((a, b) => b[1] - a[1] || names[a[0]].length - names[b[0]].length || a[0] - b[0]).map(([i]) => i);
  };
}
