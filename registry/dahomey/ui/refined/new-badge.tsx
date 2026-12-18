"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { useMounted, useReducedMotionPref } from "@/components/dahomey/refined/refined-ui";
import { isStillNew } from "@/components/dahomey/refined/screens-core";

const BOX: React.CSSProperties = { width: "calc(100% - 1px)", height: "calc(100% - 1px)" };

/**
 * A « Nouveau » badge that retires itself: it shows until `until`, then renders nothing, so a
 * feature stops calling itself new without a release. A short dash runs round its hairline
 * border (an SVG stroke, nothing blurred); under prefers-reduced-motion the dash rests in a corner. The
 * date is read once mounted, so a page built ahead of time never shows a stale badge for long.
 */
export function NewBadge({
  until,
  now,
  children,
  tone = "primary",
  size = "sm",
  label,
  className,
}: {
  /** The moment the badge disappears. */
  until: Date | string | number;
  /** The current time, to test or to freeze a demo. Default: the clock. */
  now?: Date | string | number;
  /** The word shown. Default « Nouveau ». */
  children?: React.ReactNode;
  tone?: "primary" | "neutral";
  size?: "xs" | "sm";
  /** An accessible name when the word alone is not enough: « Nouvelle fonction ». */
  label?: string;
  className?: string;
}) {
  const mounted = useMounted();
  const reduced = useReducedMotionPref();
  // Before mount (and on the server) a given `now` decides; without it the badge shows.
  const show = mounted ? isStillNew(until, now ?? Date.now()) : now !== undefined ? isStillNew(until, now) : true;
  if (!show) return null;
  const ink = tone === "primary" ? "var(--primary)" : "var(--foreground)";
  return (
    <span
      aria-label={label}
      data-tone={tone}
      className={cn(
        "relative inline-flex shrink-0 items-center rounded-full font-mono leading-none font-medium tracking-[0.06em] uppercase",
        size === "xs" ? "h-[18px] px-1.5 text-[9.5px]" : "h-[22px] px-2 text-[10.5px]",
        tone === "primary" ? "text-[color-mix(in_oklab,var(--primary),var(--foreground)_30%)]" : "text-muted-foreground",
        className,
      )}
      style={{ backgroundColor: `color-mix(in oklab, ${ink} 9%, transparent)` }}
    >
      <svg aria-hidden="true" className="pointer-events-none absolute inset-0 size-full overflow-visible">
        <rect x="0.5" y="0.5" style={BOX} rx={size === "xs" ? 8.5 : 10.5} fill="none" stroke={`color-mix(in oklab, ${ink} 26%, transparent)`} strokeWidth="1" />
        <rect
          x="0.5"
          y="0.5"
          style={BOX}
          rx={size === "xs" ? 8.5 : 10.5}
          fill="none"
          stroke={ink}
          strokeWidth="1"
          strokeLinecap="round"
          pathLength={100}
          strokeDasharray="14 86"
          strokeDashoffset={reduced ? 8 : 0}
        >
          {reduced ? null : <animate attributeName="stroke-dashoffset" from="100" to="0" dur="3.2s" repeatCount="indefinite" />}
        </rect>
      </svg>
      <span className="relative">{children ?? "Nouveau"}</span>
    </span>
  );
}
