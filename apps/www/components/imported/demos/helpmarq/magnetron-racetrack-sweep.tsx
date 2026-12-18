"use client";

/**
 * Magnetron Racetrack Sweep demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { MagnetronRacetrackSweep } from "@/registry/dahomey/helpmarq/magnetron-racetrack-sweep";

// The target already carries a faint groove from before mount (a short
// warmup), so the field never opens on a suspiciously pristine disc. Type
// sits on a token scrim since the disc spans most of the value range.
export default function MagnetronRacetrackSweepDemo() {
  return (
    <main className="h-screen w-full overflow-hidden bg-background">
      <MagnetronRacetrackSweep>
        <div className="pointer-events-none flex h-full w-full flex-col items-center justify-end gap-4 px-6 pb-14 text-center sm:pb-20">
          <div className="flex flex-col items-center gap-3 rounded-lg bg-background/70 px-7 py-5 backdrop-blur-md">
            <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-muted-foreground">
              ns-ui / magnetron-racetrack-sweep
            </p>
            <h1 className="text-2xl font-medium tracking-tight text-foreground sm:text-3xl">
              Worn by the sweep
            </h1>
            <p className="max-w-sm text-sm text-muted-foreground">
              The racetrack sweeps in and out over 22s, slowly grooving the target wherever it lingers.
            </p>
          </div>
          <a
            href="#docs"
            className="pointer-events-auto mt-1 inline-flex w-fit items-center justify-center rounded-sm bg-primary px-5 py-2.5 text-sm font-medium text-background transition-colors duration-150 hover:bg-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            Read the docs
          </a>
        </div>
      </MagnetronRacetrackSweep>
    </main>
  );
}
