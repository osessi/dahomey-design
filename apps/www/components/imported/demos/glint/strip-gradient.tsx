"use client";

/**
 * Strip Gradient demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Title } from "./_demo-kit";
import { StripGradient } from "@/registry/dahomey/glint/strip-gradient";

export default function Demo(p: Record<string, unknown>) {
  return (
    <>
      <StripGradient {...p} />
      <Title>Strip Gradient</Title>
    </>
  );
}
