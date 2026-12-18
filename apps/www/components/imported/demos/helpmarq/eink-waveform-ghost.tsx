"use client";

/**
 * E-ink Waveform Ghost demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { EinkWaveformGhost } from "@/registry/dahomey/helpmarq/eink-waveform-ghost";

export default function EinkWaveformGhostDemo() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-8 px-6">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
        ns-ui / eink-waveform-ghost
      </p>
      <EinkWaveformGhost
        title="No documents yet"
        description="Documents you create will show up here."
        ctaLabel="Create a document"
        ctaHref="#"
      />
    </div>
  );
}
