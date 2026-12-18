"use client";

/**
 * Rotor Window Bank demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { RotorWindowBank } from "@/registry/dahomey/helpmarq/rotor-window-bank";

// Unconditional idle loop from mount — the wheels tick, kick, and
// double-step entirely on their own clock, so the demo needs nothing beyond
// mounting the bank itself.
export default function RotorWindowBankDemo() {
  return (
    <main className="h-screen w-full overflow-hidden bg-background">
      <RotorWindowBank />
    </main>
  );
}
