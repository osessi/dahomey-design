"use client";

/**
 * Overflow Chip Mux demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { OverflowChipMux } from "@/registry/dahomey/helpmarq/overflow-chip-mux";

export default function OverflowChipMuxDemo() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-6">
      <div className="w-full max-w-md">
        <p className="mb-4 font-mono text-xs tracking-widest text-muted-foreground">
          ns-ui / overflow-chip-mux
        </p>
        <OverflowChipMux ariaLabel="Enemy tags" />
        <p className="mt-3 font-mono text-[11px] text-muted-foreground">
          only 8 slots render at once — the rest round-robin in, NES
          sprite-multiplexing style
        </p>
      </div>
    </main>
  );
}
