"use client";

/**
 * Layered Text demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { LayeredText } from "@/registry/dahomey/glint/layered-text";

export default function Demo(p: Record<string, unknown>) {
  return (
    <LayeredText text="" {...p} className="px-4 text-center text-6xl font-black tracking-tight text-foreground sm:text-8xl" />
  );
}
