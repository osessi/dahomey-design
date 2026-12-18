"use client";

/**
 * Beams Upstream demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Title } from "./_demo-kit";
import { BeamsUpstream } from "@/registry/dahomey/glint/beams-upstream";

export default function Demo(p: Record<string, unknown>) {
  return (
    <>
      <BeamsUpstream {...p} />
      <Title>Beams Upstream</Title>
    </>
  );
}
