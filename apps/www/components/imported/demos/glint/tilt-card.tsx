"use client";

/**
 * Tilt Card demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Card } from "./_demo-kit";
import { TiltCard } from "@/registry/dahomey/glint/tilt-card";

export default function Demo(p: Record<string, unknown>) {
  return (
    <TiltCard {...p} className="rounded-2xl">
      <Card title="Tilt Card" body="Move your cursor over me." />
    </TiltCard>
  );
}
