"use client";

/**
 * Glow Border demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { GlowBorder } from "@/registry/dahomey/glint/glow-border";

export default function Demo(p: Record<string, unknown>) {
  return (
    <GlowBorder {...p}>
      <span className="block px-8 py-4 text-sm font-medium text-foreground">Get started</span>
    </GlowBorder>
  );
}
