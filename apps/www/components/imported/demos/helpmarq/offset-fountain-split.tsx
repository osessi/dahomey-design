"use client";

/**
 * Offset Fountain Split demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { OffsetFountainSplit } from "@/registry/dahomey/helpmarq/offset-fountain-split";

// Full-viewport background. Purely ambient — the ink-train field drifts on
// its own clock, never converging flat, with no synthetic input required to
// demonstrate it.
export default function OffsetFountainSplitDemo() {
  return (
    <div className="relative h-screen w-full overflow-hidden bg-background">
      <div data-offset-fountain-split-stage className="absolute inset-0">
        <OffsetFountainSplit />
      </div>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-3 text-center">
        <div className="flex flex-col items-center gap-3 rounded-lg bg-background/40 px-8 py-6 backdrop-blur-md">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
            ns-ui / offset-fountain-split
          </p>
          <h1 className="text-4xl font-semibold tracking-tight text-foreground">
            An ink train that never sits still
          </h1>
        </div>
      </div>
    </div>
  );
}
