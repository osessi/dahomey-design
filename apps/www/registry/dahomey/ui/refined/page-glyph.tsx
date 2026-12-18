"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export type GlyphTone = "primary" | "brand-2" | "brand-3" | "neutral";

/** What a playable icon exposes (Dahomey's animated icons do). */
export type GlyphHandle = { start: () => void; stop: () => void };

const TONE: Record<GlyphTone, string> = {
  primary: "var(--primary)",
  "brand-2": "var(--brand-2)",
  "brand-3": "var(--brand-3)",
  neutral: "var(--foreground)",
};

/**
 * A page's glyph: its icon on a tile tinted with its section's colour, repeated wherever the
 * page speaks for itself (beside its title, at the head of its dialogs, above its empty state).
 * When it appears, four corner ticks close in on the tile and, if the icon can play (pass its
 * handle as `play`), it plays once; it plays again on hover. The tile never grows and carries no
 * glow: a tint, a hairline in the tone, the ticks. Decorative unless `label` is set.
 */
export function PageGlyph({
  icon,
  tone = "primary",
  size = 40,
  play,
  label,
  className,
}: {
  icon: React.ReactNode;
  tone?: GlyphTone;
  /** Tile size in px; the icon takes half. */
  size?: number;
  /** The icon's handle, to play its gesture on appear and on hover. */
  play?: React.RefObject<GlyphHandle | null>;
  /** Names the glyph for assistive tech; without it the glyph is decorative. */
  label?: string;
  className?: string;
}) {
  const color = TONE[tone];
  const [settled, setSettled] = React.useState(false);

  React.useEffect(() => {
    const frame = requestAnimationFrame(() => setSettled(true));
    const timer = window.setTimeout(() => play?.current?.start(), 220);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
    };
  }, [play]);

  const radius = Math.max(6, Math.round(size * 0.22));
  const tick = Math.max(4, Math.round(size * 0.16));
  const gap = settled ? -Math.max(3, Math.round(size * 0.09)) : -Math.max(6, Math.round(size * 0.22));

  return (
    <span
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      data-slot="page-glyph"
      onPointerEnter={() => play?.current?.start()}
      onPointerLeave={() => play?.current?.stop()}
      className={cn("relative inline-grid shrink-0 place-items-center", className)}
      style={{ width: size, height: size }}
    >
      <span
        className="absolute inset-0"
        style={{
          borderRadius: radius,
          backgroundColor: `color-mix(in oklab, ${color} ${tone === "neutral" ? 7 : 14}%, var(--surface-1, var(--card)))`,
          boxShadow: `inset 0 0 0 1px color-mix(in oklab, ${color} ${tone === "neutral" ? 14 : 30}%, transparent)`,
        }}
      />
      {/* Corner ticks: they start wide and close in on the tile. */}
      {(["tl", "tr", "bl", "br"] as const).map((c) => (
        <span
          key={c}
          className={cn(
            "absolute transition-[top,left,right,bottom,opacity] duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none",
            c[0] === "t" ? "border-t" : "border-b",
            c[1] === "l" ? "border-l" : "border-r",
          )}
          style={{
            width: tick,
            height: tick,
            borderColor: `color-mix(in oklab, ${color} 70%, var(--foreground))`,
            opacity: settled ? 1 : 0,
            [c[0] === "t" ? "top" : "bottom"]: gap,
            [c[1] === "l" ? "left" : "right"]: gap,
          }}
        />
      ))}
      <span
        className="relative grid place-items-center [&_svg]:size-full"
        style={{ width: Math.round(size * 0.5), height: Math.round(size * 0.5), color: `color-mix(in oklab, ${color}, var(--foreground) ${tone === "neutral" ? 0 : 18}%)` }}
      >
        {icon}
      </span>
    </span>
  );
}
