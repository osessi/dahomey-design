"use client";

/**
 * Wavy Button demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { WavyButton } from "@/registry/dahomey/glint/wavy-button";

export default function Demo(p: Record<string, unknown>) {
  return <WavyButton {...p}>Dive in</WavyButton>;
}
