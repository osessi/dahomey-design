"use client";

/**
 * Tilt Blocks demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { TiltBlocks } from "@/registry/dahomey/glint/tilt-blocks";

export default function Demo(p: Record<string, unknown>) {
  return (
    <div className="flex flex-col items-center gap-5">
      <TiltBlocks {...p} className="w-[min(21rem,80vw)]" />
      <p className="text-xs text-muted-foreground">Hover to tilt · click to send a ripple</p>
    </div>
  );
}
