"use client";

/**
 * Mirror Ripple demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Title } from "./_demo-kit";
import { MirrorRipple } from "@/registry/dahomey/glint/mirror-ripple";

export default function Demo(p: Record<string, unknown>) {
  return (
    <>
      <MirrorRipple {...p} />
      <Title>Mirror Ripple</Title>
    </>
  );
}
