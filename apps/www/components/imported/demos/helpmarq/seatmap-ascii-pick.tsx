"use client";

/**
 * Seatmap ASCII Pick demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SeatmapAsciiPick } from "@/registry/dahomey/helpmarq/seatmap-ascii-pick";

export default function SeatmapAsciiPickDemo() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-8 px-6 py-16">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">ns-ui / seatmap-ascii-pick</p>
      <SeatmapAsciiPick />
      <p className="max-w-md text-center text-xs text-muted-foreground">
        Drag a marquee across the plan — taken seats and the aisle break the block, and the selection
        snaps to the longest unbroken run.
      </p>
    </div>
  );
}
