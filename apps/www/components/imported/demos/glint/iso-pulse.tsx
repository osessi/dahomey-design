"use client";

/**
 * Iso Pulse demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { IsoPulse } from "@/registry/dahomey/glint/iso-pulse";

export default function Demo(p: Record<string, unknown>) {
  return (
    <div className="grid justify-items-center gap-6">
      <IsoPulse {...p} />
      <div className="flex items-center gap-6">
        <IsoPulse size={28} grid={2} color="var(--brand-3)" />
        <IsoPulse size={40} variant="dots" color="var(--brand-2)" />
        <IsoPulse size={40} grid={4} color="var(--primary)" duration={1.8} />
      </div>
    </div>
  );
}
