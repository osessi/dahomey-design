"use client";

/**
 * Layer Swells demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Title } from "./_demo-kit";
import { LayerSwells } from "@/registry/dahomey/glint/layer-swells";

export default function Demo(p: Record<string, unknown>) {
  return (
    <>
      <LayerSwells {...p} />
      <Title>Layer Swells</Title>
    </>
  );
}
