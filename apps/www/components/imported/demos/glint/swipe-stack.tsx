"use client";

/**
 * Swipe Stack demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { stackCards } from "./_demo-kit";
import { SwipeStack } from "@/registry/dahomey/glint/swipe-stack";

export default function Demo(p: Record<string, unknown>) {
  return <SwipeStack cards={stackCards} {...p} />;
}
