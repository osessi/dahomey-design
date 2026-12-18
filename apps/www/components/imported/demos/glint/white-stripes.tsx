"use client";

/**
 * White Stripes demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Title } from "./_demo-kit";
import { WhiteStripes } from "@/registry/dahomey/glint/white-stripes";

export default function Demo(p: Record<string, unknown>) {
  return (
    <>
      <WhiteStripes {...p} />
      <Title>White Stripes</Title>
    </>
  );
}
