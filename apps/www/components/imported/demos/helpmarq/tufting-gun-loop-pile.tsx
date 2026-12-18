"use client";

/**
 * Tufting Gun Loop Pile demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { TuftingGunLoopPile } from "@/registry/dahomey/helpmarq/tufting-gun-loop-pile";

export default function TuftingGunLoopPileDemo() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-10">
      <TuftingGunLoopPile className="min-h-[280px]" />
    </main>
  );
}
