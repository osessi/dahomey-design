"use client";

/**
 * Seal Roll demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SealRoll } from "@/registry/dahomey/helpmarq/seal-roll";

export default function SealRollDemo() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-6">
      <div className="w-full max-w-lg">
        <p className="mb-5 font-mono text-xs tracking-widest text-muted-foreground">ns-ui / seal-roll</p>
        {/* the barrel rolls itself on a loop — watch a full cycle, or use
            Prev/Next/Pause below */}
        <SealRoll />
      </div>
    </main>
  );
}
