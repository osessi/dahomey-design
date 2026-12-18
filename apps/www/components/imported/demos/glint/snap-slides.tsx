"use client";

/**
 * Snap Slides demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { demoImages } from "./_demo-kit";
import { SnapSlides } from "@/registry/dahomey/glint/snap-slides";

const copy = [
  ["Northern Ridge", "A slow climb through larch and granite."],
  ["Salt Flats", "Mirror-still water after the rain."],
  ["Old Harbour", "Fishing boats and morning fog."],
  ["Cedar Trail", "Twelve kilometres of quiet forest."],
  ["Glass Lake", "Swim at dawn, before the wind."],
  ["Dune Sea", "Walk the ridgeline at golden hour."],
];
const images = demoImages(copy.length, 600, 500);
const items = copy.map(([title, description], i) => ({ image: images[i], title, description }));

export default function Demo(p: Record<string, unknown>) {
  return (
    <div className="w-full max-w-5xl">
      <SnapSlides items={items} {...p} startIndex={2} />
    </div>
  );
}
