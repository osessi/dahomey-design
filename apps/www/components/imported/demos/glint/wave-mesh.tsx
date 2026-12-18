"use client";

/**
 * Wave Mesh demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Title } from "./_demo-kit";
import { WaveMesh } from "@/registry/dahomey/glint/wave-mesh";

export default function Demo(p: Record<string, unknown>) {
  return (
    <>
      <WaveMesh {...p} />
      <Title>Wave Mesh</Title>
    </>
  );
}
