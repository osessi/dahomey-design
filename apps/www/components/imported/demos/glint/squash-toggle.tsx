"use client";

/**
 * Squash Toggle demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import { SquashToggle } from "@/registry/dahomey/glint/squash-toggle";

export default function Demo(p: Record<string, unknown>) {
  const [wifi, setWifi] = useState(true);
  const [bt, setBt] = useState(false);
  return (
    <div className="grid w-72 gap-5 rounded-2xl border border-border bg-card p-5 shadow-xl">
      <SquashToggle key={String(p.defaultChecked)} {...p} />
      <SquashToggle label="Wi-Fi" checked={wifi} onChange={setWifi} color="var(--primary)" />
      <SquashToggle label="Bluetooth" checked={bt} onChange={setBt} color="var(--brand-2)" />
    </div>
  );
}
