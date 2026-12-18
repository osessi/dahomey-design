import { readFileSync } from "node:fs";
import path from "node:path";
import { MAP_ID } from "./module";
import type { MapEntry, MapIndex } from "./types";

/** Generated data, read from disk only: never from a path built out of the request. */
const DATA_DIR = path.join(/* turbopackIgnore: true */ process.cwd(), "public/maps/data");

let index: MapIndex | null | undefined;
let byId: globalThis.Map<string, MapEntry> | undefined;

export function readMapIndex(): MapIndex | null {
  if (index !== undefined) return index;
  try {
    index = JSON.parse(readFileSync(path.join(DATA_DIR, "index.json"), "utf8")) as MapIndex;
  } catch {
    index = null;
  }
  return index;
}

export function findMap(id: string): MapEntry | null {
  const idx = readMapIndex();
  if (!idx) return null;
  byId ??= new globalThis.Map(idx.maps.map((m) => [m.id, m]));
  return byId.get(id) ?? null;
}

/** The data of a map the index lists, or null. The file name comes from the index entry, never from the request. */
export function readMapData(entry: MapEntry): string | null {
  if (!MAP_ID.test(entry.id)) return null;
  try {
    return readFileSync(path.join(DATA_DIR, "maps", `${entry.id}.json`), "utf8");
  } catch {
    return null;
  }
}
