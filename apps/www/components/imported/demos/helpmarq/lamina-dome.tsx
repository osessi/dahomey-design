"use client";

/**
 * Lamina Dome demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { LaminaDome } from "@/registry/dahomey/helpmarq/lamina-dome";

// The bottom-anchored full-bleed case: a pre-footer band where the front
// accretes in the lower 40% while the rest of the pane stays clear for
// ordinary copy — nothing here scrims or fights the growth underneath.
export default function LaminaDomeDemo() {
  return (
    <main className="h-screen w-full overflow-hidden bg-background">
      <LaminaDome>
        <div className="pointer-events-none flex h-full w-full flex-col items-center justify-start gap-3 px-6 pt-14 text-center sm:pt-20">
          <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-muted-foreground">
            ns-ui / lamina-dome
          </p>
          <p className="max-w-sm text-sm text-foreground sm:text-base">
            Domes win light and coarsen from the bottom up — a few tall
            columns shade the rest into stillness, banded every cycle like
            cut rock.
          </p>
        </div>
      </LaminaDome>
    </main>
  );
}
