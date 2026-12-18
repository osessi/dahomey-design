"use client";

/**
 * Photo Fan demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { demoImages } from "./_demo-kit";
import { PhotoFan } from "@/registry/dahomey/glint/photo-fan";

const images = demoImages(5, 400, 500);

export default function Demo(p: Record<string, unknown>) {
  return <PhotoFan images={images} {...p} />;
}
