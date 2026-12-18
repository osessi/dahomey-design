"use client";

/**
 * Drip Range demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { DripRange } from "@/registry/dahomey/glint/drip-range";

export default function Demo(p: Record<string, unknown>) {
  return (
    <div className="w-[min(26rem,90vw)] rounded-2xl border border-border bg-card px-6 pb-2 pt-5">
      <p className="text-sm font-medium text-foreground">Brightness</p>
      <p className="text-xs text-muted-foreground">Drag fast and watch the thumb stretch.</p>
      <DripRange label="Brightness" {...p} />
    </div>
  );
}
