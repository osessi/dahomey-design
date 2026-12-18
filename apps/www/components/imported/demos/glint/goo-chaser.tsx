"use client";

/**
 * Goo Chaser demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { GooChaser } from "@/registry/dahomey/glint/goo-chaser";

export default function Demo(p: Record<string, unknown>) {
  return (
    <GooChaser {...p} className="absolute inset-0 grid place-items-center">
      <div className="pointer-events-none select-none text-center">
        <p className="text-6xl font-black tracking-tighter text-foreground sm:text-8xl">Goo Chaser</p>
        <p className="mt-3 text-sm text-muted-foreground">Move around. Stop. Watch it settle.</p>
      </div>
    </GooChaser>
  );
}
