"use client";

/**
 * Cascade List demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { notifications } from "./_demo-kit";
import { CascadeList } from "@/registry/dahomey/glint/cascade-list";

export default function Demo(p: Record<string, unknown>) {
  return <CascadeList items={notifications} {...p} className="h-80" />;
}
