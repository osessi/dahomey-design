"use client";

/**
 * Foil Block demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { FoilBlock } from "@/registry/dahomey/helpmarq/foil-block";

export default function FoilBlockDemo() {
  return (
    <main className="min-h-screen bg-background">
      <header className="flex items-center justify-between gap-4 border-b border-border px-6 py-4">
        <p className="font-mono text-xs tracking-widest text-muted-foreground">ns-ui / foil-block</p>
        <p className="hidden font-mono text-[11px] text-muted-foreground sm:block">the web indexes on its own — no input needed</p>
      </header>
      <FoilBlock
        eyebrow="GET STARTED"
        headline="Every release lands finished"
        primaryLabel="Start building"
        secondaryLabel="Read the docs"
      />
    </main>
  );
}
