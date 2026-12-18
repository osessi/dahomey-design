"use client";

/**
 * Millstone Furrow Flow demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { MillstoneFurrowFlow } from "@/registry/dahomey/helpmarq/millstone-furrow-flow";

export default function MillstoneFurrowFlowDemo() {
  return (
    <main className="min-h-screen bg-background">
      <header className="flex items-center justify-between gap-4 border-b border-border px-6 py-4">
        <p className="font-mono text-xs tracking-widest text-muted-foreground">ns-ui / millstone-furrow-flow</p>
        <p className="hidden font-mono text-[11px] text-muted-foreground sm:block">
          bedstone and runner furrows cross into a drifting moiré, grain spirals from eye to rim
        </p>
      </header>
      <div className="mx-auto max-w-3xl px-6 py-16">
        <MillstoneFurrowFlow className="h-96 w-full rounded-sm border border-border" />
      </div>
    </main>
  );
}
