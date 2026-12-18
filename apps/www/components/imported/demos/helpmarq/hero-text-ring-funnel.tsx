"use client";

/**
 * Hero Text Ring Funnel demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { TextRingFunnel } from "@/registry/dahomey/helpmarq/hero-text-ring-funnel";

export default function TextRingFunnelDemo() {
  return (
    <main className="min-h-screen bg-background">
      {/* nothing to touch — seven rings of real words spin forever, each
          a little slower than the one in front of it */}
      <TextRingFunnel>
        <span className="text-xs font-medium uppercase tracking-[0.25em] text-muted-foreground">
          ns-ui / hero-text-ring-funnel
        </span>
        <h1 className="text-4xl font-semibold tracking-tight text-foreground sm:text-6xl">
          Set in depth.
        </h1>
        <p className="max-w-sm text-sm text-muted-foreground sm:text-base">
          The type itself is the tunnel — every ring a line of real words,
          turning at its own speed.
        </p>
        <a
          href="#docs"
          className="mt-2 inline-flex items-center justify-center rounded-sm bg-primary px-5 py-2.5 text-sm font-medium text-background transition-colors duration-150 hover:bg-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          Read the docs
        </a>
      </TextRingFunnel>
    </main>
  );
}
