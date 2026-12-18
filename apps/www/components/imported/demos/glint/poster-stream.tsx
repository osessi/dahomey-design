"use client";

/**
 * Poster Stream demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { demoImages } from "./_demo-kit";
import { PosterStream } from "@/registry/dahomey/glint/poster-stream";

const images = demoImages(12, 440, 616);

export default function Demo(p: Record<string, unknown>) {
  return (
    <div className="absolute inset-0">
      <PosterStream images={images} {...p} />
      <p className="pointer-events-none absolute bottom-5 left-1/2 -translate-x-1/2 font-mono text-xs uppercase tracking-[0.3em] text-muted-foreground">
        Scroll or drag
      </p>
    </div>
  );
}
