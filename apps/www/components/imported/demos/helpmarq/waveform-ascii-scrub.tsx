"use client";

/**
 * Waveform ASCII Scrub demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { WaveformAsciiScrub } from "@/registry/dahomey/helpmarq/waveform-ascii-scrub";

export default function WaveformAsciiScrubDemo() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-8 px-6 py-16">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">ns-ui / waveform-ascii-scrub</p>
      <WaveformAsciiScrub duration={214} />
    </div>
  );
}
