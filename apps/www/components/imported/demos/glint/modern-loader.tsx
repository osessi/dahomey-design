"use client";

/**
 * Modern Loader demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ModernLoader } from "@/registry/dahomey/glint/modern-loader";

export default function Demo(p: Record<string, unknown>) {
  return (
    <div className="flex flex-col items-center gap-10">
      <ModernLoader {...p} />
      <div className="flex items-center gap-8">
        <ModernLoader size={40} thickness={4} colors={["var(--brand-3)", "var(--brand-3)"]} />
        <ModernLoader size={56} thickness={5} colors={["var(--primary)", "var(--primary)", "var(--destructive)"]} speed={0.7} />
        <ModernLoader size={40} thickness={4} colors={["var(--brand-2)", "var(--primary)"]} speed={1.4} />
      </div>
    </div>
  );
}
