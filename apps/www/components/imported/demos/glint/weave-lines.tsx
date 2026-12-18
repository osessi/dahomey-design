"use client";

/**
 * Weave Lines demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Title } from "./_demo-kit";
import { WeaveLines } from "@/registry/dahomey/glint/weave-lines";

export default function Demo(p: Record<string, unknown>) {
  return (
    <>
      <WeaveLines {...p} />
      <Title>Weave Lines</Title>
    </>
  );
}
