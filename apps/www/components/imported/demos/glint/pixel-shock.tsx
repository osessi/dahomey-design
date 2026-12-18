"use client";

/**
 * Pixel Shock demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Title } from "./_demo-kit";
import { PixelShock } from "@/registry/dahomey/glint/pixel-shock";

export default function Demo(p: Record<string, unknown>) {
  return (
    <>
      <PixelShock {...p} />
      <Title>Pixel Shock</Title>
    </>
  );
}
