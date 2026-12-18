"use client";

/**
 * Panel Glide demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { demoImages } from "./_demo-kit";
import { PanelGlide } from "@/registry/dahomey/glint/panel-glide";

const places = [
  ["Kyoto", "Temples at dawn"],
  ["Lofoten", "Arctic light"],
  ["Atacama", "Salt & silence"],
  ["Tbilisi", "Old town rooftops"],
  ["Azores", "Volcanic green"],
  ["Hokkaido", "First snow"],
];
const images = demoImages(places.length, 900, 900);
const items = places.map(([title, subtitle], i) => ({ src: images[i], title, subtitle }));

export default function Demo(p: Record<string, unknown>) {
  return (
    <div className="w-full max-w-4xl">
      <PanelGlide items={items} {...p} />
    </div>
  );
}
