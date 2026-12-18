"use client";

/**
 * Blast Hole Delay Sequence demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { BlastRoundPattern } from "@/registry/dahomey/helpmarq/blast-hole-delay-sequence";

export default function BlastRoundPatternDemo() {
  return (
    <main className="min-h-screen bg-background">
      <header className="flex items-center justify-between gap-4 border-b border-border px-6 py-4">
        <p className="font-mono text-xs tracking-widest text-muted-foreground">ns-ui / blast-hole-delay-sequence</p>
        <p className="hidden font-mono text-[11px] text-muted-foreground sm:block">
          delay wave fires row by row, settles to a spent crater, recharges, repeats
        </p>
      </header>
      <div className="flex min-h-[calc(100vh-3.75rem)] items-center justify-center px-6 py-12">
        <div className="aspect-square w-full max-w-md rounded-xl border border-border bg-surface-1">
          <BlastRoundPattern className="h-full w-full rounded-xl" />
        </div>
      </div>
    </main>
  );
}
