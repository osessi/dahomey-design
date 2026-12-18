"use client";

/**
 * Sheen Type demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SheenType } from "@/registry/dahomey/glint/sheen-type";

export default function Demo(p: Record<string, unknown>) {
  return <SheenType text="" {...p} className="text-4xl font-semibold tracking-tight sm:text-5xl" />;
}
