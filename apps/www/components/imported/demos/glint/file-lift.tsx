"use client";

/**
 * File Lift demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { FileLift } from "@/registry/dahomey/glint/file-lift";

export default function Demo(p: Record<string, unknown>) {
  return (
    <div className="flex flex-wrap items-end justify-center gap-4">
      <FileLift key={String(p.defaultOpen)} {...p} />
      <FileLift label="Receipts" color="var(--primary)" files={["march.pdf", "april.pdf"]} />
    </div>
  );
}
