"use client";

/**
 * Typewriter demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Typewriter } from "@/registry/dahomey/glint/typewriter";

export default function Demo(p: Record<string, unknown>) {
  return <Typewriter words={[]} {...p} className="font-mono text-3xl text-foreground" />;
}
