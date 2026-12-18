"use client";

/**
 * Glyph Hover demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { GlyphHover } from "@/registry/dahomey/glint/glyph-hover";

export default function Demo(p: Record<string, unknown>) {
  return (
    <GlyphHover
      {...p}
      className="max-w-3xl px-6 font-mono text-2xl leading-relaxed text-foreground sm:text-3xl"
    />
  );
}
