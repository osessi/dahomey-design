"use client";

/**
 * Bit Flurry demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Title } from "./_demo-kit";
import { BitFlurry } from "@/registry/dahomey/glint/bit-flurry";

export default function Demo(p: Record<string, unknown>) {
  return (
    <>
      <BitFlurry {...p} />
      <Title>Bit Flurry</Title>
    </>
  );
}
