"use client";

/**
 * Shutter Telegraph Board demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ShutterTelegraphBoard } from "@/registry/dahomey/helpmarq/shutter-telegraph-board";

export default function ShutterTelegraphBoardDemo() {
  return (
    <main className="min-h-screen bg-background">
      <header className="flex items-center justify-between gap-4 border-b border-border px-6 py-4">
        <p className="font-mono text-xs tracking-widest text-muted-foreground">ns-ui / shutter-telegraph-board</p>
        <p className="hidden font-mono text-[11px] text-muted-foreground sm:block">
          a new symbol flips into the board every couple of seconds
        </p>
      </header>
      <div className="mx-auto max-w-2xl px-6 py-16">
        <ShutterTelegraphBoard className="h-56 rounded-md border border-border bg-surface-1" />
      </div>
    </main>
  );
}
