"use client";

/**
 * Line Roll demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { LineRoll } from "@/registry/dahomey/glint/line-roll";

export default function Demo(p: Record<string, unknown>) {
  return (
    <p className="flex items-center gap-[0.28em] text-4xl font-semibold tracking-tight text-foreground sm:text-6xl">
      <span>Made for</span>
      <LineRoll items={[]} {...p} className="text-brand-3/40" />
    </p>
  );
}
