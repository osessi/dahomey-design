"use client";

/**
 * Tail Knob demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { TailKnob } from "@/registry/dahomey/glint/tail-knob";

export default function Demo(p: Record<string, unknown>) {
  return <TailKnob key={`${p.defaultValue}-${p.min}-${p.max}`} {...p} />;
}
