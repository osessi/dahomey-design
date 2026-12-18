"use client";

/**
 * Bend Ribbon demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { demoImages } from "./_demo-kit";
import { BendRibbon } from "@/registry/dahomey/glint/bend-ribbon";

const words = ["Aurora", "Meridian", "Solstice", "Driftwood", "Halcyon", "Ember", "Tidewater", "Northbound"];
const images = demoImages(words.length, 480, 600);
const items = words.map((text, i) => ({ image: images[i], text }));

export default function Demo(p: Record<string, unknown>) {
  return <BendRibbon items={items} {...p} />;
}
