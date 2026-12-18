import { normalizeText } from "@/lib/icons/search";
import type { FlagIndex } from "./types";

/*
 * Flag search, French and English, without accents: by name (of the flag and
 * of its country, for a region), by code (ISO alpha-2, alpha-3, numeric, or
 * the collection's code such as "us-tx"), or by continent, region and kind.
 * A code typed whole ranks its flag first. Pure.
 */

const STOP_WORDS = new Set(["et", "and", "de", "des", "du", "la", "le", "les", "of", "the", "d", "l"]);

export type FlagSearch = (query: string) => number[] | null;

export function createFlagSearch(index: Pick<FlagIndex, "flags" | "regions" | "continents" | "kinds">): FlagSearch {
  const words = (text: string) => normalizeText(text).split(" ").filter((w) => w && !STOP_WORDS.has(w));
  const regionWords = new Map(index.regions.map((r) => [r.id, words(`${r.fr} ${r.en}`)]));
  const continentWords = new Map(index.continents.map((c) => [c.id, words(`${c.fr} ${c.en}`)]));
  const kindWords = new Map(index.kinds.map((k) => [k.id, words(`${k.fr} ${k.en}`)]));
  const byId = new Map(index.flags.map((f) => [f.id, f]));

  const entries = index.flags.map((f) => {
    const parent = f.parent ? byId.get(f.parent) : undefined;
    const codes = [f.id, f.id.replace(/-/g, ""), f.alpha2, f.alpha3, f.numeric].filter(Boolean).map((c) => normalizeText(c!).replace(/ /g, ""));
    return {
      names: [normalizeText(f.fr), normalizeText(f.en)],
      own: [...new Set([...words(f.fr), ...words(f.en)])],
      parent: parent ? [...new Set([...words(parent.fr), ...words(parent.en)])] : [],
      place: [...(f.region ? (regionWords.get(f.region) ?? []) : []), ...(continentWords.get(f.continent) ?? []), ...(kindWords.get(f.kind) ?? [])],
      codes,
    };
  });

  return (query) => {
    const terms = words(query);
    const raw = normalizeText(query).replace(/ /g, "");
    if (!raw) return null;
    const phrase = terms.join(" ");
    const out: [number, number][] = [];
    entries.forEach((e, i) => {
      let score = 0;
      // A whole code: "bj", "ben", "204", "us-tx".
      if (e.codes.includes(raw)) score += 100;
      let all = true;
      for (const term of terms) {
        if (e.own.some((w) => w.startsWith(term))) score += 4;
        else if (e.codes.some((c) => c.startsWith(term)) && term.length >= 2) score += 3;
        else if (e.parent.some((w) => w.startsWith(term))) score += 2;
        else if (e.place.some((w) => w.startsWith(term))) score += 1;
        else all = false;
      }
      if (!all && score < 100) return;
      if (e.names.includes(phrase)) score += 40;
      else if (e.names.some((n) => n.startsWith(phrase))) score += 20;
      out.push([i, score]);
    });
    return out.sort((a, b) => b[1] - a[1] || a[0] - b[0]).map(([i]) => i);
  };
}
