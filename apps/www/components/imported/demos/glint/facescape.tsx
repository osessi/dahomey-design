"use client";

/**
 * Facescape demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Facescape } from "@/registry/dahomey/glint/facescape";

// Facescape listens to its parent element, so it sits directly in the stage.
export default function Demo(p: Record<string, unknown>) {
  return (
    <>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{ background: "radial-gradient(circle at 50% 45%, color-mix(in srgb, var(--primary) 16%, transparent), transparent 55%)" }}
      />
      <Facescape {...p} />
      <p className="pointer-events-none absolute inset-x-0 bottom-6 text-center text-xs font-medium uppercase tracking-[0.25em] text-muted-foreground">
        Come closer · click to boop
      </p>
    </>
  );
}
