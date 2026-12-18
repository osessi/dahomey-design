"use client";

/**
 * Decorated Text demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { DecoratedText } from "@/registry/dahomey/glint/decorated-text";

export default function Demo(p: Record<string, unknown>) {
  return (
    <div className="flex flex-col items-center gap-6 px-6 text-center">
      <p className="text-sm tracking-[0.3em] text-muted-foreground uppercase">Studio notes</p>
      <DecoratedText key={`${p.decoration}-${p.trigger}`} text="" {...p} className="text-4xl font-semibold tracking-tight text-foreground sm:text-6xl" />
      <p className="max-w-md text-muted-foreground">Hover the phrase to nudge the brackets.</p>
    </div>
  );
}
