"use client";

/**
 * Riso Drum Pass demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { RisoDrumPass } from "@/registry/dahomey/helpmarq/riso-drum-pass";

export default function RisoDrumPassDemo() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-8 px-6 py-16">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">ns-ui / riso-drum-pass</p>

      <div className="h-72 w-full max-w-sm overflow-hidden rounded-[14px] border border-border">
        <RisoDrumPass />
      </div>

      <p className="max-w-md text-center text-xs text-muted-foreground">
        Three drum passes sweep the sheet in sequence, each landing a few pixels off the last —
        watch the shared dot field double up and drift as pass two and three land.
      </p>
    </div>
  );
}
