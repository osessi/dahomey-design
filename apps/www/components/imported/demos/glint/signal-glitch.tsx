"use client";

/**
 * Signal Glitch demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SignalGlitch } from "@/registry/dahomey/glint/signal-glitch";

export default function Demo(p: Record<string, unknown>) {
  return <SignalGlitch text="" {...p} className="text-5xl font-black tracking-tight text-foreground sm:text-7xl" />;
}
