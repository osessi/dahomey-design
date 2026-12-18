"use client";

/**
 * Unblur Heading demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { UnblurHeading } from "@/registry/dahomey/glint/unblur-heading";

export default function Demo(p: Record<string, unknown>) {
  return (
    <UnblurHeading
      {...p}
      className="max-w-3xl px-6 text-center text-5xl font-semibold tracking-tight text-foreground sm:text-7xl"
    />
  );
}
