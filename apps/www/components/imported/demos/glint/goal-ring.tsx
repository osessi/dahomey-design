"use client";

/**
 * Goal Ring demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { GoalRing } from "@/registry/dahomey/glint/goal-ring";

export default function Demo(p: Record<string, unknown>) {
  return (
    <div className="w-max min-w-72 max-w-full rounded-2xl border border-border bg-card p-6 shadow-xl">
      <p className="mb-5 text-sm font-semibold text-foreground">Today</p>
      <GoalRing {...p} />
    </div>
  );
}
