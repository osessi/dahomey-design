import { readFile } from "node:fs/promises";
import path from "node:path";
import { consumerSource } from "@/components/site/consumer-paths";
import { highlightLines, type CodeLine } from "@/components/site/highlight";
import { MAP_ITEMS } from "./meta";

export type MapFile = { name: string; target: string; content: string; lines: CodeLine[] };

// Read at build time only (the pages are static).
const read = (file: string) => readFile(path.join(/* turbopackIgnore: true */ process.cwd(), file), "utf8");

/** An item's files as `shadcn add` writes them, main file first. */
export async function mapFiles(slug: string): Promise<MapFile[]> {
  const item = MAP_ITEMS.find((i) => i.slug === slug);
  if (!item) return [];
  // The file named after the item first, then the others.
  const files = [...item.files].sort((a, b) => Number(b.startsWith(slug)) - Number(a.startsWith(slug)));
  return Promise.all(
    files.map(async (name) => {
      const content = consumerSource(await read(`registry/dahomey/ui/maps/${name}`));
      return { name, target: `components/dahomey/maps/${name}`, content, lines: highlightLines(content, name) };
    }),
  );
}

/** The item's demo source, as a usage example (the core has none). */
export async function mapDemo(slug: string): Promise<MapFile | null> {
  const name = `${slug}-demo.tsx`;
  try {
    const content = consumerSource(await read(`registry/dahomey/maps-demos/${name}`));
    return { name, target: name, content, lines: highlightLines(content, name) };
  } catch {
    return null;
  }
}
