"use client";

/**
 * Checklist Cell demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ChecklistCell } from "@/registry/dahomey/glint/checklist-cell";

export default function Demo(p: Record<string, unknown>) {
  return (
    <div className="flex w-full justify-center px-4 py-6">
      <ChecklistCell {...p} />
    </div>
  );
}
