"use client";

/**
 * Chrome Pour demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ChromePour } from "@/registry/dahomey/glint/chrome-pour";

export default function Demo(p: Record<string, unknown>) {
  return (
    <div className="grid place-items-center">
      <ChromePour {...p} className="size-[min(72vmin,24rem)]" />
    </div>
  );
}
