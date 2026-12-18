import { loadFlagIndex } from "./data";
import { createFlagSearch, type FlagSearch } from "./search";
import type { FlagIndex } from "./types";

/* Adapter for the ⌘K search: flag hits that open the flag page. Loads on the first query. */

export type FlagHit = { id: string; title: string; context: string; url: string };

let ready: Promise<{ index: FlagIndex; search: FlagSearch }> | null = null;

export async function searchFlags(query: string, limit = 4): Promise<FlagHit[]> {
  if (!query.trim()) return [];
  ready ??= loadFlagIndex()
    .then((index) => ({ index, search: createFlagSearch(index) }))
    .catch((error) => {
      ready = null;
      throw error;
    });
  const { index, search } = await ready;
  return (search(query) ?? []).slice(0, limit).map((i) => {
    const flag = index.flags[i];
    return {
      id: `flag:${flag.id}`,
      title: flag.fr,
      context: `Drapeaux · ${flag.alpha2 ?? flag.id.toUpperCase()}`,
      url: `/drapeaux?drapeau=${flag.id}`,
    };
  });
}
