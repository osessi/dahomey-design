"use client";

/**
 * Rime Creep demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { RimeCreep } from "@/registry/dahomey/helpmarq/rime-creep";

// The pane grows on its own; everything here is ordinary DOM type on tokens,
// sitting over it behind a scrim because the ice spans the full value range.
export default function RimeCreepDemo() {
  return (
    <main className="h-screen w-full overflow-hidden bg-background">
      <RimeCreep>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-end gap-4 px-6 pb-14 text-center sm:pb-20">
          <div className="flex flex-col items-center gap-3 rounded-lg bg-background/70 px-7 py-5 backdrop-blur-md">
            <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-muted-foreground">
              ns-ui / rime-creep
            </p>
            <p className="max-w-sm text-sm text-foreground sm:text-base">
              Ice ferns creep across the pane on a six-fold lattice. Warm the
              glass with the pointer and watch it grow back.
            </p>
          </div>
          <a
            href="#docs"
            className="pointer-events-auto mt-1 inline-flex w-fit items-center justify-center rounded-sm bg-primary px-5 py-2.5 text-sm font-medium text-background transition-colors duration-150 hover:bg-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            Read the docs
          </a>
        </div>
      </RimeCreep>
    </main>
  );
}
