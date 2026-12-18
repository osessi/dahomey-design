import { readFileSync } from "node:fs";
import path from "node:path";
import type { IconData } from "@/lib/icon-engine";
import { expandIndex, type IconCategory, type IconIndex, type IconIndexFile, type IconSetInfo } from "./types";

export type IconSummary = { v: string; total: number; sets: IconSetInfo[]; categories: IconCategory[] };

/** Generated data, read from disk only: never from a URL built out of the request. */
const DATA_DIR = path.join(/* turbopackIgnore: true */ process.cwd(), "public/icons/data");

let index: IconIndex | null | undefined;
const chunks = new Map<number, IconData[]>();

/** The expanded index of the generated icon data, or null when it is not generated. */
export function readIconIndex(): IconIndex | null {
  if (index !== undefined) return index;
  try {
    index = expandIndex(JSON.parse(readFileSync(path.join(DATA_DIR, "index.json"), "utf8")) as IconIndexFile);
  } catch {
    index = null;
  }
  return index;
}

/** Drawings of one chunk. Only a whole number below the index's chunk count reaches the disk. */
export function readIconChunk(chunk: number): IconData[] | null {
  const idx = readIconIndex();
  if (!idx || !Number.isInteger(chunk) || chunk < 0 || chunk >= idx.chunks) return null;
  let data = chunks.get(chunk);
  if (!data) {
    try {
      data = JSON.parse(readFileSync(path.join(DATA_DIR, "chunks", `${chunk}.json`), "utf8")) as IconData[];
    } catch {
      return null;
    }
    chunks.set(chunk, data);
  }
  return data;
}

/**
 * Sets, categories and total of the generated icon data, read on the server
 * (pages are static, so at build time). Null when the data is not generated.
 */
export function readIconSummary(): IconSummary | null {
  const idx = readIconIndex();
  return idx ? { v: idx.v, total: idx.total, sets: idx.sets, categories: idx.categories } : null;
}
