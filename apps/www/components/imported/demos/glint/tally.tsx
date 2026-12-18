"use client";

/**
 * Tally demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Tally } from "@/registry/dahomey/glint/tally";

export default function Demo(p: Record<string, unknown>) {
  return (
    <div className="text-center">
      <Tally to={0} {...p} className="text-6xl font-bold tracking-tight text-foreground" />
      <p className="mt-2 text-sm text-muted-foreground">developers shipping</p>
    </div>
  );
}
