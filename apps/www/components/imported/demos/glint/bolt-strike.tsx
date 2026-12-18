"use client";

/**
 * Bolt Strike demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Title } from "./_demo-kit";
import { BoltStrike } from "@/registry/dahomey/glint/bolt-strike";

export default function Demo(p: Record<string, unknown>) {
  return (
    <>
      <BoltStrike {...p} />
      <Title>Bolt Strike</Title>
    </>
  );
}
