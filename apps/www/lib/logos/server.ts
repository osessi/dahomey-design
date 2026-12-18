import { readFileSync } from "node:fs";
import path from "node:path";
import { logoFiles, type LogoEntry, type LogoIndex } from "./types";

/** Generated data, read from disk only: never from a path built out of the request. */
const DATA_DIR = path.join(/* turbopackIgnore: true */ process.cwd(), "public/logos/data");

let index: LogoIndex | null | undefined;
let bySlug: Map<string, LogoEntry> | undefined;

/** The generated logo index, or null when it is not generated. */
export function readLogoIndex(): LogoIndex | null {
  if (index !== undefined) return index;
  try {
    index = JSON.parse(readFileSync(path.join(DATA_DIR, "index.json"), "utf8")) as LogoIndex;
  } catch {
    index = null;
  }
  return index;
}

export function findLogo(slug: string): LogoEntry | null {
  const idx = readLogoIndex();
  if (!idx) return null;
  bySlug ??= new Map(idx.logos.map((l) => [l.slug, l]));
  return bySlug.get(slug) ?? null;
}

/** The cleaned markup of one of the logo's own files; any other name reads nothing. */
export function readLogoSvg(logo: LogoEntry, file: string): string | null {
  if (!logoFiles(logo).includes(file)) return null;
  try {
    return readFileSync(path.join(DATA_DIR, "svg", `${file}.svg`), "utf8");
  } catch {
    return null;
  }
}

export type LogoSummary = Pick<LogoIndex, "v" | "total" | "sources" | "categories">;

/** Total, sources and categories, read on the server (at build for static pages). */
export function readLogoSummary(): LogoSummary | null {
  const idx = readLogoIndex();
  return idx ? { v: idx.v, total: idx.total, sources: idx.sources, categories: idx.categories } : null;
}
