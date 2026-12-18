"use client";

/**
 * Ink Fluid demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Title } from "./_demo-kit";
import { InkFluid } from "@/registry/dahomey/glint/ink-fluid";

export default function Demo(p: Record<string, unknown>) {
  return (
    <>
      <InkFluid {...p} />
      <Title>Ink Fluid</Title>
    </>
  );
}
