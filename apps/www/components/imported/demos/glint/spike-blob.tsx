"use client";

/**
 * Spike Blob demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Title } from "./_demo-kit";
import { SpikeBlob } from "@/registry/dahomey/glint/spike-blob";

export default function Demo(p: Record<string, unknown>) {
  return (
    <>
      <SpikeBlob {...p} />
      <Title>Spike Blob</Title>
    </>
  );
}
