"use client";

/**
 * Glass Drift demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Title } from "./_demo-kit";
import { GlassDrift } from "@/registry/dahomey/glint/glass-drift";

export default function Demo(p: Record<string, unknown>) {
  return (
    <>
      <GlassDrift {...p} />
      <Title>Glass Drift</Title>
    </>
  );
}
