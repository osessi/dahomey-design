"use client";

/**
 * Honeycomb Draw demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { HoneycombDraw } from "@/registry/dahomey/helpmarq/honeycomb-draw";

export default function HoneycombDrawDemo() {
  return (
    <div className="relative min-h-screen">
      <div className="absolute inset-0">
        <HoneycombDraw />
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-10 flex justify-center">
        <p className="rounded-md border border-border bg-surface-1/80 px-4 py-2 font-mono text-xs text-muted-foreground backdrop-blur-md">
          ns-ui / honeycomb-draw — packed circles relax wall by wall into a
          hexagonal comb as new cells seed in from the left
        </p>
      </div>
    </div>
  );
}
