"use client";

/**
 * Rope Curtain demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Title } from "./_demo-kit";
import { RopeCurtain } from "@/registry/dahomey/glint/rope-curtain";

export default function Demo(p: Record<string, unknown>) {
  return (
    <>
      <RopeCurtain {...p} />
      <Title>Rope Curtain</Title>
    </>
  );
}
