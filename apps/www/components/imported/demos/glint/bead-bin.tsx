"use client";

/**
 * Bead Bin demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Title } from "./_demo-kit";
import { BeadBin } from "@/registry/dahomey/glint/bead-bin";

export default function Demo(p: Record<string, unknown>) {
  return (
    <>
      <BeadBin {...p} />
      <Title>Bead Bin</Title>
    </>
  );
}
