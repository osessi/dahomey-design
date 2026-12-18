import { readFileSync } from "node:fs";
import path from "node:path";
import type { FlagEntry, FlagFile, FlagIndex } from "./types";

/** Generated data, read from disk only: never from a path built out of the request. */
const DATA_DIR = path.join(/* turbopackIgnore: true */ process.cwd(), "public/flags/data");

let index: FlagIndex | null | undefined;
let byId: Map<string, FlagEntry> | undefined;

export function readFlagIndex(): FlagIndex | null {
  if (index !== undefined) return index;
  try {
    index = JSON.parse(readFileSync(path.join(DATA_DIR, "index.json"), "utf8")) as FlagIndex;
  } catch {
    index = null;
  }
  return index;
}

export function findFlag(id: string): FlagEntry | null {
  const idx = readFlagIndex();
  if (!idx) return null;
  byId ??= new Map(idx.flags.map((f) => [f.id, f]));
  return byId.get(id) ?? null;
}

/** A file the index lists for this flag; any other reads nothing. */
export function readFlagFile(flag: FlagEntry, file: FlagFile): string | null {
  if (!flag.shapes[file] || !["rect", "square", "circle"].includes(file)) return null;
  try {
    return readFileSync(path.join(DATA_DIR, "svg", file, `${flag.id}.svg`), "utf8");
  } catch {
    return null;
  }
}

export type FlagSummary = Omit<FlagIndex, "flags">;

export function readFlagSummary(): FlagSummary | null {
  const idx = readFlagIndex();
  if (!idx) return null;
  return { v: idx.v, total: idx.total, iso: idx.iso, sources: idx.sources, kinds: idx.kinds, continents: idx.continents, regions: idx.regions };
}
