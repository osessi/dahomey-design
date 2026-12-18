import { FLAG_DATA_URL, type FlagIndex } from "./types";

/** Client loader of the flag index (once per visit, fresh after a deploy). */
let index: Promise<FlagIndex> | null = null;

export function loadFlagIndex(version?: string): Promise<FlagIndex> {
  index ??= fetch(`${FLAG_DATA_URL}/index.json${version ? `?v=${version}` : ""}`)
    .then((r) => {
      if (!r.ok) throw new Error(`flags: ${r.status}`);
      return r.json() as Promise<FlagIndex>;
    })
    .catch((error) => {
      index = null;
      throw error;
    });
  return index;
}
