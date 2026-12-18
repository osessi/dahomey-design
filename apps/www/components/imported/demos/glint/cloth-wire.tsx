"use client";

/**
 * Cloth Wire demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Title } from "./_demo-kit";
import { ClothWire } from "@/registry/dahomey/glint/cloth-wire";

export default function Demo(p: Record<string, unknown>) {
  return (
    <>
      <ClothWire {...p} />
      <Title>Cloth Wire</Title>
    </>
  );
}
