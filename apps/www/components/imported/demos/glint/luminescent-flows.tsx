"use client";

/**
 * Luminescent Flows demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Title } from "./_demo-kit";
import { LuminescentFlows } from "@/registry/dahomey/glint/luminescent-flows";

export default function Demo(p: Record<string, unknown>) {
  return (
    <>
      <LuminescentFlows {...p} />
      <Title>Luminescent Flows</Title>
    </>
  );
}
