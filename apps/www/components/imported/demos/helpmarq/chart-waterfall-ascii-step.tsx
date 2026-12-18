"use client";

/**
 * Chart Waterfall ASCII Step demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ChartWaterfallAsciiStep } from "@/registry/dahomey/helpmarq/chart-waterfall-ascii-step";

export default function ChartWaterfallAsciiStepDemo() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-6">
      <div className="w-full max-w-2xl">
        <p className="mb-4 font-mono text-xs tracking-widest text-muted-foreground">
          ns-ui / chart-waterfall-ascii-step
        </p>
        <div className="rounded-md border border-border bg-surface-1 p-5">
          <ChartWaterfallAsciiStep title="Synthetic MRR bridge" />
        </div>
      </div>
    </main>
  );
}
