"use client";

/**
 * Morphy Button demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useEffect, useRef, useState } from "react";
import { MorphyButton, type MorphyStatus } from "@/registry/dahomey/glint/morphy-button";

export default function Demo(p: Record<string, unknown>) {
  const [cycle, setCycle] = useState<MorphyStatus>("idle");
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const run = () => {
    if (cycle !== "idle") return;
    setCycle("loading");
    timers.current = [
      window.setTimeout(() => setCycle("success"), 1600),
      window.setTimeout(() => setCycle("idle"), 3000),
    ];
  };

  const status = cycle === "idle" ? ((p.status as MorphyStatus) ?? "idle") : cycle;
  return (
    <MorphyButton {...p} status={status} onClick={run}>
      Save changes
    </MorphyButton>
  );
}
