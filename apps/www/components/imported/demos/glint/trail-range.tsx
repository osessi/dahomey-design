"use client";

/**
 * Trail Range demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { TrailRange } from "@/registry/dahomey/glint/trail-range";

export default function Demo(p: Record<string, unknown>) {
  return (
    <div className="grid w-full max-w-sm gap-8 rounded-2xl border border-border bg-card p-6 shadow-xl">
      <TrailRange {...p} />
      <TrailRange label="Warmth" color="var(--primary)" defaultValue={70} trail={0.85} />
    </div>
  );
}
