"use client";

/**
 * Film Gate Weave demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { FilmGateWeave } from "@/registry/dahomey/helpmarq/film-gate-weave";

// The gate is fixed and rigid from the first frame; the test-pattern content
// is already mid-drift and mid-bounce before anything is touched. Overlaid
// type sits centred inside the aperture, clear of the strokes at rest.
export default function FilmGateWeaveDemo() {
  return (
    <main className="h-screen w-full overflow-hidden bg-background">
      <FilmGateWeave>
        <div className="pointer-events-none flex h-full w-full flex-col items-center justify-center gap-4 px-6 text-center">
          <div className="flex flex-col items-center gap-3 rounded-lg bg-background/70 px-7 py-5 backdrop-blur-md">
            <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-muted-foreground">
              ns-ui / film-gate-weave
            </p>
            <h1 className="text-2xl font-medium tracking-tight text-foreground sm:text-3xl">
              Never quite flush with the gate
            </h1>
            <p className="max-w-sm text-sm text-muted-foreground">
              The aperture is fixed. The frame inside it never is — weave drifts it slowly,
              bounce snaps it every claw pull.
            </p>
          </div>
          <a
            href="#docs"
            className="pointer-events-auto mt-1 inline-flex w-fit items-center justify-center rounded-sm bg-primary px-5 py-2.5 text-sm font-medium text-background transition-colors duration-150 hover:bg-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            Read the docs
          </a>
        </div>
      </FilmGateWeave>
    </main>
  );
}
