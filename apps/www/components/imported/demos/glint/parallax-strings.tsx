"use client";

/**
 * Parallax Strings demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Title } from "./_demo-kit";
import { ParallaxStrings } from "@/registry/dahomey/glint/parallax-strings";

export default function Demo(p: Record<string, unknown>) {
  return (
    <>
      <ParallaxStrings {...p} />
      <Title>Parallax Strings</Title>
    </>
  );
}
