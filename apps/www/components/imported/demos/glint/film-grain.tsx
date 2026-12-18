"use client";

/**
 * Film Grain demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { FilmGrain } from "@/registry/dahomey/glint/film-grain";

export default function Demo(p: Record<string, unknown>) {
  return (
    <div
      className="absolute inset-0 grid place-items-center"
      style={{
        background:
          "radial-gradient(60% 70% at 20% 20%, var(--brand-2) 0%, transparent 60%), radial-gradient(50% 60% at 85% 30%, var(--brand-3) 0%, transparent 60%), radial-gradient(70% 60% at 60% 100%, var(--primary) 0%, transparent 65%), var(--foreground)",
      }}
    >
      <div className="relative z-0 text-center">
        <p className="text-xs font-medium tracking-[0.3em] text-background/60 uppercase">Vol. 04 / Analog</p>
        <p className="mt-3 text-5xl font-semibold tracking-tight text-background sm:text-7xl">Film Grain</p>
        <p className="mt-3 text-sm text-background/70">Grain that makes gradients feel like film.</p>
      </div>
      <FilmGrain {...p} className="z-10" />
    </div>
  );
}
