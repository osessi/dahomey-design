"use client";

/**
 * Glint Bot demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { GlintBot } from "@/registry/dahomey/glint/glint-bot";

export default function Demo(p: Record<string, unknown>) {
  return (
    <div className="flex flex-col items-center gap-3">
      <GlintBot {...p} />
      <p className="text-xs text-muted-foreground">Click to boop · drag side to side to pet · poke five times fast</p>
    </div>
  );
}
