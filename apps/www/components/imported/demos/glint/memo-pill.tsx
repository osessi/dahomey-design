"use client";

/**
 * Memo Pill demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import { MemoPill } from "@/registry/dahomey/glint/memo-pill";

export default function Demo(p: Record<string, unknown>) {
  const [sent, setSent] = useState<number[]>([]);
  return (
    <div className="flex flex-col items-center gap-5 px-4">
      <div className="flex min-h-10 flex-wrap justify-center gap-2">
        {sent.map((s, i) => (
          <span key={i} className="rounded-full bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground">
            Voice note · {Math.floor(s / 60)}:{String(s % 60).padStart(2, "0")}
          </span>
        ))}
      </div>
      <MemoPill {...p} onSend={(s) => setSent((v) => [...v.slice(-3), s])} />
      <p className="text-xs text-muted-foreground">Simulated input: no microphone access needed.</p>
    </div>
  );
}
