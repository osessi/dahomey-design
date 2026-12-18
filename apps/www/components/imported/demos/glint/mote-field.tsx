"use client";

/**
 * Mote Field demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Title } from "./_demo-kit";
import { MoteField } from "@/registry/dahomey/glint/mote-field";

export default function Demo(p: Record<string, unknown>) {
  return (
    <>
      <MoteField {...p} />
      <Title>Mote Field</Title>
    </>
  );
}
