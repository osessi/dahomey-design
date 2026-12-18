import type { IconData } from "@/lib/icon-engine";
import { expandIndex, type IconIndex, type IconIndexFile, type IconSearchFile } from "./types";

/*
 * Client loader of the icon data: the index first, the keywords when a search
 * needs them, and the drawings by chunk, as the grid reaches them.
 */

export const ICON_DATA_URL = "/icons/data";

let index: Promise<IconIndex> | null = null;
let search: Promise<IconSearchFile> | null = null;
const chunks = new Map<number, IconData[]>();
const pending = new Map<number, Promise<IconData[]>>();

async function json<T>(url: string): Promise<T> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url}: ${response.status}`);
  return (await response.json()) as T;
}

/** The index; `version` (known at build) keeps a cached index from outliving a deploy. */
export function loadIndex(version?: string): Promise<IconIndex> {
  index ??= json<IconIndexFile>(`${ICON_DATA_URL}/index.json${version ? `?v=${version}` : ""}`)
    .then(expandIndex)
    .catch((error) => {
      index = null;
      throw error;
    });
  return index;
}

export function loadSearch(version: string): Promise<IconSearchFile> {
  search ??= json<IconSearchFile>(`${ICON_DATA_URL}/search.json?v=${version}`).catch((error) => {
    search = null;
    throw error;
  });
  return search;
}

export function loadedChunk(chunk: number): IconData[] | undefined {
  return chunks.get(chunk);
}

export function loadChunk(chunk: number, version: string): Promise<IconData[]> {
  const done = chunks.get(chunk);
  if (done) return Promise.resolve(done);
  let promise = pending.get(chunk);
  if (!promise) {
    promise = json<IconData[]>(`${ICON_DATA_URL}/chunks/${chunk}.json?v=${version}`)
      .then((data) => {
        chunks.set(chunk, data);
        return data;
      })
      .finally(() => pending.delete(chunk));
    pending.set(chunk, promise);
  }
  return promise;
}

/** The drawing of icon `i`, when its chunk is loaded. */
export function iconData(idx: IconIndex, i: number): IconData | undefined {
  return chunks.get(idx.chunk[i])?.[i - idx.chunkStart[idx.chunk[i]]];
}

/** The drawing of icon `i`, loading its chunk if needed. */
export async function fetchIconData(idx: IconIndex, i: number): Promise<IconData> {
  const data = await loadChunk(idx.chunk[i], idx.v);
  return data[i - idx.chunkStart[idx.chunk[i]]];
}
