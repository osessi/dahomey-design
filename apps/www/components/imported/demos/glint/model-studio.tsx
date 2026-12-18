"use client";

/**
 * Model Studio demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ModelStudio } from "@/registry/dahomey/glint/model-studio";

export default function Demo(p: Record<string, unknown>) {
  return (
    <>
      <div className="absolute inset-0">
        <ModelStudio {...p} />
      </div>
      <p className="pointer-events-none absolute bottom-5 left-1/2 -translate-x-1/2 text-xs text-muted-foreground">
        Drag to orbit · scroll to zoom
      </p>
    </>
  );
}
