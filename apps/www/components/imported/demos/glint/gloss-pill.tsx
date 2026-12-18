"use client";

/**
 * Gloss Pill demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { GlossPill } from "@/registry/dahomey/glint/gloss-pill";

export default function Demo(p: Record<string, unknown>) {
  return (
    <div className="relative grid place-items-center">
      {/* Colorful shapes behind the glass so the blur and gloss have something to bend. */}
      <div aria-hidden className="absolute size-28 -translate-x-20 -translate-y-3 rounded-full bg-brand-2/80 blur-sm" />
      <div aria-hidden className="absolute size-24 translate-x-24 translate-y-4 rounded-full bg-brand-3/56 blur-sm" />
      <div aria-hidden className="absolute h-3 w-72 rotate-[-8deg] rounded-full bg-primary/32" />
      <GlossPill {...p}>Continue</GlossPill>
    </div>
  );
}
