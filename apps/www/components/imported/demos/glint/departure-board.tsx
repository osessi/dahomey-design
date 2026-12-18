"use client";

/**
 * Departure Board demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { DepartureBoard } from "@/registry/dahomey/glint/departure-board";

export default function Demo(p: Record<string, unknown>) {
  return (
    <div className="flex flex-col items-center gap-5 rounded-2xl border border-border bg-card/60 px-6 py-7 shadow-2xl sm:px-10">
      <div className="flex w-full items-center justify-between font-mono text-[11px] uppercase tracking-[0.3em] text-muted-foreground">
        <span>Flight GL 208</span>
        <span className="flex items-center gap-2">
          <span className="size-1.5 animate-pulse rounded-full bg-primary/70" />
          Gate 12
        </span>
      </div>
      <DepartureBoard words={[]} {...p} className="text-3xl sm:text-5xl" />
    </div>
  );
}
