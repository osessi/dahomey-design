/*
 * Progress ring: one value in a ring, with the percentage (or your own content) in the
 * middle. A progressbar for assistive technology; it fills in once in view.
 * Behaviour after the Wema progress ring (itself after Magic UI's circular progress, MIT).
 */
"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { formatPercent, ink, seriesColor } from "./chart-core";
import { useEntrance } from "./chart-frame";

export type ProgressRingProps = {
  value: number;
  /** Value of a full ring. Default 100. */
  max?: number;
  /** Accessible name (« Profil complété »). */
  label: string;
  /** Diameter in px. Default 72. */
  size?: number;
  /** Stroke width in px. Default 7. */
  thickness?: number;
  /** Any CSS colour. Default the theme's primary colour. */
  color?: string;
  /** Text read instead of the percentage (« 12 leçons sur 20 »). */
  valueText?: string;
  /** Content in the middle. Default the percentage; null for a bare ring. */
  children?: React.ReactNode;
  locale?: string;
  className?: string;
};

export function ProgressRing({ value, max = 100, label, size = 72, thickness = 7, color, valueText, children, locale = "fr-FR", className }: ProgressRingProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const entrance = useEntrance(ref);
  const safeMax = max > 0 ? max : 1;
  const clamped = Math.min(Math.max(value, 0), safeMax);
  const ratio = clamped / safeMax;
  const r = (size - thickness) / 2;
  const c = 2 * Math.PI * r;
  const shown = formatPercent(ratio, 0, locale);
  return (
    <div
      ref={ref}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={safeMax}
      aria-valuenow={clamped}
      aria-valuetext={valueText ?? shown}
      data-slot="progress-ring"
      className={cn("relative inline-grid shrink-0 place-items-center", className)}
      style={{ width: size, height: size }}
    >
      <svg aria-hidden="true" width={size} height={size} className="absolute inset-0 -rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={ink(8)} strokeWidth={thickness} />
        {ratio > 0 && (
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke={seriesColor(0, color)}
            strokeWidth={thickness}
            strokeLinecap="round"
            strokeDasharray={c}
            strokeDashoffset={entrance.shown ? c * (1 - ratio) : c}
            style={{ transition: entrance.animate ? "stroke-dashoffset 1000ms cubic-bezier(0.22,1,0.36,1)" : undefined }}
          />
        )}
      </svg>
      <span aria-hidden="true" className="relative font-semibold tracking-[-0.02em] tabular-nums" style={{ fontSize: Math.max(11, Math.round(size * 0.2)) }}>
        {children === undefined ? shown : children}
      </span>
    </div>
  );
}
