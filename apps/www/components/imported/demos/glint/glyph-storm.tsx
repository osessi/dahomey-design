"use client";

/**
 * Glyph Storm demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Title } from "./_demo-kit";
import { GlyphStorm } from "@/registry/dahomey/glint/glyph-storm";

export default function Demo(p: Record<string, unknown>) {
  return (
    <>
      <GlyphStorm {...p} />
      <Title>Glyph Storm</Title>
    </>
  );
}
