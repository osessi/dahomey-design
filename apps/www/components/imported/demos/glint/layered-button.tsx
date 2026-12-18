"use client";

/**
 * Layered Button demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { LayeredButton } from "@/registry/dahomey/glint/layered-button";

export default function Demo(p: Record<string, unknown>) {
  return <LayeredButton {...p}>Press me</LayeredButton>;
}
