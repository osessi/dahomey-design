"use client";

/**
 * Halo Rings demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { HaloRings } from "@/registry/dahomey/glint/halo-rings";

export default function Demo(p: Record<string, unknown>) {
  return (
    <div className="absolute inset-0 grid place-items-center">
      <HaloRings {...p} />
      <div className="pointer-events-none relative z-10 text-center">
        <p className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">Halo Rings</p>
        <p className="mt-1 text-xs text-muted-foreground">Move the cursor near them</p>
      </div>
    </div>
  );
}
