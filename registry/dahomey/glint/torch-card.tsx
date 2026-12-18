"use client";

/**
 * Torch Card, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import type { PointerEvent, ReactNode } from "react";

export interface TorchCardProps {
  children: ReactNode;
  spotlightColor?: string;
  /** Spotlight diameter in px. */
  size?: number;
  className?: string;
}

export function TorchCard({
  children,
  spotlightColor = "color-mix(in srgb, var(--brand-3) 18%, transparent)",
  size = 400,
  className,
}: TorchCardProps) {
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--spot-x", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--spot-y", `${e.clientY - r.top}px`);
  };

  return (
    <div
      onPointerMove={onMove}
      className={`group relative overflow-hidden rounded-2xl border border-border bg-card p-8 ${className ?? ""}`}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background: `radial-gradient(${size / 2}px circle at var(--spot-x) var(--spot-y), ${spotlightColor}, transparent 80%)`,
        }}
      />
      <div className="relative">{children}</div>
    </div>
  );
}
