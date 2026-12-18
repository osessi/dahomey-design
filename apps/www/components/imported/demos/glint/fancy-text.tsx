"use client";

/**
 * Fancy Text demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { FancyText } from "@/registry/dahomey/glint/fancy-text";

export default function Demo(p: Record<string, unknown>) {
  return (
    <FancyText text="" {...p} className="px-4 text-center text-6xl font-black tracking-tight sm:text-8xl" />
  );
}
