"use client";

/**
 * Like Pop demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { LikePop } from "@/registry/dahomey/glint/like-pop";

export default function Demo(p: Record<string, unknown>) {
  return (
    <div className="flex w-80 flex-col gap-4 rounded-2xl border border-border bg-card p-5 shadow-xl">
      <div className="h-36 rounded-xl bg-gradient-to-br from-destructive/40 via-brand-2/70 to-brand-2" />
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold text-foreground">Golden hour</p>
          <p className="text-xs text-muted-foreground">@mira · 2h</p>
        </div>
        <LikePop key={String(p.defaultLiked)} {...p} />
      </div>
    </div>
  );
}
