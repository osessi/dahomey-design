"use client";

/**
 * Glow Eddies demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Title } from "./_demo-kit";
import { GlowEddies } from "@/registry/dahomey/glint/glow-eddies";

export default function Demo(p: Record<string, unknown>) {
  return (
    <>
      <GlowEddies {...p} />
      <Title>Glow Eddies</Title>
    </>
  );
}
