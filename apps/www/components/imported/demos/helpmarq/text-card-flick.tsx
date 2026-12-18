"use client";

/**
 * Text Card Flick demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { CardFlick } from "@/registry/dahomey/helpmarq/text-card-flick";

export default function CardFlickDemo() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-8 bg-background px-6 py-16">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
        ns-ui / text-card-flick — hover the headline
      </p>
      <CardFlick
        text="FLICK THIS"
        from="center"
        className="text-5xl font-semibold tracking-tight text-foreground sm:text-6xl"
      />
      <p className="max-w-sm text-center text-xs text-muted-foreground">
        Each letter is an index card: the face flicks back off its top edge
        while a duplicate flicks up from underneath, staggered outward from
        the center on a numerically integrated spring.
      </p>
    </main>
  );
}
