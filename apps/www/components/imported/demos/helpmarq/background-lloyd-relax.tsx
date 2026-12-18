"use client";

/**
 * Background Lloyd Relax demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { LloydRelax } from "@/registry/dahomey/helpmarq/background-lloyd-relax";

export default function LloydRelaxDemo() {
  return (
    <div className="relative min-h-screen">
      <div className="absolute inset-0">
        {/* the catalog frame is 1440x900 scaled down — at the component's own
            default of 1400 sites the rest frame reads as faint scatter, so the
            demo runs a denser field where the stipple structure is legible */}
        <LloydRelax count={3600} />
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-10 flex justify-center">
        <p className="rounded-md border border-border bg-surface-1/80 px-4 py-2 font-mono text-xs text-muted-foreground backdrop-blur-md">
          ns-ui / background-lloyd-relax — one Lloyd iteration per frame; the
          pointer opens a density well
        </p>
      </div>
    </div>
  );
}
