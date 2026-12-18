"use client";

/**
 * Text Spotlight demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { TextSpotlight } from "@/registry/dahomey/glint/text-spotlight";

export default function Demo(p: Record<string, unknown>) {
  return (
    <TextSpotlight
      text=""
      {...p}
      className="max-w-3xl px-6 text-center text-4xl leading-tight font-semibold tracking-tight text-foreground sm:text-6xl sm:leading-[1.05]"
    />
  );
}
