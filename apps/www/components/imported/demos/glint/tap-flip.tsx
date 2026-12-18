"use client";

/**
 * Tap Flip demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { TapFlip } from "@/registry/dahomey/glint/tap-flip";

export default function Demo(p: Record<string, unknown>) {
  return <TapFlip key={String(p.defaultFlipped)} {...p} />;
}
