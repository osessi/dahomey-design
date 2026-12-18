"use client";

/**
 * Sweep Scope demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Title } from "./_demo-kit";
import { SweepScope } from "@/registry/dahomey/glint/sweep-scope";

export default function Demo(p: Record<string, unknown>) {
  return (
    <>
      <SweepScope {...p} />
      <Title>Sweep Scope</Title>
    </>
  );
}
