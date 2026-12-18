"use client";

/**
 * Beam Splitter demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Title } from "./_demo-kit";
import { BeamSplitter } from "@/registry/dahomey/glint/beam-splitter";

export default function Demo(p: Record<string, unknown>) {
  return (
    <>
      <BeamSplitter {...p} />
      <Title>Beam Splitter</Title>
    </>
  );
}
