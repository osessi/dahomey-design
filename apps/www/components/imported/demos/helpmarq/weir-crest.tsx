"use client";

/**
 * Weir Crest demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { WeirCrest } from "@/registry/dahomey/helpmarq/weir-crest";

// The resting frame is deliberately mid-reservoir: the Starter dam is already
// overtopped and pouring, Growth is standing dry a little above the line, and
// Scale is dry to its crest — so the mechanism reads before anyone touches it.
export default function WeirCrestDemo() {
  return (
    <main className="h-screen w-full overflow-hidden bg-background">
      <WeirCrest />
    </main>
  );
}
