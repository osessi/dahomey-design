import { loadIndex, loadSearch } from "./data";
import { createIconSearch, type IconSearch } from "./search";
import { iconLabel, type IconIndex } from "./types";

/*
 * Adapter for the ⌘K search: icon hits that open the icon page. The data loads
 * the first time a query is typed, not with the docs.
 */

export type IconHit = { id: string; title: string; context: string; url: string };

let ready: Promise<{ index: IconIndex; engine: IconSearch }> | null = null;

function load() {
  ready ??= loadIndex()
    .then(async (index) => ({ index, engine: createIconSearch(index, await loadSearch(index.v)) }))
    .catch((error) => {
      ready = null;
      throw error;
    });
  return ready;
}

export async function searchIcons(query: string, limit = 5): Promise<IconHit[]> {
  if (!query.trim()) return [];
  const { index, engine } = await load();
  return (engine.search(query) ?? []).slice(0, limit).map((i) => ({
    id: `icon:${index.ids[i]}`,
    title: iconLabel(index.list[i]),
    context: `Icônes · ${index.sets[index.set[i]].name}`,
    url: `/icons?q=${encodeURIComponent(query.trim())}&icone=${index.ids[i]}`,
  }));
}
