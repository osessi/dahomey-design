"use client";

/**
 * Chip Input demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ChipInput } from "@/registry/dahomey/glint/chip-input";

export default function Demo(p: Record<string, unknown>) {
  return (
    <div className="w-80 rounded-2xl border border-border bg-card p-5 shadow-xl">
      <ChipInput defaultValue={["react", "motion", "tailwind"]} {...p} />
    </div>
  );
}
