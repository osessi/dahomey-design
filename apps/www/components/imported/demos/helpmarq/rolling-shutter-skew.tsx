"use client";

/**
 * Rolling Shutter Skew demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { RollingShutterSkew } from "@/registry/dahomey/helpmarq/rolling-shutter-skew";

// The grid fills the whole viewport and is already mid-bend before anything
// is touched — the pan oscillates on its own, the pointer only nudges the
// same shared velocity term it already runs on.
export default function RollingShutterSkewDemo() {
  return (
    <main className="h-screen w-full overflow-hidden bg-background">
      <RollingShutterSkew>
        <div className="pointer-events-none flex h-full w-full flex-col items-center justify-center gap-4 px-6 text-center">
          <div className="flex flex-col items-center gap-3 rounded-lg bg-background/70 px-7 py-5 backdrop-blur-md">
            <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-muted-foreground">
              ns-ui / rolling-shutter-skew
            </p>
            <h1 className="text-2xl font-medium tracking-tight text-foreground sm:text-3xl">
              Every row, a moment later
            </h1>
            <p className="max-w-sm text-sm text-muted-foreground">
              A row-by-row sensor readout bends a straight grid into a
              shifting parallelogram as the simulated pan sweeps back and
              forth.
            </p>
          </div>
          <a
            href="#docs"
            className="pointer-events-auto mt-1 inline-flex w-fit items-center justify-center rounded-sm bg-primary px-5 py-2.5 text-sm font-medium text-background transition-colors duration-150 hover:bg-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            Read the docs
          </a>
        </div>
      </RollingShutterSkew>
    </main>
  );
}
