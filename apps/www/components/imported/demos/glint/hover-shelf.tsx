"use client";

/**
 * Hover Shelf demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { dockItems } from "./_demo-kit";
import { HoverShelf } from "@/registry/dahomey/glint/hover-shelf";

export default function Demo(p: Record<string, unknown>) {
  return <HoverShelf items={dockItems} {...p} />;
}
