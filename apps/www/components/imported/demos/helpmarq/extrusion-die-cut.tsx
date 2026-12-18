"use client";

/**
 * Extrusion Die Cut demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ExtrusionDieCut } from "@/registry/dahomey/helpmarq/extrusion-die-cut";

export default function ExtrusionDieCutDemo() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-8">
      <ExtrusionDieCut label="Exporting batch" />
    </main>
  );
}
