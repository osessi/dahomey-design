"use client";

/**
 * Burn Button demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { BurnButton } from "@/registry/dahomey/glint/burn-button";

export default function Demo(p: Record<string, unknown>) {
  return <BurnButton {...p}>Hold to launch</BurnButton>;
}
