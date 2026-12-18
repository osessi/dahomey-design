"use client";

/**
 * Grinding Chatter Lobes demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { GrindingChatterLobes } from "@/registry/dahomey/helpmarq/grinding-chatter-lobes";

export default function GrindingChatterLobesDemo() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-background px-6 py-16">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
        ns-ui / grinding-chatter-lobes
      </p>
      <GrindingChatterLobes />
      <p className="max-w-sm text-center font-mono text-[11px] tracking-widest text-muted-foreground">
        rim self-excites into a lobed profile, saturates, dresses, repeats
      </p>
    </main>
  );
}
