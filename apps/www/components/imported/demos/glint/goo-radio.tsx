"use client";

/**
 * Goo Radio demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { GooRadio } from "@/registry/dahomey/glint/goo-radio";

export default function Demo(p: Record<string, unknown>) {
  return <GooRadio key={String(p.defaultValue)} {...p} />;
}
