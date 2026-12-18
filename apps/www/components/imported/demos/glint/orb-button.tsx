"use client";

/**
 * Orb Button demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { OrbButton } from "@/registry/dahomey/glint/orb-button";

export default function Demo(p: Record<string, unknown>) {
  return <OrbButton {...p}>Start building</OrbButton>;
}
