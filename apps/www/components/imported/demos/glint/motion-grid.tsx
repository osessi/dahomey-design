"use client";

/**
 * Motion Grid demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { MotionGrid } from "@/registry/dahomey/glint/motion-grid";

export default function Demo(p: Record<string, unknown>) {
  return (
    <div className="w-full max-w-2xl text-center">
      <MotionGrid {...p} className="w-full" />
      <p className="pointer-events-none mt-5 text-sm text-muted-foreground">Click any tile to send a wave</p>
    </div>
  );
}
