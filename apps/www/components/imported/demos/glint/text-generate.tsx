"use client";

/**
 * Text Generate demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { TextGenerate } from "@/registry/dahomey/glint/text-generate";

export default function Demo(p: Record<string, unknown>) {
  return (
    <div className="w-full max-w-2xl px-6">
      <div className="mb-4 flex items-center gap-2 text-sm text-muted-foreground">
        <span className="size-5 rounded-full bg-gradient-to-br from-brand-3/40 to-brand-3/70" />
        Assistant
      </div>
      <TextGenerate
        text=""
        {...p}
        className="text-2xl leading-relaxed font-medium tracking-tight text-foreground sm:text-3xl sm:leading-snug"
      />
    </div>
  );
}
