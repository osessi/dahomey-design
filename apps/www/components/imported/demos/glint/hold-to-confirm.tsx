"use client";

/**
 * Hold To Confirm demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { HoldToConfirm } from "@/registry/dahomey/glint/hold-to-confirm";

export default function Demo(p: Record<string, unknown>) {
  return <HoldToConfirm {...p} />;
}
