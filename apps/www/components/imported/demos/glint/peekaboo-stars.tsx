"use client";

/**
 * Peekaboo Stars demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { PeekabooStars } from "@/registry/dahomey/glint/peekaboo-stars";

export default function Demo(p: Record<string, unknown>) {
  return (
    <div className="flex flex-col items-center gap-4">
      <p className="text-sm font-medium text-foreground">How was your delivery?</p>
      <PeekabooStars key={String(p.defaultValue)} {...p} />
    </div>
  );
}
