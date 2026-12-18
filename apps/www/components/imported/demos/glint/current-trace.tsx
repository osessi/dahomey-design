"use client";

/**
 * Current Trace demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { CurrentTrace } from "@/registry/dahomey/glint/current-trace";

export default function Demo(p: Record<string, unknown>) {
  return (
    <div className="flex flex-col items-center gap-2">
      <CurrentTrace {...p} />
      <p className="font-mono text-xs uppercase tracking-[0.3em] text-muted-foreground">Voltra Systems</p>
    </div>
  );
}
