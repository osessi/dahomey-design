"use client";

/**
 * Bayer Waves demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Title } from "./_demo-kit";
import { BayerWaves } from "@/registry/dahomey/glint/bayer-waves";

export default function Demo(p: Record<string, unknown>) {
  return (
    <>
      <BayerWaves {...p} />
      <Title>Bayer Waves</Title>
    </>
  );
}
