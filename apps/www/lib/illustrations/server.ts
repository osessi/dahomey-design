import { readFileSync } from "node:fs";
import path from "node:path";
import type { IlluIndex, IlluIndexEntry } from "./types";

/** Generated data, read from disk only: never from a path built out of the request. */
const DATA_DIR = path.join(/* turbopackIgnore: true */ process.cwd(), "public/illustrations/data");

let index: IlluIndex | null | undefined;
let byName: Map<string, IlluIndexEntry> | undefined;

/** The generated index, or null when it is not built. */
export function readIlluIndex(): IlluIndex | null {
  if (index !== undefined) return index;
  try {
    index = JSON.parse(readFileSync(path.join(DATA_DIR, "index.json"), "utf8")) as IlluIndex;
  } catch {
    index = null;
  }
  return index;
}

/** One illustration by its file name (`<lib>-<slug>`), only if the index lists it. */
export function findIllustration(file: string): IlluIndexEntry | null {
  const idx = readIlluIndex();
  if (!idx) return null;
  byName ??= new Map(idx.entries.map((e) => [e.file, e]));
  return byName.get(file) ?? null;
}

/** The cleaned markup of a listed illustration. */
export function readIlluSvg(entry: IlluIndexEntry): string | null {
  try {
    return readFileSync(path.join(DATA_DIR, "svg", `${entry.file}.svg`), "utf8");
  } catch {
    return null;
  }
}
