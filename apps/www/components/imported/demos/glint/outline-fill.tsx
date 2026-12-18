"use client";

/**
 * Outline Fill demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { OutlineFill } from "@/registry/dahomey/glint/outline-fill";

export default function Demo(p: Record<string, unknown>) {
  return (
    <div className="flex flex-col items-center gap-6">
      <OutlineFill text="" {...p} className="font-sans text-7xl font-bold uppercase tracking-tight sm:text-9xl" />
      <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">
        {p.trigger === "hover" ? "Hover to fill" : "Draws on view"}
      </p>
    </div>
  );
}
