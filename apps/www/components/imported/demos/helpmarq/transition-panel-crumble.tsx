"use client";

/**
 * Transition Panel Crumble demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ScreePour } from "@/registry/dahomey/helpmarq/transition-panel-crumble";

export default function ScreePourDemo() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-background px-6 py-16">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
        ns-ui / transition-panel-crumble — the old panel crumbles into the new one
      </p>

      <ScreePour className="h-[440px] w-full max-w-lg" />

      <p className="max-w-md text-center font-mono text-[10px] text-muted-foreground">
        view details, then back — matter pours between the two, it never just cuts
      </p>
    </div>
  );
}
