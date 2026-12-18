"use client";

/**
 * Pastel Curtains demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Title } from "./_demo-kit";
import { PastelCurtains } from "@/registry/dahomey/glint/pastel-curtains";

export default function Demo(p: Record<string, unknown>) {
  return (
    <>
      <PastelCurtains {...p} />
      <Title>Pastel Curtains</Title>
    </>
  );
}
