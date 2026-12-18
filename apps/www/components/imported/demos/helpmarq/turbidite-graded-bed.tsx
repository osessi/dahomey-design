"use client";

/**
 * Turbidite Graded Bed demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { TurbiditeGradedBed } from "@/registry/dahomey/helpmarq/turbidite-graded-bed";

export default function TurbiditeGradedBedDemo() {
  return (
    <main className="min-h-screen bg-background">
      <header className="flex items-center justify-between gap-4 border-b border-border px-6 py-4">
        <p className="font-mono text-xs tracking-widest text-muted-foreground">ns-ui / turbidite-graded-bed</p>
        <p className="hidden font-mono text-[11px] text-muted-foreground sm:block">
          one graded bed per flow pulse, coarse base to fine cap, stacking forever
        </p>
      </header>
      <div className="mx-auto flex max-w-5xl items-center justify-center px-6 py-16">
        <div className="h-[420px] w-[280px] overflow-hidden rounded-sm border border-border">
          <TurbiditeGradedBed className="h-full w-full" />
        </div>
      </div>
    </main>
  );
}
