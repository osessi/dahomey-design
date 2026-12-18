"use client";

/**
 * Reaction Bar demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ReactionBar } from "@/registry/dahomey/glint/reaction-bar";

export default function Demo(p: Record<string, unknown>) {
  return (
    <div className="w-80 rounded-2xl border border-border bg-card p-5 pt-16 shadow-xl">
      <div className="flex items-center gap-2.5">
        <div className="grid size-9 place-items-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">JL</div>
        <div>
          <p className="text-sm font-semibold text-foreground">Jo Lim</p>
          <p className="text-xs text-muted-foreground">2 min ago</p>
        </div>
      </div>
      <p className="mt-3 text-sm leading-relaxed text-foreground">We just shipped dark mode to everyone. Took three tries, worth it.</p>
      <div className="mt-4">
        <ReactionBar {...p} />
      </div>
    </div>
  );
}
