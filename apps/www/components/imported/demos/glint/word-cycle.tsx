"use client";

/**
 * Word Cycle demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { WordCycle } from "@/registry/dahomey/glint/word-cycle";

export default function Demo(p: Record<string, unknown>) {
  return (
    <p className="text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
      Ship <WordCycle words={[]} {...p} className="text-brand-3/40" />
    </p>
  );
}
