"use client";

/**
 * Crack Arrest Hole demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { CrackArrestHole } from "@/registry/dahomey/helpmarq/crack-arrest-hole";

export default function CrackArrestHoleDemo() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-8">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
        ns-ui / crack-arrest-hole — hold to abort
      </p>
      <CrackArrestHole arrestedLabel="Stopped">Hold to abort</CrackArrestHole>
    </div>
  );
}
