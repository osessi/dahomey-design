"use client";

/**
 * Thallus Siege demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ThallusSiege } from "@/registry/dahomey/helpmarq/thallus-siege";

// The mosaic grows on its own; everything here is ordinary DOM type on
// tokens, sitting over it behind a scrim so copy stays readable regardless
// of which cell happens to be under it at any given moment.
export default function ThallusSiegeDemo() {
  return (
    <main className="h-screen w-full overflow-hidden bg-background">
      <ThallusSiege>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-4 px-6 text-center">
          <div className="flex flex-col items-center gap-3 rounded-lg bg-background/75 px-7 py-5 backdrop-blur-md">
            <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-muted-foreground">
              ns-ui / thallus-siege
            </p>
            <h1 className="max-w-md text-xl font-medium text-foreground sm:text-2xl">
              We build the way lichen holds ground.
            </h1>
            <p className="max-w-sm text-sm text-muted-foreground">
              A dozen colonies renegotiating the same patch of rock, slower
              than you can watch — come back in a minute and the border will
              have moved.
            </p>
          </div>
          <a
            href="#careers"
            className="pointer-events-auto mt-1 inline-flex w-fit items-center justify-center rounded-sm bg-primary px-5 py-2.5 text-sm font-medium text-background transition-colors duration-150 hover:bg-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            See open roles
          </a>
        </div>
      </ThallusSiege>
    </main>
  );
}
