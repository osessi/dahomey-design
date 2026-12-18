import { readFile } from "node:fs/promises";
import path from "node:path";
import { consumerSource } from "@/components/site/consumer-paths";
import { highlightLines, type CodeLine } from "@/components/site/highlight";
import { MOTION_ITEMS } from "./meta";

export type MotionFile = { name: string; target: string; content: string; lines: CodeLine[] };

// Read at build time only (the pages are static).
const read = (file: string) => readFile(path.join(/* turbopackIgnore: true */ process.cwd(), file), "utf8");

/** An item's files as `shadcn add` writes them, main file first. */
export async function motionFiles(slug: string): Promise<MotionFile[]> {
  const item = MOTION_ITEMS.find((i) => i.slug === slug);
  if (!item) return [];
  return Promise.all(
    item.files.map(async (name) => {
      const content = consumerSource(await read(`registry/dahomey/ui/motion/${name}`));
      return { name, target: `components/dahomey/motion/${name}`, content, lines: highlightLines(content, name) };
    }),
  );
}

/** The item's demo source, as a usage example. */
export async function motionDemo(slug: string): Promise<MotionFile> {
  const name = `${slug}-demo.tsx`;
  const content = consumerSource(await read(`registry/dahomey/motion-demos/${name}`));
  return { name, target: name, content, lines: highlightLines(content, name) };
}

/** The main file of every animation, for the catalogue's « copy code » buttons. */
export async function motionMainSources(): Promise<Record<string, string>> {
  const entries = await Promise.all(MOTION_ITEMS.map(async (i) => [i.slug, consumerSource(await read(`registry/dahomey/ui/motion/${i.files[0]}`))] as const));
  return Object.fromEntries(entries);
}
