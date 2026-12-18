"use client";

/**
 * Kelvin Wake demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { KelvinWake } from "@/registry/dahomey/helpmarq/kelvin-wake";

export default function KelvinWakeDemo() {
  return (
    <div className="min-h-screen bg-background">
      <KelvinWake />
      <main className="mx-auto max-w-6xl px-6 py-16">
        <h1 className="text-3xl font-semibold tracking-tight text-foreground">
          Kelvin Wake Nav
        </h1>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">
          The active-item indicator is a point source drifting along the
          rail. Click any link and it eases there, trailing a wake whose
          V-shaped envelope holds a constant 19.47&deg; half-angle no matter
          how fast the source is moving — Kelvin&rsquo;s 1887 result for a
          point disturbance on deep water.
        </p>
      </main>
    </div>
  );
}
