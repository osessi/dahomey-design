"use client";

/**
 * Tap Burst demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { TapBurst } from "@/registry/dahomey/glint/tap-burst";

export default function Demo(p: Record<string, unknown>) {
  return (
    <TapBurst {...p} className="absolute inset-0 grid place-items-center">
      <p className="select-none text-sm text-muted-foreground">Click anywhere</p>
    </TapBurst>
  );
}
