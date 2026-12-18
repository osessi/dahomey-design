"use client";

/**
 * Granule Churn demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { GranuleChurn } from "@/registry/dahomey/helpmarq/granule-churn";

// The surface is already boiling at mount — the sim is spun up before the
// first paint — so the demo adds nothing but type on a token scrim.
export default function GranuleChurnDemo() {
  return (
    <main className="h-screen w-full overflow-hidden bg-background">
      <GranuleChurn>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col items-center gap-4 px-6 pb-14 text-center sm:pb-20">
          <div className="flex flex-col items-center gap-3 rounded-lg bg-background/70 px-7 py-5 backdrop-blur-md">
            <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-muted-foreground">
              ns-ui / granule-churn
            </p>
            <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              Photosphere
            </h1>
            <p className="max-w-sm text-sm text-muted-foreground">
              Convection cells rise, spread against their neighbours and drain
              back down the dark lanes between them.
            </p>
          </div>
          <a
            href="#docs"
            className="pointer-events-auto mt-1 inline-flex w-fit items-center justify-center rounded-sm bg-primary px-5 py-2.5 text-sm font-medium text-background transition-colors duration-150 hover:bg-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            Read the docs
          </a>
        </div>
      </GranuleChurn>
    </main>
  );
}
