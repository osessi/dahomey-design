"use client";

/**
 * Droop Field demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { DroopField } from "@/registry/dahomey/glint/droop-field";

export default function Demo(p: Record<string, unknown>) {
  return (
    <div className="flex flex-col items-center gap-2">
      <p className="text-xs font-medium uppercase tracking-[.25em] text-muted-foreground">Click to type</p>
      <DroopField {...p} />
    </div>
  );
}
