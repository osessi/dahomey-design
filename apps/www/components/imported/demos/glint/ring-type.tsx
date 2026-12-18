"use client";

/**
 * Ring Type demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Sparkles } from "lucide-react";
import { RingType } from "@/registry/dahomey/glint/ring-type";

export default function Demo(p: Record<string, unknown>) {
  return (
    <RingType {...p} className="font-semibold tracking-[0.2em] text-foreground">
      <span className="grid size-20 place-items-center rounded-full bg-gradient-to-br from-brand-3/40 to-brand-3/70 text-foreground shadow-[0_0_60px_-10px] shadow-brand-3/24">
        <Sparkles className="size-8" strokeWidth={1.75} />
      </span>
    </RingType>
  );
}
