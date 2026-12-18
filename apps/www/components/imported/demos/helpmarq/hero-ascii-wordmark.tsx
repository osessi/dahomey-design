"use client";

/**
 * Hero ASCII Wordmark demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { GlyphCast } from "@/registry/dahomey/helpmarq/hero-ascii-wordmark";

export default function GlyphCastDemo() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 px-10">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
        ns-ui / hero-ascii-wordmark
      </p>
      <GlyphCast text="NS UI" className="max-w-3xl" cursorRadius={110} />
      <p className="max-w-md text-center font-mono text-xs text-muted-foreground">
        move the pointer across the wordmark — it is the light source
      </p>
    </div>
  );
}
