"use client";

/**
 * ASCII Text demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { AsciiText } from "@/registry/dahomey/glint/ascii-text";

export default function Demo(p: Record<string, unknown>) {
  return (
    <div className="absolute inset-0">
      <AsciiText {...p} />
    </div>
  );
}
