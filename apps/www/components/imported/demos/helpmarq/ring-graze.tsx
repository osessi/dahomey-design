"use client";

/**
 * Ring Graze demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { RingGraze } from "@/registry/dahomey/helpmarq/ring-graze";

// The field grows on its own, at a tempo tuned for minutes not seconds;
// everything here is ordinary DOM type on tokens, sitting over it behind a
// scrim so copy stays legible over whatever the field looks like underneath.
export default function RingGrazeDemo() {
  return (
    <main className="h-screen w-full overflow-hidden bg-background">
      <RingGraze>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-4 px-6 text-center">
          <div className="flex flex-col items-center gap-3 rounded-lg bg-background/80 px-7 py-6 backdrop-blur-md">
            <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-muted-foreground">
              404
            </p>
            <p className="max-w-sm text-sm text-foreground sm:text-base">
              Nothing grew here. Fairy rings graze the field below, dying
              where they meet themselves — or each other.
            </p>
          </div>
          <a
            href="#docs"
            className="pointer-events-auto mt-1 inline-flex w-fit items-center justify-center rounded-sm bg-primary px-5 py-2.5 text-sm font-medium text-background transition-colors duration-150 hover:bg-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            Back home
          </a>
        </div>
      </RingGraze>
    </main>
  );
}
