import type { ItemMeta } from "@/lib/registry/types";
import { CATEGORY_LABELS, displayTitle, itemHref } from "@/lib/site/nav";
import { ISO_CATEGORY_LABELS, type Figure } from "@/registry/dahomey/ui/isometric/types";
import { echo, queryTerms, rank, type Searchable } from "./answer";
import type { IconSource } from "./icon-source";
import { isoHref } from "@/lib/item-pages/hrefs";

/**
 * What Ifa answers with: registry items (components and blocks), isometric figures and,
 * when the build has them, icons. Each suggestion carries what its card needs: a name, a
 * category, the Pro flag, its page and the registry item that installs it.
 */

export type FigureMeta = Pick<Figure, "slug" | "title" | "description" | "category" | "tags" | "pro">;

type SuggestionBase = {
  /** Unique across kinds. */
  key: string;
  /** The registry item that installs it (`button`, `iso-parcel`, `icon-lucide-x`). */
  name: string;
  /** Display name, in French where the site has one. */
  title: string;
  /** Category label, shown on the card. */
  category: string;
  pro: boolean;
  /** Its page on the site. */
  href: string;
  description: string;
};

export type Suggestion =
  | (SuggestionBase & { kind: "component" | "block" })
  | (SuggestionBase & { kind: "isometric"; slug: string })
  | (SuggestionBase & { kind: "icon"; svg: string });

export type Library = {
  items: ItemMeta[];
  figures: FigureMeta[];
  icons?: IconSource | null;
};

export type IfaAnswer = {
  /** One sentence, in French, saying what was found (or that nothing was). */
  text: string;
  /** Best matches first (or the package's elements, in a useful order). */
  results: Suggestion[];
  /** Set when the results are a package Ifa composed for the request (a landing page…). */
  pack?: { title: string };
};

/** What answers the requests. `libraryResponder` today; the future agent plugs in here. */
export interface IfaResponder {
  answer(query: string, library: Library): IfaAnswer | Promise<IfaAnswer>;
}

/** Components, blocks and figures shown at most. */
export const MAX_SUGGESTIONS = 6;
/** Icons added at most, after them. */
export const MAX_ICONS = 3;

/** A figure's own page. */
export const figureHref = (slug: string) => isoHref(slug);

export function itemSuggestion(item: ItemMeta): Suggestion {
  return {
    kind: item.category === "blocs" ? "block" : "component",
    key: `item:${item.name}`,
    name: item.name,
    title: displayTitle(item),
    category: CATEGORY_LABELS[item.category] ?? item.category,
    pro: item.pro,
    href: itemHref(item.name),
    description: item.description,
  };
}

export function figureSuggestion(figure: FigureMeta): Suggestion {
  return {
    kind: "isometric",
    key: `iso:${figure.slug}`,
    name: `iso-${figure.slug}`,
    slug: figure.slug,
    title: figure.title,
    category: `Isométrique · ${ISO_CATEGORY_LABELS[figure.category]}`,
    pro: figure.pro,
    href: figureHref(figure.slug),
    description: figure.description,
  };
}

type Entry = Searchable & { suggestion: Suggestion };

function entries(library: Library): Entry[] {
  return [
    ...library.items.map((item) => ({ ...item, suggestion: itemSuggestion(item) })),
    ...library.figures.map((figure) => ({
      name: figure.slug,
      title: figure.title,
      description: figure.description,
      category: `${figure.category} ${ISO_CATEGORY_LABELS[figure.category]}`,
      tags: [...figure.tags, "isometrique", "illustration", "dessin"],
      suggestion: figureSuggestion(figure),
    })),
  ];
}

/**
 * Packages Ifa composes when the request names a kind of page or screen rather than one
 * element. Names that are not in the library are skipped: a package only lists what exists.
 */
type Pack = {
  title: string;
  /** Words (normalized, folded) that ask for it. */
  triggers: string[];
  /** Words that only describe it further (« tableau » de bord): they do not count as a search. */
  filler?: string[];
  items: string[];
  figures: string[];
};

export const PACKS: Pack[] = [
  {
    title: "pour une page d'accueil",
    triggers: ["landing", "accueil", "vitrine", "lancement", "marketing", "homepage", "hero"],
    items: ["button", "badge", "card", "avatar", "accordion"],
    figures: ["browser-window"],
  },
  {
    title: "pour un formulaire",
    triggers: ["formulaire", "form", "contact", "inscription", "connexion", "login", "signup"],
    items: ["label", "input", "textarea", "select", "checkbox", "button"],
    figures: [],
  },
  {
    title: "pour un tableau de bord",
    triggers: ["dashboard", "bord", "admin", "statistique", "analytics"],
    filler: ["tableau"],
    items: ["card", "table", "tabs", "badge", "avatar"],
    figures: ["bar-chart"],
  },
  {
    title: "pour un assistant",
    triggers: ["assistant", "chatbot", "ia", "agent"],
    items: ["orb", "fa-loader", "input", "toast"],
    figures: ["chat-bubbles"],
  },
];

/** Words that ask for a package without saying which (« une landing page complète »). */
const PACK_FILLER = new Set(["page", "site", "ecran", "ensemble", "pack", "kit", "complet", "complete", "template", "modele", "web"]);

function findPack(groups: string[][], all: Entry[]): Pack | null {
  const asked = groups.map((g) => g[0]!);
  for (const pack of PACKS) {
    if (!asked.some((w) => pack.triggers.includes(w))) continue;
    // A package only when the rest of the request names nothing in particular:
    // « un bouton pour mon formulaire » is a button, « un formulaire de contact » a package.
    const rest = groups.filter(([w]) => !pack.triggers.includes(w!) && !pack.filler?.includes(w!) && !PACK_FILLER.has(w!));
    if (rest.length === 0 || rank(rest, all, 1).length === 0) return pack;
  }
  return null;
}

function packSuggestions(pack: Pack, library: Library): Suggestion[] {
  const items = pack.items.flatMap((name) => {
    const item = library.items.find((i) => i.name === name);
    return item ? [itemSuggestion(item)] : [];
  });
  const figures = pack.figures.flatMap((slug) => {
    const figure = library.figures.find((f) => f.slug === slug);
    return figure ? [figureSuggestion(figure)] : [];
  });
  return [...items, ...figures].slice(0, MAX_SUGGESTIONS);
}

async function iconSuggestions(query: string, icons: IconSource | null | undefined): Promise<Suggestion[]> {
  if (!icons) return [];
  // An icon library that fails to load leaves the rest of the answer standing.
  const hits = await icons.search(query, MAX_ICONS).catch(() => []);
  return hits.slice(0, MAX_ICONS).map((hit) => ({
    kind: "icon",
    key: `icon:${hit.id}`,
    name: hit.item,
    title: hit.title,
    category: `Icône · ${hit.category}`,
    pro: false,
    href: hit.href,
    description: hit.title,
    svg: hit.svg,
  }));
}

const plural = (n: number) => `${n} élément${n > 1 ? "s" : ""}`;

/**
 * Searches the whole library (fuzzy, accent-blind, French synonyms) and composes the answer:
 * a package when the request names a kind of page, the best matches otherwise. Never invents
 * anything: every suggestion exists, and it says so when nothing matches.
 */
export async function consult(query: string, library: Library): Promise<IfaAnswer> {
  const asked = query.trim().replace(/\s+/g, " ");
  if (!asked) {
    return { text: "Dis-moi ce que tu cherches : un bouton, un chargement, une orbe…", results: [] };
  }

  const groups = queryTerms(asked);
  const all = entries(library);

  const pack = groups.length > 0 ? findPack(groups, all) : null;
  if (pack) {
    const results = packSuggestions(pack, library);
    if (results.length >= 2) {
      return {
        text: `Pour « ${echo(asked)} », Ifa te propose un ensemble ${pack.title} : ${plural(results.length)} de la bibliothèque.`,
        results,
        pack: { title: `Ensemble ${pack.title}` },
      };
    }
  }

  const found = rank(groups, all, MAX_SUGGESTIONS).map((e) => e.suggestion);
  const results = [...found, ...(await iconSuggestions(asked, library.icons))];

  if (results.length === 0) {
    return {
      text: `Rien dans la bibliothèque ne correspond à « ${echo(asked)} ». Essaie un autre mot : bouton, chargement, avatar, orbe…`,
      results,
    };
  }
  return {
    text: `J'ai trouvé ${plural(results.length)} dans la bibliothèque pour « ${echo(asked)} ».`,
    results,
  };
}

/** The responder of the site: the library search above. */
export const libraryResponder: IfaResponder = { answer: consult };
