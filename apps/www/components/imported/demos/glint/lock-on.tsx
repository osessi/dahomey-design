"use client";

/**
 * Lock On demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { LockOn } from "@/registry/dahomey/glint/lock-on";

export default function Demo(p: Record<string, unknown>) {
  return (
    <LockOn {...p} className="absolute inset-0 grid place-items-center">
      <div className="flex flex-col items-center gap-8 px-6 text-center">
        <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Lock on</p>
        <h2 data-cursor-target className="px-2 text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
          Lock On
        </h2>
        <div className="flex flex-wrap justify-center gap-3">
          {["Design", "Develop", "Ship it"].map((label) => (
            <button
              key={label}
              data-cursor-target
              className="rounded-full border border-border bg-card px-5 py-2 text-sm text-foreground outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
            >
              {label}
            </button>
          ))}
        </div>
      </div>
    </LockOn>
  );
}
