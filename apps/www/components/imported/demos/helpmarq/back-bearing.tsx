"use client";

/**
 * Back Bearing demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { BackBearing } from "@/registry/dahomey/helpmarq/back-bearing";

export default function BackBearingDemo() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-8 bg-background px-6 py-16">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
        ns-ui / back-bearing
      </p>
      <BackBearing label="Departure bearing" defaultValue={42} className="max-w-xs" />
      <p className="max-w-sm text-center font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
        drag the card, or type a heading
      </p>
    </div>
  );
}
