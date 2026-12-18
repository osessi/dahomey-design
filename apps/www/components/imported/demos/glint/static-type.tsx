"use client";

/**
 * Static Type demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { StaticType } from "@/registry/dahomey/glint/static-type";

export default function Demo(p: Record<string, unknown>) {
  return (
    <div className="flex flex-col items-center gap-6">
      <StaticType {...p} />
      <p className="text-sm tracking-[0.3em] text-muted-foreground uppercase">Signal lost, hover to interfere</p>
    </div>
  );
}
