"use client";

/**
 * Aspheric Turn Spiral demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { AsphericTurnSpiral } from "@/registry/dahomey/helpmarq/aspheric-turn-spiral";

// A plain accessible heading sits over the surface with a token scrim, the
// same pattern as weld-pool's demo — the lens surface itself carries no
// baked-in type, so there's no accessibility mirror to keep in sync.
export default function AsphericTurnSpiralDemo() {
  return (
    <main className="h-screen w-full overflow-hidden bg-background">
      <AsphericTurnSpiral>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col items-center gap-4 px-6 pb-14 text-center sm:pb-20">
          <div className="flex flex-col items-center gap-3 rounded-lg bg-background/70 px-7 py-5 backdrop-blur-md">
            <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-muted-foreground">
              ns-ui / aspheric-turn-spiral
            </p>
            <h1 className="max-w-sm text-sm text-foreground sm:text-base">
              A lens surface mid-cut, the diamond still tracing its way to the rim.
            </h1>
          </div>
          <a
            href="#docs"
            className="pointer-events-auto mt-1 inline-flex w-fit items-center justify-center rounded-sm bg-primary px-5 py-2.5 text-sm font-medium text-background transition-colors duration-150 hover:bg-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            Read the docs
          </a>
        </div>
      </AsphericTurnSpiral>
    </main>
  );
}
