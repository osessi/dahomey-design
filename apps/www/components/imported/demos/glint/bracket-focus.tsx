"use client";

/**
 * Bracket Focus demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { BracketFocus } from "@/registry/dahomey/glint/bracket-focus";

export default function Demo(p: Record<string, unknown>) {
  return (
    <BracketFocus
      text=""
      {...p}
      className="max-w-3xl font-display text-5xl font-black uppercase tracking-tight text-foreground sm:text-7xl"
    />
  );
}
