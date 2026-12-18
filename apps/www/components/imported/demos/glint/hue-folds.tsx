"use client";

/**
 * Hue Folds demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Title } from "./_demo-kit";
import { HueFolds } from "@/registry/dahomey/glint/hue-folds";

export default function Demo(p: Record<string, unknown>) {
  return (
    <>
      <HueFolds {...p} />
      <Title>Hue Folds</Title>
    </>
  );
}
