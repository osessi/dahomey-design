"use client";

/**
 * Bed Fluidize demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { BedFluidize } from "@/registry/dahomey/helpmarq/bed-fluidize";

// The bed is already boiling before anything is touched — bubbles nucleate,
// grow and burst on their own, forever. Hover to locally raise the gas rate
// and pull nucleation toward the cursor, the same local-maldistribution
// behavior a real fluidized-bed operator sees under a disturbance.
export default function BedFluidizeDemo() {
  return (
    <main className="h-screen w-full overflow-hidden bg-background">
      <BedFluidize>
        <div className="pointer-events-none flex h-full w-full flex-col items-center justify-center gap-4 px-6 text-center">
          <div className="flex flex-col items-center gap-3 rounded-lg bg-background/70 px-7 py-5 backdrop-blur-md">
            <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-muted-foreground">
              ns-ui / bed-fluidize
            </p>
            <h1 className="text-2xl font-medium tracking-tight text-foreground sm:text-3xl">
              A bed that never settles.
            </h1>
            <p className="max-w-sm text-sm text-muted-foreground">
              Gas voids nucleate at the floor, grow as they climb, merge, and
              burst at the surface — the bed keeps boiling with no input.
            </p>
          </div>
          <a
            href="#docs"
            className="pointer-events-auto mt-1 inline-flex w-fit items-center justify-center rounded-sm bg-primary px-5 py-2.5 text-sm font-medium text-background transition-colors duration-150 hover:bg-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            Read the docs
          </a>
        </div>
      </BedFluidize>
    </main>
  );
}
