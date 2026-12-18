"use client";

/**
 * Drift Card demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ArrowUpRight } from "lucide-react";
import { demoImages } from "./_demo-kit";
import { DriftCard } from "@/registry/dahomey/glint/drift-card";

const [image] = demoImages(1, 800, 1000);

export default function Demo(p: Record<string, unknown>) {
  return (
    <DriftCard
      image={image}
      eyebrow="Field notes · 04"
      title="Where the fog meets the ridge"
      description="A three-day traverse along the northern coast, shot on medium format."
      {...p}
    >
      <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-1 px-4 py-2 text-sm font-medium text-foreground">
        Read story <ArrowUpRight className="size-4" />
      </span>
    </DriftCard>
  );
}
