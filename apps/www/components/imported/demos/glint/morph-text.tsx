"use client";

/**
 * Morph Text demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { MorphText } from "@/registry/dahomey/glint/morph-text";

export default function Demo(p: Record<string, unknown>) {
  return (
    <div className="flex flex-col items-center gap-2 px-4 text-center">
      <p className="text-sm tracking-[0.3em] text-muted-foreground uppercase">Your next idea</p>
      <MorphText words={[]} {...p} className="text-6xl font-bold tracking-tight text-brand-3/40 sm:text-8xl" />
    </div>
  );
}
