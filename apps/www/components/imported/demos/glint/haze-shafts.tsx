"use client";

/**
 * Haze Shafts demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Title } from "./_demo-kit";
import { HazeShafts } from "@/registry/dahomey/glint/haze-shafts";

export default function Demo(p: Record<string, unknown>) {
  return (
    <>
      <HazeShafts {...p} />
      <Title>Haze Shafts</Title>
    </>
  );
}
