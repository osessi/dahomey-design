"use client";

/**
 * ASCII Globe Spin demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { MeridianSpin } from "@/registry/dahomey/helpmarq/ascii-globe-spin";

export default function MeridianSpinDemo() {
  return (
    <main className="flex min-h-screen flex-col bg-background">
      <header className="flex items-center justify-between border-b border-border px-6 py-4">
        <span className="font-mono text-sm font-semibold tracking-tight text-foreground">
          ns://ui
        </span>
        <span className="font-mono text-xs tracking-[0.25em] text-muted-foreground">
          ns-ui / ascii-globe-spin
        </span>
      </header>
      {/* drag horizontally to spin the globe; hover to read the lat/lon
          under the cursor in the frame */}
      <MeridianSpin className="min-h-0 flex-1" />
      <footer className="flex items-center justify-between border-t border-border px-6 py-3">
        <span className="font-mono text-xs text-muted-foreground">
          drag to spin — terminator sweeps with rotation
        </span>
        <span className="font-mono text-xs text-muted-foreground">
          coarse land mask / zero deps
        </span>
      </footer>
    </main>
  );
}
