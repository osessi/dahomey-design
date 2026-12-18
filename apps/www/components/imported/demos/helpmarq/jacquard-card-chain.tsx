"use client";

/**
 * Jacquard Card Chain demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { JacquardCardChain } from "@/registry/dahomey/helpmarq/jacquard-card-chain";

export default function JacquardCardChainDemo() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-8 px-6 py-16">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
        ns-ui / jacquard-card-chain
      </p>

      <JacquardCardChain />

      <p className="max-w-md text-center text-xs text-muted-foreground">
        A chain of punched cards feeds past a fixed reader; the needle bank ripples to each new
        card&apos;s pattern, holds, then the next card slides in. The program loops forever.
      </p>
    </div>
  );
}
