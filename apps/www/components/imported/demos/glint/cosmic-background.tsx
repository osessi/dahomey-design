"use client";

/**
 * Cosmic Background demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Title } from "./_demo-kit";
import { CosmicBackground } from "@/registry/dahomey/glint/cosmic-background";

export default function Demo(p: Record<string, unknown>) {
  return (
    <>
      <CosmicBackground {...p} />
      <Title>Cosmic Background</Title>
    </>
  );
}
