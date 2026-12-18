"use client";

/**
 * Tide Lines demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Title } from "./_demo-kit";
import { TideLines } from "@/registry/dahomey/glint/tide-lines";

export default function Demo(p: Record<string, unknown>) {
  return (
    <>
      <TideLines {...p} />
      <Title>Tide Lines</Title>
    </>
  );
}
