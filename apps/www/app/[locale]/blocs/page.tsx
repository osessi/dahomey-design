import { readFile } from "node:fs/promises";
import path from "node:path";
import type { Metadata } from "next";
import { BlocksPage, type BlockSource } from "@/components/blocks/blocks-page";
import { consumerSource } from "@/components/site/consumer-paths";
import { highlightLines } from "@/components/site/highlight";
import { BLOCK_COUNT, BLOCKS } from "@/lib/blocks/catalog";
import "@/components/site/item-page.css";

export const metadata: Metadata = {
  title: "Blocs · Dahomey Design",
  description: `${BLOCK_COUNT} blocs de mise en page et pièces signature : en-têtes, menus, pieds de page, cadres chanfreinés et boutons animés, aux couleurs de ton thème.`,
};

// Read at build time only (the page is static).
const read = (file: string) => readFile(path.join(/* turbopackIgnore: true */ process.cwd(), "registry/dahomey/ui", file), "utf8");

export default async function BlocsPage() {
  const sources: BlockSource[] = await Promise.all(
    BLOCKS.map(async (b) => {
      const code = consumerSource(await read(b.file));
      return { slug: b.slug, code, lines: highlightLines(code, b.file), target: `components/dahomey/${b.file}` };
    }),
  );
  return <BlocksPage sources={sources} />;
}
