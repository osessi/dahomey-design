"use client";

/**
 * Spiral Stars demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Title } from "./_demo-kit";
import { SpiralStars } from "@/registry/dahomey/glint/spiral-stars";

export default function Demo(p: Record<string, unknown>) {
  return (
    <>
      <SpiralStars {...p} />
      <Title>Spiral Stars</Title>
    </>
  );
}
