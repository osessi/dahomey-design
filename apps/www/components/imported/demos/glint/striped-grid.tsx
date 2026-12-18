"use client";

/**
 * Striped Grid demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Title } from "./_demo-kit";
import { StripedGrid } from "@/registry/dahomey/glint/striped-grid";

export default function Demo(p: Record<string, unknown>) {
  return (
    <>
      <StripedGrid {...p} />
      <Title>Striped Grid</Title>
    </>
  );
}
