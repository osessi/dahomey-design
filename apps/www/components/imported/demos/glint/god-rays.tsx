"use client";

/**
 * God Rays demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Title } from "./_demo-kit";
import { GodRays } from "@/registry/dahomey/glint/god-rays";

export default function Demo(p: Record<string, unknown>) {
  return (
    <>
      <GodRays {...p} />
      <Title>God Rays</Title>
    </>
  );
}
