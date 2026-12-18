"use client";

/**
 * Panorama Sphere demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { demoImages } from "./_demo-kit";
import { PanoramaSphere } from "@/registry/dahomey/glint/panorama-sphere";

const images = demoImages(14, 400, 400);

export default function Demo(p: Record<string, unknown>) {
  return (
    <div className="absolute inset-0">
      <PanoramaSphere images={images} {...p} />
    </div>
  );
}
