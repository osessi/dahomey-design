"use client";

/**
 * Bleed Reveal demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useRef } from "react";
import { demoImages } from "./_demo-kit";
import { BleedReveal } from "@/registry/dahomey/glint/bleed-reveal";

const [img] = demoImages(1, 1600, 1000);

export default function Demo(p: Record<string, unknown>) {
  const box = useRef<HTMLDivElement>(null);
  return (
    <div ref={box} className="absolute inset-0 overflow-y-auto overscroll-contain">
      <BleedReveal src={img} alt="Snowy mountain ridge" {...p} scrollContainerRef={box}>
        <div className="max-w-md text-background">
          <p className="text-xs uppercase tracking-[0.25em] text-background/70">Chapter one</p>
          <p className="mt-2 text-2xl font-semibold tracking-tight">Twelve miles of pines, one cabin and the quiet in between.</p>
        </div>
      </BleedReveal>
      <div className="mx-auto max-w-lg px-6 py-24 text-center">
        <p className="text-sm uppercase tracking-[0.25em] text-muted-foreground">The end</p>
        <p className="mt-3 text-2xl font-semibold tracking-tight text-foreground">Scroll back up to shrink it again.</p>
      </div>
    </div>
  );
}
