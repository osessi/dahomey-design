"use client";

/**
 * Grid Bento ASCII demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { GridBentoAscii, type BentoCell } from "@/registry/dahomey/helpmarq/grid-bento-ascii";

const CELLS: [BentoCell, BentoCell, BentoCell, BentoCell] = [
  { id: "a", title: "Realtime", description: "Sub-100ms sync across every client." },
  { id: "b", title: "Typed", description: "End-to-end types, zero codegen." },
  { id: "c", title: "Offline", description: "Local-first, reconciles on reconnect." },
  { id: "d", title: "Open", description: "MIT, self-hostable." },
];

export default function GridBentoAsciiDemo() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-8 px-6 py-16">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
        ns-ui / grid-bento-ascii
      </p>
      <GridBentoAscii cells={CELLS} />
      <p className="max-w-md text-center text-xs text-muted-foreground">
        Click a tile: it re-spans across every track, seam included, and the
        ┼ junction has nowhere left to be drawn. Click again to collapse.
      </p>
    </div>
  );
}
