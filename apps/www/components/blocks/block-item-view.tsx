"use client";

import { ItemFrame } from "@/components/site/item-frame";
import { BLOCKS } from "@/lib/blocks/catalog";
import type { ItemPageNeighbours } from "@/lib/item-pages/families";
import { BlockCard, type BlockSource } from "./blocks-page";

/** One block's page: live at a chosen width, its code and install command, then its family. */
export function BlockItemView({ source, around }: { source: BlockSource; around: ItemPageNeighbours }) {
  const block = BLOCKS.find((b) => b.slug === source.slug)!;
  return (
    <ItemFrame catalogue={{ href: "/blocs", label: "Blocs Dahomey" }} around={around}>
      <BlockCard block={block} source={source} page />
    </ItemFrame>
  );
}
