"use client";

/**
 * Frazil Dam demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { FrazilDam } from "@/registry/dahomey/helpmarq/frazil-dam";

export default function FrazilDamDemo() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-6">
      <div className="w-full max-w-sm">
        <p className="mb-4 font-mono text-xs tracking-widest text-muted-foreground">ns-ui / frazil-dam</p>
        <FrazilDam />
        <p className="mt-3 font-mono text-[11px] text-muted-foreground">
          crystals drift and pile against the rack, calving downstream every 15-20s
        </p>
      </div>
    </main>
  );
}
