"use client";

/**
 * Honing Crosshatch demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { HoningCrosshatch } from "@/registry/dahomey/helpmarq/honing-crosshatch";

export default function HoningCrosshatchDemo() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-8 px-6 py-16">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">ns-ui / honing-crosshatch</p>

      <HoningCrosshatch />

      <p className="max-w-md text-center text-xs text-muted-foreground">
        Two scratch families continuously turn over at a fixed 45 degree crosshatch, density held
        steady. Hover the card to dwell the stone over one spot.
      </p>
    </div>
  );
}
