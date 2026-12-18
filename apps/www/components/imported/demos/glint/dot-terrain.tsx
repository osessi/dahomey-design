"use client";

/**
 * Dot Terrain demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Title } from "./_demo-kit";
import { DotTerrain } from "@/registry/dahomey/glint/dot-terrain";

export default function Demo(p: Record<string, unknown>) {
  return (
    <>
      <DotTerrain {...p} />
      <Title>Dot Terrain</Title>
    </>
  );
}
