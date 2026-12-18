"use client";

/**
 * Bars Wave demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Title } from "./_demo-kit";
import { BarsWave } from "@/registry/dahomey/glint/bars-wave";

export default function Demo(p: Record<string, unknown>) {
  return (
    <>
      <BarsWave {...p} />
      <Title>Bars Wave</Title>
    </>
  );
}
