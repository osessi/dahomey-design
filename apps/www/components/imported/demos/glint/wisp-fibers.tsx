"use client";

/**
 * Wisp Fibers demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Title } from "./_demo-kit";
import { WispFibers } from "@/registry/dahomey/glint/wisp-fibers";

export default function Demo(p: Record<string, unknown>) {
  return (
    <>
      <WispFibers {...p} />
      <Title>Wisp Fibers</Title>
    </>
  );
}
