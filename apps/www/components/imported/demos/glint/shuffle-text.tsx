"use client";

/**
 * Shuffle Text demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ShuffleText } from "@/registry/dahomey/glint/shuffle-text";

export default function Demo(p: Record<string, unknown>) {
  return (
    <div className="flex flex-col items-center gap-6">
      <ShuffleText
        text=""
        {...p}
        className="text-5xl font-black uppercase leading-none tracking-tight text-foreground sm:text-7xl"
      />
      <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Hover to spin again</p>
    </div>
  );
}
