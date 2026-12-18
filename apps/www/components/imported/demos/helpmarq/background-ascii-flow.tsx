"use client";

/**
 * Background ASCII Flow demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Slipstream } from "@/registry/dahomey/helpmarq/background-ascii-flow";

export default function SlipstreamDemo() {
  return (
    <div className="relative min-h-screen">
      <div className="absolute inset-0">
        <Slipstream />
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-10 flex justify-center">
        <p className="rounded-md border border-border bg-surface-1/80 px-4 py-2 font-mono text-xs text-muted-foreground backdrop-blur-md">
          ns-ui / background-ascii-flow — hold the pointer still to swirl the
          field
        </p>
      </div>
    </div>
  );
}
