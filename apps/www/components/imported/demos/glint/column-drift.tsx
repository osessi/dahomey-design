"use client";

/**
 * Column Drift demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { demoImages } from "./_demo-kit";
import { ColumnDrift } from "@/registry/dahomey/glint/column-drift";

const images = demoImages(18, 480, 600);

export default function Demo(p: Record<string, unknown>) {
  return (
    <div className="absolute inset-0">
      <ColumnDrift images={images} {...p} />
    </div>
  );
}
