"use client";

/**
 * Focus Outline demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { FocusOutline } from "@/registry/dahomey/glint/focus-outline";

export default function Demo(p: Record<string, unknown>) {
  return (
    <>
      <FocusOutline {...p} />
      <p className="pointer-events-none relative z-10 text-sm uppercase tracking-[0.3em] text-muted-foreground">Focus</p>
    </>
  );
}
