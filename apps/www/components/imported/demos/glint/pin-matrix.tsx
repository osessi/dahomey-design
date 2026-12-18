"use client";

/**
 * Pin Matrix demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Title } from "./_demo-kit";
import { PinMatrix } from "@/registry/dahomey/glint/pin-matrix";

export default function Demo(p: Record<string, unknown>) {
  return (
    <>
      <PinMatrix {...p} />
      <Title>Pin Matrix</Title>
    </>
  );
}
