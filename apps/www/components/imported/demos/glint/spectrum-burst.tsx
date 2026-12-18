"use client";

/**
 * Spectrum Burst demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Title } from "./_demo-kit";
import { SpectrumBurst } from "@/registry/dahomey/glint/spectrum-burst";

export default function Demo(p: Record<string, unknown>) {
  return (
    <>
      <SpectrumBurst {...p} />
      <Title>Spectrum Burst</Title>
    </>
  );
}
