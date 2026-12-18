import { loadLogoIndex } from "./data";
import { createLogoSearch, type LogoSearch } from "./search";
import type { LogoIndex } from "./types";

/* Adapter for the ⌘K search: logo hits that open the logo page. Loads on the first query. */

export type LogoHit = { id: string; title: string; context: string; url: string };

let ready: Promise<{ index: LogoIndex; search: LogoSearch }> | null = null;

export async function searchLogos(query: string, limit = 4): Promise<LogoHit[]> {
  if (!query.trim()) return [];
  ready ??= loadLogoIndex()
    .then((index) => ({ index, search: createLogoSearch(index) }))
    .catch((error) => {
      ready = null;
      throw error;
    });
  const { index, search } = await ready;
  return (search(query) ?? []).slice(0, limit).map((i) => {
    const logo = index.logos[i];
    return {
      id: `logo:${logo.slug}`,
      title: logo.title,
      context: `Logos · ${index.categories[logo.cats[0]]?.fr ?? "Marque"}`,
      url: `/logos?logo=${logo.slug}`,
    };
  });
}
