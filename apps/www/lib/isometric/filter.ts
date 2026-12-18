import { ISO_CATEGORIES, type Figure, type IsoCategory } from "@/registry/dahomey/ui/isometric/types";

export type Access = "all" | "free" | "pro";
export type IsoFilter = { category: IsoCategory | "all"; access: Access; query: string };

const fold = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

/** Whether a figure matches the search: every word in its title, tags or slug, accents ignored. */
export function matches(figure: Figure, query: string): boolean {
  const words = fold(query).split(/\s+/).filter(Boolean);
  if (!words.length) return true;
  const hay = fold([figure.title, figure.slug, ...figure.tags].join(" "));
  return words.every((w) => hay.includes(w));
}

const byAccess = (figure: Figure, access: Access) => access === "all" || (access === "pro") === figure.pro;

export function filterFigures(figures: Figure[], filter: IsoFilter): Figure[] {
  return figures.filter(
    (f) => (filter.category === "all" || f.category === filter.category) && byAccess(f, filter.access) && matches(f, filter.query),
  );
}

/** Figures per category under the access filter and the search (the sidebar counts). Empty categories are left out. */
export function categoryCounts(figures: Figure[], access: Access, query = ""): { category: IsoCategory; count: number }[] {
  return ISO_CATEGORIES.map((category) => ({
    category,
    count: figures.filter((f) => f.category === category && byAccess(f, access) && matches(f, query)).length,
  })).filter((c) => c.count > 0);
}
