"use client";

/**
 * Electric Text demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ElectricText } from "@/registry/dahomey/glint/electric-text";

export default function Demo(p: Record<string, unknown>) {
  return (
    <ElectricText text="" {...p} className="px-4 text-center text-5xl font-black tracking-tight sm:text-7xl" />
  );
}
