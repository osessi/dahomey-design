"use client";

/**
 * Blob Lamp demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { BlobLamp } from "@/registry/dahomey/glint/blob-lamp";

export default function Demo(p: Record<string, unknown>) {
  return (
    <div className="absolute inset-0 grid place-items-center">
      <BlobLamp {...p} />
      <p className="pointer-events-none relative z-10 text-4xl font-semibold tracking-tight text-foreground sm:text-6xl">
        Blob Lamp
      </p>
    </div>
  );
}
