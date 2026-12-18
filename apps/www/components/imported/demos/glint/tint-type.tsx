"use client";

/**
 * Tint Type demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { TintType } from "@/registry/dahomey/glint/tint-type";

export default function Demo(p: Record<string, unknown>) {
  return <TintType text="" {...p} className="text-5xl font-bold tracking-tight sm:text-6xl" />;
}
