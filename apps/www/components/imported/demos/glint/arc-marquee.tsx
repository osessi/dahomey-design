"use client";

/**
 * Arc Marquee demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ArcMarquee } from "@/registry/dahomey/glint/arc-marquee";

export default function Demo(p: Record<string, unknown>) {
  return (
    <div className="absolute inset-x-0 top-1/2 -translate-y-1/2">
      <ArcMarquee {...p} className="text-foreground font-semibold uppercase tracking-tight" />
    </div>
  );
}
