"use client";

/**
 * Dual Sparks demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Title } from "./_demo-kit";
import { DualSparks } from "@/registry/dahomey/glint/dual-sparks";

export default function Demo(p: Record<string, unknown>) {
  return (
    <>
      <DualSparks {...p} />
      <Title>Dual Sparks</Title>
    </>
  );
}
