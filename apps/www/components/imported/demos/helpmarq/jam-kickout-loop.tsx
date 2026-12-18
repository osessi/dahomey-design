"use client";

/**
 * Jam Kickout Loop demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { JamKickoutLoop } from "@/registry/dahomey/helpmarq/jam-kickout-loop";

export default function JamKickoutLoopDemo() {
  return (
    <main className="min-h-screen bg-background">
      <header className="flex items-center justify-between gap-4 border-b border-border px-6 py-4">
        <p className="font-mono text-xs tracking-widest text-muted-foreground">ns-ui / jam-kickout-loop</p>
        <p className="hidden font-mono text-[11px] text-muted-foreground sm:block">
          most items ride straight through; every 6th kicks onto the loop for another pass
        </p>
      </header>
      <div className="flex min-h-[calc(100vh-3.75rem)] items-center justify-center p-6">
        <JamKickoutLoop className="h-64 w-full max-w-2xl rounded-sm border border-border" />
      </div>
    </main>
  );
}
