"use client";

/**
 * Hero ASCII Lichtenberg demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { StrikeFigure } from "@/registry/dahomey/helpmarq/hero-ascii-lichtenberg";

export default function StrikeFigureDemo() {
  return (
    <main className="min-h-screen bg-background">
      {/* hold the pointer anywhere over the field — it becomes the electrode
          the next branches fork toward; leave, and the growth returns to its
          own statistics */}
      {/* the copy sits bottom-left, so that rectangle of the dielectric is
          held at lower field strength and the discharge grows away from it */}
      <StrikeFigure quiet={{ x: 0.02, y: 0.46, w: 0.48, h: 0.46 }}>
        <span className="font-mono text-xs tracking-[0.25em] text-muted-foreground">
          ns-ui / hero-ascii-lichtenberg
        </span>
        <h1 className="max-w-xl text-4xl font-semibold tracking-tight text-foreground sm:text-6xl">
          Every path is the steepest one.
        </h1>
        <p className="max-w-md text-sm text-muted-foreground sm:text-base">
          A dielectric breakdown solved live on the character grid. The channel
          only ever grows where the field is strongest, so the figure forks
          itself into existence.
        </p>
        <a
          href="#docs"
          className="mt-2 inline-flex items-center justify-center rounded-sm bg-primary px-5 py-2.5 text-sm font-medium text-background transition-colors duration-150 hover:bg-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          Read the docs
        </a>
      </StrikeFigure>
    </main>
  );
}
