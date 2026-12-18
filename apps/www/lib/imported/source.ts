import { readFileSync } from "node:fs";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { highlightLines, type CodeLine } from "@/components/site/highlight";
import CATALOG from "./catalog.json";
import type { ImportedMeta, ImportedSource } from "./types";

/** Every imported source, in import order. */
export const IMPORTED_SOURCES = CATALOG as ImportedSource[];

import { importedHref } from "./href";

export { importedHref };

// Read at build time only (the pages are static).
const read = (file: string) => readFile(path.join(/* turbopackIgnore: true */ process.cwd(), file), "utf8");

const cache = new Map<string, Promise<ImportedMeta>>();

/** A source's catalogue (written by scripts/import-registry), by its page route. Usage pages gather them (lib/usage/server.ts). */
export function importedMeta(route: string): Promise<ImportedMeta> | null {
  const source = IMPORTED_SOURCES.find((s) => s.route === route);
  if (!source) return null;
  if (!cache.has(source.id)) cache.set(source.id, read(`lib/imported/${source.id}/meta.json`).then((t) => JSON.parse(t) as ImportedMeta));
  return cache.get(source.id)!;
}

export type ImportedFile = { name: string; target: string; content: string; lines: CodeLine[] };

/** An item's files as `shadcn add` writes them, main file first. */
export async function importedFiles(meta: ImportedMeta, slug: string): Promise<ImportedFile[]> {
  const item = meta.items.find((i) => i.slug === slug);
  if (!item) return [];
  const names = [item.file, ...item.files.filter((f) => f !== item.file)];
  return Promise.all(
    names.map(async (name) => {
      const content = await read(`registry/dahomey/${meta.id}/${name}`);
      return { name, target: `components/dahomey/${meta.id}/${name}`, content, lines: highlightLines(content, name) };
    }),
  );
}

/** Every page of the imported collections, for the sitemap. */
export function importedPaths(): string[] {
  return IMPORTED_SOURCES.flatMap((s) => {
    const meta = JSON.parse(readFileSync(path.join(/* turbopackIgnore: true */ process.cwd(), `lib/imported/${s.id}/meta.json`), "utf8")) as ImportedMeta;
    return [importedHref(s.route), ...meta.items.map((i) => importedHref(s.route, i.slug))];
  });
}
