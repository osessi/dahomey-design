"use client";

/**
 * Venom Beam demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Title } from "./_demo-kit";
import { VenomBeam } from "@/registry/dahomey/glint/venom-beam";

export default function Demo(p: Record<string, unknown>) {
  return (
    <>
      <VenomBeam {...p} />
      <Title>Venom Beam</Title>
    </>
  );
}
