"use client";

/**
 * Auxin Canal demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { AuxinCanal } from "@/registry/dahomey/helpmarq/auxin-canal";

export default function AuxinCanalDemo() {
  return (
    <main className="min-h-screen bg-background">
      <header className="flex items-center justify-between gap-4 border-b border-border px-6 py-4">
        <p className="font-mono text-xs tracking-widest text-muted-foreground">ns-ui / auxin-canal</p>
        <p className="hidden font-mono text-[11px] text-muted-foreground sm:block">
          veins grow through the space around the copy, rest, drain, and scatter again
        </p>
      </header>
      <AuxinCanal className="min-h-[calc(100vh-3.75rem)]" />
    </main>
  );
}
