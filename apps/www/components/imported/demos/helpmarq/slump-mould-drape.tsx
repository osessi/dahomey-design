"use client";

/**
 * Slump Mould Drape demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SlumpMouldDrape } from "@/registry/dahomey/helpmarq/slump-mould-drape";

export default function SlumpMouldDrapeDemo() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-background px-6">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
        ns-ui / slump-mould-drape
      </p>

      <div className="w-full max-w-sm rounded-xl border border-border bg-surface-1 px-6 py-7">
        <div className="mb-5 flex items-center justify-between">
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
            kiln cycle
          </span>
        </div>
        <div className="h-40 w-full">
          <SlumpMouldDrape />
        </div>
      </div>

      <p className="max-w-xs text-center font-mono text-[10px] text-muted-foreground">
        the centre sags first — the drape spreads toward the edges over 4.5s,
        holds, then lifts flat for the next blank
      </p>
    </div>
  );
}
