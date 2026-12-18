"use client";

/**
 * Extrude Type demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ExtrudeType } from "@/registry/dahomey/glint/extrude-type";

export default function Demo(p: Record<string, unknown>) {
  return (
    <div className="absolute inset-0 grid place-items-center">
      <ExtrudeType {...p} className="text-8xl font-black tracking-tight sm:text-[10rem]" />
    </div>
  );
}
