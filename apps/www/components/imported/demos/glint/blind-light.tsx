"use client";

/**
 * Blind Light demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Title } from "./_demo-kit";
import { BlindLight } from "@/registry/dahomey/glint/blind-light";

export default function Demo(p: Record<string, unknown>) {
  return (
    <>
      <BlindLight {...p} />
      <Title>Blind Light</Title>
    </>
  );
}
