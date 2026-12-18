"use client";

/**
 * Ring Switch demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { RingSwitch } from "@/registry/dahomey/glint/ring-switch";

export default function Demo(p: Record<string, unknown>) {
  return (
    <div className="grid gap-5 rounded-2xl border border-border bg-card p-6 shadow-xl">
      <RingSwitch key={String(p.defaultChecked)} {...p} />
      <div className="h-px bg-border" />
      <RingSwitch label="Mentions" defaultChecked={false} color="var(--brand-2)" />
    </div>
  );
}
