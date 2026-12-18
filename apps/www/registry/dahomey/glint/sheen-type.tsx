"use client";

/**
 * Sheen Type, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

const css = `@keyframes sheen-type{from{background-position:150% 0}to{background-position:-50% 0}}`;

export interface SheenTypeProps {
  text: string;
  /** Seconds per sweep. */
  speed?: number;
  color?: string;
  shineColor?: string;
  className?: string;
}

export function SheenType({
  text,
  speed = 3,
  color = "var(--muted-foreground)",
  shineColor = "var(--background)",
  className,
}: SheenTypeProps) {
  return (
    <>
      <style href="sheen-type" precedence="default">
        {css}
      </style>
      <span
        className={className}
        style={{
          display: "inline-block",
          color: "transparent",
          backgroundImage: `linear-gradient(110deg, ${color} 40%, ${shineColor} 50%, ${color} 60%)`,
          backgroundSize: "200% 100%",
          WebkitBackgroundClip: "text",
          backgroundClip: "text",
          animation: `sheen-type ${speed}s linear infinite`,
        }}
      >
        {text}
      </span>
    </>
  );
}
