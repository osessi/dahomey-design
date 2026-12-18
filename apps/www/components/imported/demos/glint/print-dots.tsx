"use client";

/**
 * Print Dots demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { PrintDots } from "@/registry/dahomey/glint/print-dots";

export default function Demo(p: Record<string, unknown>) {
  return (
    <div className="relative w-full max-w-3xl">
      <PrintDots
        src="/demo-media/photos/kente-tafi.webp"
        {...p}
        className="h-[24rem] w-full rounded-3xl border border-border bg-foreground"
      />
      <p className="pointer-events-none mt-3 text-center text-sm text-muted-foreground">Hover the image to develop it</p>
    </div>
  );
}
