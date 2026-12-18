"use client";

/**
 * Keymap ASCII Heat demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { KeymapAsciiHeat } from "@/registry/dahomey/helpmarq/keymap-ascii-heat";

export default function KeymapAsciiHeatDemo() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-8 px-6 py-16">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">ns-ui / keymap-ascii-heat</p>
      <KeymapAsciiHeat />
      <p className="max-w-md text-center text-xs text-muted-foreground">
        Type into the field — each keystroke inks its key, heat decays on a half-life, and the legend
        rescales to whichever key is currently hottest.
      </p>
    </div>
  );
}
