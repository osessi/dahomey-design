"use client";

/**
 * Globe Menu demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { demoImages } from "./_demo-kit";
import { GlobeMenu } from "@/registry/dahomey/glint/globe-menu";

const copy = ["Aurora", "Nova", "Echo", "Vale", "Lumen", "Halo", "Drift", "Ember"].map((t, i) => [t, `Collection ${String(i + 1).padStart(2, "0")} · ${12 + i * 7} photos`]);
const images = demoImages(copy.length, 240, 240);
const items = copy.map(([title, description], i) => ({ title, description, image: images[i], href: "#" }));

export default function Demo(p: Record<string, unknown>) {
  return (
    <div className="absolute inset-0">
      <GlobeMenu items={items} {...p} />
    </div>
  );
}
