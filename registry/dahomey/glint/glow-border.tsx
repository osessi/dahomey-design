"use client";

/**
 * Glow Border, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import type { ReactNode } from "react";

// @property makes the angle animatable. Browsers without it show a static border.
const css = `
@property --glow-border-angle{syntax:"<angle>";initial-value:0deg;inherits:false}
@keyframes glow-border-spin{to{--glow-border-angle:360deg}}
`;

export interface GlowBorderProps {
  children: ReactNode;
  color?: string;
  /** Seconds per rotation. */
  speed?: number;
  /** Border width in px. */
  thickness?: number;
  radius?: number;
  background?: string;
  className?: string;
}

export function GlowBorder({
  children,
  color = "var(--brand-3)",
  speed = 4,
  thickness = 1,
  radius = 16,
  background = "var(--foreground)",
  className,
}: GlowBorderProps) {
  return (
    <div
      className={className}
      style={{
        display: "inline-block",
        padding: thickness,
        borderRadius: radius,
        background: `conic-gradient(from var(--glow-border-angle), transparent 0 65%, ${color} 85%, transparent 100%), rgba(255,255,255,.08)`,
        animation: `glow-border-spin ${speed}s linear infinite`,
      }}
    >
      <style href="glow-border" precedence="default">
        {css}
      </style>
      <div style={{ borderRadius: radius - thickness, background, height: "100%" }}>{children}</div>
    </div>
  );
}
