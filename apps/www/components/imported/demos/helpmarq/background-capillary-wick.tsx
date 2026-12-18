"use client";

/**
 * Background Capillary Wick demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { BackgroundCapillaryWick } from "@/registry/dahomey/helpmarq/background-capillary-wick";

// The wick fills the whole viewport and is already mid-advance before
// anything is touched. Overlaid type sits inside the mesh's own low-coverage
// reading zone (biased at mount, not a separate scrim), centred where the
// component naturally keeps ink lightest.
export default function BackgroundCapillaryWickDemo() {
  return (
    <main className="h-screen w-full overflow-hidden bg-background">
      <BackgroundCapillaryWick>
        <div className="pointer-events-none flex h-full w-full flex-col items-center justify-center gap-4 px-6 text-center">
          <div className="flex flex-col items-center gap-3 rounded-lg bg-background/70 px-7 py-5 backdrop-blur-md">
            <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-muted-foreground">
              ns-ui / background-capillary-wick
            </p>
            <h1 className="text-2xl font-medium tracking-tight text-foreground sm:text-3xl">
              Ink finding paper
            </h1>
            <p className="max-w-sm text-sm text-muted-foreground">
              Fronts wick along a fixed fibre lattice, stall at every junction,
              and dry back out to make room for the next one.
            </p>
          </div>
          <a
            href="#docs"
            className="pointer-events-auto mt-1 inline-flex w-fit items-center justify-center rounded-sm bg-primary px-5 py-2.5 text-sm font-medium text-background transition-colors duration-150 hover:bg-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            Read the docs
          </a>
        </div>
      </BackgroundCapillaryWick>
    </main>
  );
}
