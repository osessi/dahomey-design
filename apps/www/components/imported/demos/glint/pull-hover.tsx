"use client";

/**
 * Pull Hover demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { PullHover } from "@/registry/dahomey/glint/pull-hover";

export default function Demo(p: Record<string, unknown>) {
  return (
    <PullHover {...p}>
      <span className="block rounded-full border border-border bg-card px-6 py-3 text-sm text-foreground">
        Hover near me
      </span>
    </PullHover>
  );
}
