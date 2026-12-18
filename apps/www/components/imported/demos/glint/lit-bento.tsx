"use client";

/**
 * Lit Bento demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { LitBento } from "@/registry/dahomey/glint/lit-bento";

export default function Demo(p: Record<string, unknown>) {
  return <LitBento {...p} className="px-4" />;
}
