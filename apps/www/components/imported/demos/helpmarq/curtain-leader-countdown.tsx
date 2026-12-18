"use client";

/**
 * Curtain Leader Countdown demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { CurtainLeaderCountdown } from "@/registry/dahomey/helpmarq/curtain-leader-countdown";

// Display-only autoplay loop — the countdown-and-flash cycle is the
// unconditional idle animation from mount, so the demo needs nothing beyond
// mounting the curtain itself.
export default function CurtainLeaderCountdownDemo() {
  return (
    <main className="h-screen w-full overflow-hidden bg-background">
      <CurtainLeaderCountdown />
    </main>
  );
}
