"use client";

/**
 * Melt Card demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { demoImages } from "./_demo-kit";
import { MeltCard } from "@/registry/dahomey/glint/melt-card";

const [image] = demoImages(1, 600, 800).map((u) => u.replace("glint-1", "glint-decay"));

export default function Demo(p: Record<string, unknown>) {
  return (
    <MeltCard {...p} image={image} alt="Sample photo">
      <p className="text-xs uppercase tracking-[.3em] text-background/60">Move fast</p>
      <p className="mt-1 font-serif text-5xl italic tracking-tight">Decay</p>
    </MeltCard>
  );
}
