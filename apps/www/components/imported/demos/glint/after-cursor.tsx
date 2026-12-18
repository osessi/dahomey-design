"use client";

/**
 * After Cursor demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { AfterCursor } from "@/registry/dahomey/glint/after-cursor";

export default function Demo(p: Record<string, unknown>) {
  return (
    <AfterCursor
      {...p}
      className="absolute inset-0 grid place-items-center bg-[radial-gradient(circle_at_center,color-mix(in srgb, var(--brand-2) 12%, transparent),transparent_60%)]"
    >
      <div className="pointer-events-none select-none text-center">
        <p className="text-5xl font-semibold tracking-tight text-foreground sm:text-7xl">After Cursor</p>
        <p className="mt-3 text-sm text-muted-foreground">Move fast. Leave echoes.</p>
      </div>
    </AfterCursor>
  );
}
