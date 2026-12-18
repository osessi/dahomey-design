"use client";

/**
 * Photostat Reverse demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { PhotostatReverse } from "@/registry/dahomey/helpmarq/photostat-reverse";

// The headline is baked into the mask the shader reads, so it is lit and
// flipped by the same generation-loss cycle as the field around it.
// Everything else is ordinary DOM type on tokens, scrimmed over it.
export default function PhotostatReverseDemo() {
  return (
    <main className="h-screen w-full overflow-hidden bg-background">
      <PhotostatReverse headline={"GENERATION\nLOSS"} headlineY={0.42}>
        {/* a token scrim, not a colour literal — the field underneath flips
            its whole value range every 1.3s, so unbacked type would land on
            both a light and a dark background within the same cycle */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col items-center gap-4 px-6 pb-14 text-center sm:pb-20">
          <div className="flex flex-col items-center gap-3 rounded-lg bg-background/70 px-7 py-5 backdrop-blur-md">
            <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-muted-foreground">
              ns-ui / photostat-reverse
            </p>
            <p className="max-w-sm text-sm text-foreground sm:text-base">
              Rest a cursor on a letter to hold it at its first, crispest exposure.
            </p>
          </div>
          <a
            href="#docs"
            className="pointer-events-auto mt-1 inline-flex w-fit items-center justify-center rounded-sm bg-primary px-5 py-2.5 text-sm font-medium text-background transition-colors duration-150 hover:bg-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            Read the docs
          </a>
        </div>
      </PhotostatReverse>
    </main>
  );
}
