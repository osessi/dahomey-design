"use client";

/**
 * Barograph Drum Week demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { BarographDrumWeek } from "@/registry/dahomey/helpmarq/barograph-drum-week";

export default function BarographDrumWeekDemo() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-6">
      <div className="w-full max-w-sm">
        <p className="mb-4 font-mono text-xs tracking-widest text-muted-foreground">
          ns-ui / barograph-drum-week
        </p>
        <BarographDrumWeek />
        <p className="mt-3 font-mono text-[11px] text-muted-foreground">
          pen inches across a pre-ruled week of chart paper, ink trailing behind it, unattended
        </p>
      </div>
    </main>
  );
}
