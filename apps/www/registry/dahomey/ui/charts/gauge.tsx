/*
 * Gauge: a score on a 240° arc. The track is cut into bands at the thresholds, the value arc
 * runs in the theme colour, a marker sits at the value and the figure reads in the middle.
 * A meter for assistive technology; the arc sweeps in once in view.
 */
"use client";

import { arc as d3arc } from "d3-shape";
import * as React from "react";
import { cn } from "@/lib/utils";
import { type ValueFormat, formatValue, ink, seriesColor } from "./chart-core";
import { useEntrance, useProgress, useWidth } from "./chart-frame";

export type GaugeBand = { to: number; label: string };

export type GaugeProps = {
  value: number;
  min?: number;
  max?: number;
  /** Accessible name (« Score de santé »). */
  label: string;
  /** Threshold bands, in order (to = upper bound). The band of the value is named below the figure. */
  bands?: GaugeBand[];
  format?: ValueFormat;
  /** Text under the figure. Default: the band of the value. */
  caption?: string;
  /** Any CSS colour for the value arc. Default the theme's primary colour. */
  color?: string;
  /** Width in px (it shrinks to fit). Default 240. */
  size?: number;
  className?: string;
};

const SPAN = (240 * Math.PI) / 180;
const START = -SPAN / 2;

export function Gauge({ value, min = 0, max = 100, label, bands = [], format, caption, color, size = 240, className }: GaugeProps) {
  const [box, width] = useWidth<HTMLDivElement>();
  const entrance = useEntrance(box);
  const t = useProgress(entrance, 1.2);

  const range = max - min || 1;
  const clamped = Math.min(max, Math.max(min, value));
  const ratio = (clamped - min) / range;
  const w = Math.max(140, Math.min(size, width || size));
  const r = w / 2;
  const thick = Math.max(8, r * 0.11);
  const h = Math.round(r + r * Math.cos(SPAN / 2) * -1 + 4) + Math.round(thick / 2);
  const toAngle = (v: number) => START + ((v - min) / range) * SPAN;
  const arc = d3arc<{ startAngle: number; endAngle: number }>().innerRadius(r - thick).outerRadius(r).cornerRadius(thick / 2);

  // The track, cut at the thresholds with a small gap.
  const cuts = [min, ...bands.map((b) => Math.min(max, Math.max(min, b.to))).filter((v) => v > min && v < max), max];
  const gap = 0.025;
  const band = bands.find((b) => clamped <= b.to) ?? bands[bands.length - 1];
  const stroke = seriesColor(0, color);
  const end = START + ratio * SPAN * t;
  const marker = [Math.sin(end) * (r - thick / 2), -Math.cos(end) * (r - thick / 2)];
  const shownValue = formatValue(entrance.animate && t < 1 ? Math.round(min + (clamped - min) * t) : clamped, format);
  const finalText = `${formatValue(clamped, format)}${band ? `, ${band.label}` : ""}`;

  return (
    <div ref={box} className={cn("flex w-full justify-center", className)}>
      <div
        role="meter"
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={clamped}
        aria-valuetext={finalText}
        data-slot="gauge"
        className="relative"
        style={{ width: w, height: h }}
      >
        {width > 0 && (
          <svg aria-hidden="true" width={w} height={h} viewBox={`${-r} ${-r} ${w} ${h}`} className="block overflow-visible">
            {cuts.slice(0, -1).map((from, i) => {
              const to = cuts[i + 1];
              const a0 = toAngle(from) + (i ? gap / 2 : 0);
              const a1 = toAngle(to) - (i < cuts.length - 2 ? gap / 2 : 0);
              return <path key={from} d={arc({ startAngle: a0, endAngle: a1 }) ?? ""} fill={ink(7 + i * 3)} />;
            })}
            {ratio * t > 0.002 && <path d={arc({ startAngle: START, endAngle: end }) ?? ""} fill={stroke} />}
            {ratio * t > 0.002 && <circle cx={marker[0]} cy={marker[1]} r={thick / 2 + 3} fill="var(--chart-surface, var(--card, var(--background)))" />}
            {ratio * t > 0.002 && <circle cx={marker[0]} cy={marker[1]} r={thick / 2 - 1} fill={stroke} />}
          </svg>
        )}
        <div aria-hidden="true" className="absolute inset-x-0 flex flex-col items-center text-center" style={{ top: r * 0.52 }}>
          <span className="leading-none font-semibold tracking-[-0.035em] tabular-nums" style={{ fontSize: Math.round(r * 0.36) }}>
            {shownValue}
          </span>
          {(caption ?? band?.label) && <span className="mt-1.5 text-[12.5px] text-muted-foreground">{caption ?? band?.label}</span>}
        </div>
        <span aria-hidden="true" className="absolute bottom-0 font-mono text-[11px] text-muted-foreground tabular-nums" style={{ left: r - Math.sin(SPAN / 2) * (r - thick / 2) - 10 }}>
          {formatValue(min, format)}
        </span>
        <span aria-hidden="true" className="absolute bottom-0 font-mono text-[11px] text-muted-foreground tabular-nums" style={{ right: r - Math.sin(SPAN / 2) * (r - thick / 2) - 14 }}>
          {formatValue(max, format)}
        </span>
      </div>
    </div>
  );
}
