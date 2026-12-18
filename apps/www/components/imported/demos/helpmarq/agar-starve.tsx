"use client";

/**
 * Agar Starve demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { AgarStarve } from "@/registry/dahomey/helpmarq/agar-starve";

// The plate grows on its own; everything here is ordinary DOM type on
// tokens, sitting over it behind a scrim so the copy stays legible over
// whatever tone the biomass has reached underneath.
export default function AgarStarveDemo() {
  return (
    <main className="h-screen w-full overflow-hidden bg-background">
      <AgarStarve>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-end gap-4 px-6 pb-14 text-center sm:pb-20">
          <div className="flex flex-col items-center gap-3 rounded-lg bg-background/80 px-7 py-5 backdrop-blur-md">
            <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-muted-foreground">
              ns-ui / agar-starve
            </p>
            <p className="max-w-sm text-sm text-foreground sm:text-base">
              A colony reads its own depleting nutrient field: rich plate,
              round growth — starved plate, branching fingers.
            </p>
          </div>
          <a
            href="#docs"
            className="pointer-events-auto mt-1 inline-flex w-fit items-center justify-center rounded-sm bg-primary px-5 py-2.5 text-sm font-medium text-background transition-colors duration-150 hover:bg-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            Read the docs
          </a>
        </div>
      </AgarStarve>
    </main>
  );
}
