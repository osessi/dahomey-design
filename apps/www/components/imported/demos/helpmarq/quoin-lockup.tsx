"use client";

/**
 * Quoin Lockup demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { QuoinLockup } from "@/registry/dahomey/helpmarq/quoin-lockup";

export default function QuoinLockupDemo() {
  return (
    <main className="flex h-screen w-full flex-col overflow-hidden bg-background p-6">
      <p className="mb-3 shrink-0 font-mono text-xs tracking-widest text-muted-foreground">ns-ui / quoin-lockup</p>
      {/* the frame takes whatever height is left, so the chase always composes
          inside the card rather than running past its bottom edge */}
      <div className="min-h-0 w-full flex-1 rounded-md border border-border bg-background p-2">
        <QuoinLockup />
      </div>
    </main>
  );
}
