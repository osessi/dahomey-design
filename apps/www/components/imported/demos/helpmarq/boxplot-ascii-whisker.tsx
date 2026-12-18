"use client";

/**
 * Boxplot ASCII Whisker demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { BoxplotAsciiWhisker } from "@/registry/dahomey/helpmarq/boxplot-ascii-whisker";

export default function BoxplotAsciiWhiskerDemo() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-6">
      <div className="w-full max-w-2xl">
        <p className="mb-4 font-mono text-xs tracking-widest text-muted-foreground">
          ns-ui / boxplot-ascii-whisker
        </p>
        <div className="rounded-md border border-border bg-surface-1 p-5">
          <BoxplotAsciiWhisker title="Synthetic batch spread" />
        </div>
      </div>
    </main>
  );
}
