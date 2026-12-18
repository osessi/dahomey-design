"use client";

/**
 * Swell demo, from Crucible (https://crucibleui.com).
 * Copyright (c) 2026 Crucible (crucibleui.com). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Swell } from "@/registry/dahomey/crucible/swell";

export default function SwellDemo() {
  return (
    <div className="relative isolate flex h-[420px] w-full items-center justify-center overflow-hidden rounded-xl bg-background">
      <Swell />
      <div className="pointer-events-none relative z-10 flex max-w-md flex-col items-center gap-2 px-6 text-center">
        <p className="text-2xl font-semibold tracking-tight text-foreground">Depth your users can feel</p>
        <p className="text-sm text-muted-foreground">Swipe across the lattice — every line springs back into the swell.</p>
      </div>
    </div>
  );
}
