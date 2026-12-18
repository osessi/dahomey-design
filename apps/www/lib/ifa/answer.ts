import type { ItemMeta } from "@/lib/registry";
import { addPrefix, installCommand as shadcnAdd, itemUrl } from "@/lib/site/install";

/**
 * « Demande à Ifa »: a plain search of the Dahomey library, no language model. This file
 * holds the scoring and the registry-item search; `library.ts` widens it to the isometric
 * figures and the icons, and composes the answer the panel shows.
 */

export type ItemAnswer = {
  /** One sentence, in French, saying what was found (or that nothing was). */
  text: string;
  /** Best matches first, at most `MAX_RESULTS`. */
  results: ItemMeta[];
};

export const MAX_RESULTS = 5;
/** Longest query quoted back in the answer text. */
export const ECHO_MAX = 60;
/** What Ifa's copy button copies: the full-URL form, which works without declaring @dahomey. */
export const installCommand = (name: string) => shadcnAdd("pnpm", name, { url: true });
/** One command for several items (a package), in the same full-URL form, without repeats. */
export const installAllCommand = (names: string[]) => `${addPrefix("pnpm")} ${[...new Set(names)].map(itemUrl).join(" ")}`;

/** Lowercase, without accents: « Fenêtre » and « fenetre » are the same word. */
export function normalize(text: string): string {
  return text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

/** Very light plural folding, applied to both sides: boutons → bouton, tabs → tab. */
function fold(word: string): string {
  return word.length > 3 && word.endsWith("s") && !word.endsWith("ss") ? word.slice(0, -1) : word;
}

export function words(text: string): string[] {
  return normalize(text)
    .split(/[^a-z0-9]+/)
    .filter(Boolean)
    .map(fold);
}

// Words that carry no intent in a request (« je cherche un bouton pour mon formulaire »).
const STOPWORDS = new Set(
  (
    "a ai au aux avec c ce ces cet cette d dan de des du elle en est et faire faut il j je l la le les leur " +
    "m ma me mes moi mon n ne nou on ou pa par plu pour qu que quel quelle qui quoi sa san se ses son sur " +
    "ta te tes toi ton tu un une veux voudrai vou y cherche besoin truc chose comment " +
    "an and for i in my of on or the to want need with"
  )
    .split(" ")
    .map(fold),
);

/**
 * French words people type, mapped to the English vocabulary of the registry (names, titles,
 * tags). Keys are normalized and folded, like the query.
 */
const SYNONYMS: Record<string, string[]> = {
  bouton: ["button"],
  fenetre: ["dialog", "modal", "window"],
  modale: ["dialog", "modal"],
  modal: ["dialog"],
  popup: ["dialog", "popover"],
  notification: ["toast", "notification"],
  alerte: ["alert", "toast"],
  message: ["toast", "notification"],
  onglet: ["tabs", "tab"],
  interrupteur: ["switch", "toggle"],
  bascule: ["switch", "toggle"],
  case: ["checkbox"],
  cocher: ["checkbox", "check"],
  champ: ["input", "field"],
  saisie: ["input", "field"],
  texte: ["text"],
  formulaire: ["form"],
  profil: ["profile", "avatar"],
  equipe: ["user", "team"],
  utilisateur: ["user"],
  chargement: ["loader", "loading"],
  charger: ["loader", "loading"],
  attente: ["loader", "loading", "pending"],
  spinner: ["loader", "spinner"],
  orbe: ["orb"],
  assistant: ["assistant", "agent"],
  ia: ["ai", "assistant"],
  agent: ["agent", "assistant"],
  ecoute: ["listening"],
  ecouter: ["listening"],
  dort: ["sleeping"],
  sommeil: ["sleeping"],
  dormir: ["sleeping"],
  reflechit: ["thinking"],
  reflexion: ["thinking"],
  consulte: ["consulting"],
  recherche: ["consulting", "search"],
  agit: ["acting"],
  action: ["acting", "action"],
  confirme: ["confirming"],
  confirmation: ["confirming"],
  parle: ["speaking"],
  parler: ["speaking"],
  voix: ["voice", "speaking"],
  yeux: ["eyes", "gaze"],
  regard: ["gaze", "eyes"],
  signe: ["sign", "glyph"],
  icone: ["icon", "glyph"],
  motif: ["pattern"],
  theme: ["theme", "themed", "colour", "color"],
  couleur: ["colour", "color", "theme"],
  etiquette: ["badge", "label", "tag"],
  pastille: ["badge"],
  infobulle: ["tooltip"],
  menu: ["menu", "dropdown"],
  liste: ["list", "select"],
  deroulante: ["select", "dropdown"],
  carte: ["card"],
  tableau: ["table"],
  animation: ["animation", "animated"],
  anime: ["animation", "animated"],
  effet: ["effect", "animation"],
};

const SYNONYM_INDEX = new Map(
  Object.entries(SYNONYMS).map(([key, values]) => [fold(key), values.flatMap(words)]),
);

// How much a word counts, by where it is found in an item.
const WEIGHT = { name: 10, namePart: 7, title: 7, tag: 5, category: 4, description: 2 } as const;
// How well it matches.
const EXACT = 1;
const PREFIX = 0.6;
const TYPO = 0.5;
/** Results under this share of the best score are noise (a word met once in a description). */
const RELATIVE_CUTOFF = 0.25;

/** What the scoring reads: registry items, isometric figures, anything with these fields. */
export type Searchable = {
  name: string;
  title: string;
  description: string;
  /** Category words (its id and, when they differ, its label). */
  category: string;
  tags: string[];
};

type Indexed = {
  name: string;
  nameParts: string[];
  title: string[];
  tags: string[];
  category: string[];
  description: Set<string>;
};

/** Levenshtein distance, giving up past `max`. */
function editDistance(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let best = i;
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j]! + 1, cur[j - 1]! + 1, prev[j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1));
      best = Math.min(best, cur[j]!);
    }
    if (best > max) return max + 1;
    prev = cur;
  }
  return prev[b.length]!;
}

/** How well `term` matches one word of an item: 1 exact, less for a prefix or a typo, else 0. */
function wordMatch(term: string, word: string, fuzzy: boolean): number {
  if (term === word) return EXACT;
  if (term.length >= 3 && word.startsWith(term)) return PREFIX;
  if (fuzzy && term.length >= 4) {
    const allowed = term.length >= 7 ? 2 : 1;
    if (editDistance(term, word, allowed) <= allowed) return TYPO;
  }
  return 0;
}

const best = (term: string, list: Iterable<string>, fuzzy: boolean) => {
  let score = 0;
  for (const word of list) score = Math.max(score, wordMatch(term, word, fuzzy));
  return score;
};

function index(item: Searchable): Indexed {
  return {
    name: words(item.name).join(" "),
    nameParts: words(item.name),
    title: words(item.title),
    tags: item.tags.flatMap(words),
    category: words(item.category),
    description: new Set(words(item.description)),
  };
}

function termScore(term: string, entry: Indexed): number {
  const descriptionMatch = entry.description.has(term)
    ? EXACT
    : term.length >= 4 && [...entry.description].some((w) => w.startsWith(term))
      ? PREFIX
      : 0;
  return (
    (entry.name === term ? WEIGHT.name : WEIGHT.namePart * best(term, entry.nameParts, true)) +
    WEIGHT.title * best(term, entry.title, true) +
    WEIGHT.tag * best(term, entry.tags, true) +
    WEIGHT.category * best(term, entry.category, false) +
    WEIGHT.description * descriptionMatch
  );
}

/** The search terms of a query: each meaningful word, with its English equivalents. */
export function queryTerms(query: string): string[][] {
  return words(query)
    .filter((w) => w.length >= 2 && !STOPWORDS.has(w))
    .map((w) => [w, ...(SYNONYM_INDEX.get(w) ?? [])]);
}

/**
 * Searches the library: fuzzy over name, title, description, category and tags, accent-blind,
 * with French synonyms for common interface words. Never invents an answer: it only returns
 * items that exist, and says so when none match.
 */
export function answer(query: string, items: ItemMeta[]): ItemAnswer {
  const asked = query.trim().replace(/\s+/g, " ");
  if (!asked) {
    return { text: "Dis-moi ce que tu cherches : un bouton, un chargement, une orbe…", results: [] };
  }

  const results = rank(queryTerms(asked), items, MAX_RESULTS);

  if (results.length === 0) {
    return {
      text: `Rien dans la bibliothèque ne correspond à « ${echo(asked)} ». Essaie un autre mot : bouton, chargement, avatar, orbe…`,
      results,
    };
  }
  const n = results.length;
  return {
    text: `J'ai trouvé ${n} élément${n > 1 ? "s" : ""} dans la bibliothèque pour « ${echo(asked)} ».`,
    results,
  };
}

/**
 * Entries matching the search term groups, best first, at most `max`. Each group (a query
 * word and its synonyms) adds its best match; results under `RELATIVE_CUTOFF` of the best
 * score are dropped; ties keep the list order.
 */
export function rank<T extends Searchable>(groups: string[][], entries: T[], max: number): T[] {
  if (groups.length === 0) return [];
  const scored = entries
    .map((entry, order) => {
      const indexed = index(entry);
      const score = groups.reduce((sum, terms) => sum + Math.max(...terms.map((t) => termScore(t, indexed))), 0);
      return { entry, score, order };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score || a.order - b.order);

  const top = scored[0]?.score ?? 0;
  return scored
    .filter((r) => r.score >= top * RELATIVE_CUTOFF)
    .slice(0, max)
    .map((r) => r.entry);
}

/** The query as quoted back in the answer, cut short past `ECHO_MAX` characters. */
export function echo(query: string): string {
  return query.length > ECHO_MAX ? `${query.slice(0, ECHO_MAX - 1).trimEnd()}…` : query;
}
