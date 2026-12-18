"use client";

/**
 * Bob Shapes demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Title } from "./_demo-kit";
import { BobShapes } from "@/registry/dahomey/glint/bob-shapes";

export default function Demo(p: Record<string, unknown>) {
  return (
    <>
      <BobShapes {...p} />
      <Title>Bob Shapes</Title>
    </>
  );
}
