"use client";

/**
 * North Glow demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Title } from "./_demo-kit";
import { NorthGlow } from "@/registry/dahomey/glint/north-glow";

export default function Demo(p: Record<string, unknown>) {
  return (
    <>
      <NorthGlow {...p} />
      <Title>North Glow</Title>
    </>
  );
}
