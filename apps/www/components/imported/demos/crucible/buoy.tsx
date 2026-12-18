"use client";

/**
 * Buoy demo, from Crucible (https://crucibleui.com).
 * Copyright (c) 2026 Crucible (crucibleui.com). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Buoy } from "@/registry/dahomey/crucible/buoy";

export default function BuoyDemo() {
  return (
    <div className="relative isolate flex h-full min-h-[360px] w-full items-center justify-center overflow-hidden rounded-xl bg-surface-1">
      <p className="pointer-events-none absolute top-6 left-0 right-0 z-10 text-center text-sm text-muted-foreground">
        Open the menu — the bubbles rise, overshoot, and settle.
      </p>
      <div className="relative z-10 mt-24">
        <Buoy />
      </div>
    </div>
  );
}
