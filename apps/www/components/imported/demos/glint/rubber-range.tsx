"use client";

/**
 * Rubber Range demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { RubberRange } from "@/registry/dahomey/glint/rubber-range";

export default function Demo(p: Record<string, unknown>) {
  return (
    <div className="w-80 rounded-3xl border border-border bg-card/80 px-6 pb-4 pt-6 shadow-2xl backdrop-blur">
      <p className="mb-4 text-sm font-medium text-muted-foreground">Drag past the ends</p>
      <RubberRange key={`${p.defaultValue}-${p.min}-${p.max}`} {...p} />
    </div>
  );
}
