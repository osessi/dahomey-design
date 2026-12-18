"use client";

/**
 * Thunder Loader demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useEffect, useState } from "react";
import { ThunderLoader } from "@/registry/dahomey/glint/thunder-loader";

export default function Demo(p: Record<string, unknown>) {
  const [pct, setPct] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setPct((v) => (v >= 100 ? 0 : Math.min(100, v + 7))), 400);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="flex flex-col items-center gap-10">
      <ThunderLoader {...p} />
      <div className="flex items-center gap-4 rounded-full border border-border bg-card py-2 pr-5 pl-3">
        <ThunderLoader size={36} progress={pct} color="var(--brand-3)" label="Battery" />
        <span className="w-12 text-sm font-medium text-foreground tabular-nums">{pct}%</span>
        <span className="text-xs text-muted-foreground">determinate</span>
      </div>
    </div>
  );
}
