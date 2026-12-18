"use client";

/**
 * Neon Checker demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Title } from "./_demo-kit";
import { NeonChecker } from "@/registry/dahomey/glint/neon-checker";

export default function Demo(p: Record<string, unknown>) {
  return (
    <>
      <NeonChecker {...p} />
      <Title>Neon Checker</Title>
    </>
  );
}
