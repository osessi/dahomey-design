"use client";

/**
 * Glyph Spill demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { GlyphSpill } from "@/registry/dahomey/glint/glyph-spill";

export default function Demo(p: Record<string, unknown>) {
  return (
    <GlyphSpill {...p} className="absolute inset-0 grid cursor-crosshair place-items-center">
      <div className="pointer-events-none text-center">
        <p className="text-3xl font-semibold tracking-tight text-foreground sm:text-5xl">Leave a trail</p>
        <p className="mt-3 text-xs uppercase tracking-[0.3em] text-muted-foreground">Move your pointer anywhere here</p>
      </div>
    </GlyphSpill>
  );
}
