import { normalizeText } from "@/lib/icons/search";
import type { SoundIndex } from "./types";

/*
 * Sound search, in French and English, without accents: every word of the
 * query must start a word of the sound's name, its keywords (English and
 * French) or its category. Name matches rank first. Pure.
 */

const STOP_WORDS = new Set(["et", "and", "de", "des", "du", "la", "le", "les", "un", "une", "of", "the", "a"]);

export type SoundSearch = (query: string) => number[] | null;

export function createSoundSearch(index: Pick<SoundIndex, "sounds" | "categories">): SoundSearch {
  const catWords = index.categories.map((c) => normalizeText(`${c.fr} ${c.en}`).split(" "));
  const names = index.sounds.map((s) => normalizeText(s.title));
  const words = index.sounds.map((s) => ({
    own: [...new Set(normalizeText(`${s.title} ${s.slug.replace(/-/g, " ")}`).split(" "))],
    keys: [...new Set(normalizeText(`${s.en} ${s.fr}`).split(" "))],
    cat: catWords[s.cat] ?? [],
  }));

  return (query) => {
    const all = normalizeText(query).split(" ").filter(Boolean);
    if (!all.length) return null;
    const meaningful = all.filter((w) => !STOP_WORDS.has(w));
    const terms = meaningful.length ? meaningful : all;
    const phrase = terms.join(" ");
    const out: [number, number][] = [];
    words.forEach((w, i) => {
      let score = 0;
      for (const term of terms) {
        if (w.own.some((x) => x.startsWith(term))) score += 4;
        else if (w.cat.some((x) => x.startsWith(term))) score += 2;
        else if (w.keys.some((x) => x.startsWith(term))) score += 1;
        else return;
      }
      if (names[i].startsWith(phrase)) score += 10;
      out.push([i, score]);
    });
    return out.sort((a, b) => b[1] - a[1] || a[0] - b[0]).map(([i]) => i);
  };
}
