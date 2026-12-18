"use client";

/**
 * Photo Wake demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { demoImages } from "./_demo-kit";
import { PhotoWake } from "@/registry/dahomey/glint/photo-wake";

const images = demoImages(10, 400, 520);

export default function Demo(p: Record<string, unknown>) {
  return (
    <PhotoWake images={images} {...p} className="absolute inset-0 grid place-items-center">
      <div className="pointer-events-none relative z-10 text-center mix-blend-difference">
        <p className="text-5xl font-semibold tracking-tight text-background sm:text-7xl">Photo Wake</p>
        <p className="mt-2 text-sm text-background/70">Move your cursor around</p>
      </div>
    </PhotoWake>
  );
}
