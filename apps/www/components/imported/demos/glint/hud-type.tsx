"use client";

/**
 * HUD Type demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { HudType } from "@/registry/dahomey/glint/hud-type";

export default function Demo(p: Record<string, unknown>) {
  return (
    <HudType
      text=""
      {...p}
      className="font-mono text-4xl font-semibold uppercase tracking-tight text-foreground sm:text-6xl"
    />
  );
}
