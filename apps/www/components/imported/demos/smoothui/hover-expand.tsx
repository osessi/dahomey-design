"use client";

/**
 * Hover Expand demo, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import type { HoverExpandItem } from "@/registry/dahomey/smoothui/hover-expand";
import HoverExpand from "@/registry/dahomey/smoothui/hover-expand";
import { castAnimals } from "@/registry/dahomey/smoothui/lib/smoothui-data/cast";

const items: HoverExpandItem[] = [
  castAnimals[0],
  castAnimals[3],
  castAnimals[6],
  castAnimals[9],
  castAnimals[15],
].map((image) => ({
  alt: image.alt,
  description: image.role,
  id: image.id,
  image: `${image.src}?tr=w-500,h-700,f-auto`,
  title: image.name,
}));

export default function HoverExpandDemo() {
  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-12">
      <HoverExpand items={items} orientation="horizontal" />
    </div>
  );
}
