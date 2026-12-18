"use client";

/**
 * Beam Pour demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { BeamPour } from "@/registry/dahomey/glint/beam-pour";

export default function Demo(p: Record<string, unknown>) {
  return (
    <>
      <BeamPour {...p} />
      <div className="pointer-events-none absolute inset-x-0 bottom-[12%] z-10 text-center">
        <p className="text-3xl font-semibold tracking-tight text-foreground sm:text-5xl">Beam Pour</p>
        <p className="mt-2 text-sm text-muted-foreground">Precision, poured into every pixel.</p>
      </div>
    </>
  );
}
