"use client";

/**
 * Crease Type demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { CreaseType } from "@/registry/dahomey/glint/crease-type";

export default function Demo(p: Record<string, unknown>) {
  return (
    <CreaseType
      {...p}
      className="text-center text-6xl leading-[0.95] font-black tracking-tight text-foreground uppercase sm:text-8xl"
    />
  );
}
