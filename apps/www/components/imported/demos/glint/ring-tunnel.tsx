"use client";

/**
 * Ring Tunnel demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Title } from "./_demo-kit";
import { RingTunnel } from "@/registry/dahomey/glint/ring-tunnel";

export default function Demo(p: Record<string, unknown>) {
  return (
    <>
      <RingTunnel {...p} />
      <Title>Ring Tunnel</Title>
    </>
  );
}
