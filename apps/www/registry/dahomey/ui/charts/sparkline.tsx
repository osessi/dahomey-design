/*
 * Sparkline: a word-sized trend for a tile or a table row. A line with an optional flat area
 * and a dot on the last value; it fills its box (size it with className) and draws itself in.
 */
"use client";

import { area as d3area, curveMonotoneX, line as d3line } from "d3-shape";
import * as React from "react";
import { cn } from "@/lib/utils";
import { seriesColor } from "./chart-core";
import { useEntrance, useProgress, useWidth } from "./chart-frame";

export type SparklineProps = {
  /** Values in time order (two or more). */
  values: number[];
  /** Accessible text (« Visites : de 1 200 à 1 840 en 30 jours »). Without it the sparkline is decorative. */
  label?: string;
  /** Any CSS colour. Default the theme's primary colour. */
  color?: string;
  /** Flat area under the line. Default true. */
  area?: boolean;
  /** Dot on the last value. Default true. */
  dot?: boolean;
  /** Draw a dashed baseline at the first value, to read the change at a glance. */
  baseline?: boolean;
  className?: string;
};

export function Sparkline({ values, label, color, area = true, dot = true, baseline = false, className }: SparklineProps) {
  const [box, width] = useWidth<HTMLDivElement>();
  const [height, setHeight] = React.useState(0);
  const entrance = useEntrance(box);
  const progress = useProgress(entrance, 0.8);
  const clip = React.useId().replace(/:/g, "");
  React.useLayoutEffect(() => {
    if (box.current) setHeight(Math.round(box.current.getBoundingClientRect().height));
  }, [box, width]);

  const stroke = seriesColor(0, color);
  const ok = values.length > 1 && width > 0 && height > 0;
  let line = "";
  let fill = "";
  let last: [number, number] = [0, 0];
  let firstY = 0;
  if (ok) {
    const min = Math.min(...values);
    const max = Math.max(...values);
    const span = max - min || 1;
    const pad = 3;
    const px = (i: number) => pad + (i / (values.length - 1)) * (width - pad * 2);
    const py = (v: number) => pad + (1 - (v - min) / span) * (height - pad * 2);
    const idx = values.map((_, i) => i);
    line = d3line<number>().x(px).y((i) => py(values[i])).curve(curveMonotoneX)(idx) ?? "";
    fill = d3area<number>().x(px).y0(height).y1((i) => py(values[i])).curve(curveMonotoneX)(idx) ?? "";
    last = [px(values.length - 1), py(values[values.length - 1])];
    firstY = py(values[0]);
  }

  return (
    <div
      ref={box}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      data-slot="sparkline"
      className={cn("relative h-8 w-24 shrink-0", className)}
    >
      {ok && (
        <svg aria-hidden="true" width={width} height={height} className="absolute inset-0 overflow-visible">
          <defs>
            <clipPath id={clip}>
              <rect x={-4} y={-4} height={height + 8} width={(width + 8) * progress} />
            </clipPath>
          </defs>
          {baseline && <line x1={0} x2={width} y1={firstY} y2={firstY} stroke="color-mix(in srgb, var(--foreground) 22%, transparent)" strokeDasharray="2 3" />}
          <g clipPath={`url(#${clip})`}>
            {area && <path d={fill} fill={stroke} fillOpacity={0.12} />}
            <path d={line} fill="none" stroke={stroke} strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" />
          </g>
          {dot && (
            <circle
              cx={last[0]}
              cy={last[1]}
              r={2.75}
              fill={stroke}
              stroke="var(--chart-surface, var(--card, var(--background)))"
              strokeWidth={1.5}
              style={{ opacity: entrance.shown ? 1 : 0, transition: entrance.animate ? "opacity 300ms 650ms" : undefined }}
            />
          )}
        </svg>
      )}
    </div>
  );
}
