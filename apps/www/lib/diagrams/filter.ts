import { DIAGRAM_FAMILIES, type DiagramFamily } from "@/registry/dahomey/ui/diagrams/geometry";

type Searchable = { slug: string; title: string; description: string; tags: string[]; family: DiagramFamily };

const fold = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

/** Whether every word of the search is in the diagram's title, description, tags or slug, accents ignored. */
export function matches(d: Searchable, query: string): boolean {
  const words = fold(query).split(/\s+/).filter(Boolean);
  if (!words.length) return true;
  const hay = fold([d.title, d.slug, d.description, ...d.tags].join(" "));
  return words.every((w) => hay.includes(w));
}

export function filterDiagrams<T extends Searchable>(list: T[], family: DiagramFamily | "all", query: string): T[] {
  return list.filter((d) => (family === "all" || d.family === family) && matches(d, query));
}

/** Diagrams per family under the search; empty families left out. */
export function familyCounts(list: Searchable[], query = ""): { family: DiagramFamily; count: number }[] {
  return DIAGRAM_FAMILIES.map((family) => ({ family, count: list.filter((d) => d.family === family && matches(d, query)).length })).filter(
    (c) => c.count > 0,
  );
}
