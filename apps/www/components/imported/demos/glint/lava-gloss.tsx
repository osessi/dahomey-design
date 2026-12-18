"use client";

/**
 * Lava Gloss demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Title } from "./_demo-kit";
import { LavaGloss } from "@/registry/dahomey/glint/lava-gloss";

export default function Demo(p: Record<string, unknown>) {
  return (
    <>
      <LavaGloss {...p} />
      <Title>Lava Gloss</Title>
    </>
  );
}
