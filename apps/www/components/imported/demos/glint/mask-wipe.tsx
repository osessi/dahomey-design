"use client";

/**
 * Mask Wipe demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { MaskWipe } from "@/registry/dahomey/glint/mask-wipe";

export default function Demo(p: Record<string, unknown>) {
  return (
    <MaskWipe
      {...p}
      className="px-6 text-center text-6xl leading-none font-black tracking-tighter text-foreground sm:text-8xl"
    />
  );
}
