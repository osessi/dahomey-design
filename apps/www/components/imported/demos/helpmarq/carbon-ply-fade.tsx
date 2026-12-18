"use client";

/**
 * Carbon Ply Fade demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { CarbonPlyFade } from "@/registry/dahomey/helpmarq/carbon-ply-fade";

export default function CarbonPlyFadeDemo() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-6">
      <div className="w-full max-w-sm">
        <p className="mb-4 font-mono text-xs tracking-widest text-muted-foreground">
          ns-ui / carbon-ply-fade
        </p>
        <div className="rounded-md border border-border bg-surface-1 p-4">
          <CarbonPlyFade aria-label="Recent event copy" />
        </div>
        <p className="mt-3 font-mono text-[11px] text-muted-foreground">
          each strike echoes down the stack, fainter ply by ply — hover the top card to hold it
        </p>
      </div>
    </main>
  );
}
