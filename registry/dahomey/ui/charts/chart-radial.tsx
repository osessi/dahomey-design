/*
 * Radial chart: concentric progress rings, one per row, each against its own track, from the
 * outside in, with a legend of values. Good for goals (« 82 % of the target »).
 */
"use client";

import { arc as d3arc } from "d3-shape";
import * as React from "react";
import { cn } from "@/lib/utils";
import { type ValueFormat, formatPercent, formatValue, ink, seriesColor } from "./chart-core";
import { ChartFrame, PlotSurface, Swatch, useEntrance, useProgress, useWidth } from "./chart-frame";

export type RadialDatum = { label: string; value: number; color?: string };

export type RadialChartProps = {
  data: RadialDatum[];
  label: string;
  summary?: string;
  /** Value of a full ring. Default: the largest value. */
  max?: number;
  format?: ValueFormat;
  /** Ring set diameter in px. Default 200. */
  size?: number;
  /** Content in the middle (a figure, an icon). */
  center?: React.ReactNode;
  /** Legend beside (from 440 px wide) or below. Default "auto". */
  legend?: "auto" | "below" | false;
  locale?: string;
  className?: string;
};

export function RadialChart({ data, label, summary, max, format, size = 200, center, legend = "auto", locale = "fr-FR", className }: RadialChartProps) {
  const fr = locale.startsWith("fr");
  const [box, width] = useWidth<HTMLDivElement>();
  const entrance = useEntrance(box);
  const [active, setActive] = React.useState<number | null>(null);
  const t = useProgress(entrance, 1.1);

  const full = max ?? Math.max(1, ...data.map((d) => d.value));
  const colors = data.map((d, i) => seriesColor(i, d.color));
  const side = legend === "auto" && width >= 440;
  const diameter = Math.max(120, Math.min(size, side ? width * 0.48 : width));
  const r = diameter / 2;
  const n = Math.max(1, data.length);
  const gap = Math.max(3, r * 0.05);
  const ring = Math.min(14, (r * 0.62 - gap * (n - 1)) / n);
  const arcGen = d3arc<{ innerRadius: number; outerRadius: number; startAngle: number; endAngle: number }>().cornerRadius(ring / 2);

  const ratio = (v: number) => Math.max(0, Math.min(1, v / full));
  const autoSummary =
    summary ?? data.map((d) => `${d.label} ${formatValue(d.value, format)}${max !== undefined ? ` (${formatPercent(ratio(d.value), 0, locale)})` : ""}`).join(", ") + ".";
  const table = {
    head: [fr ? "Élément" : "Item", fr ? "Valeur" : "Value", ...(max !== undefined ? [fr ? "Part de l'objectif" : "Share of goal"] : [])],
    rows: data.map((d) => [d.label, formatValue(d.value, format), ...(max !== undefined ? [formatPercent(ratio(d.value), 0, locale)] : [])]),
  };

  return (
    <ChartFrame label={label} summary={autoSummary} table={table} className={className}>
      <div ref={box} className={cn("flex w-full items-center gap-6", side ? "flex-row" : "flex-col")}>
        {width > 0 && (
          <PlotSurface
            label={label}
            count={data.length}
            active={active}
            onActiveChange={setActive}
            keys="both"
            announce={active !== null ? `${data[active].label} : ${formatValue(data[active].value, format)}` : ""}
            className="shrink-0 rounded-full"
            style={{ width: diameter, height: diameter }}
          >
            <svg aria-hidden="true" width={diameter} height={diameter} viewBox={`${-r} ${-r} ${diameter} ${diameter}`} className="block">
              {data.map((d, i) => {
                const outer = r - i * (ring + gap);
                const inner = outer - ring;
                const end = Math.PI * 2 * ratio(d.value) * t;
                return (
                  <g
                    key={d.label}
                    opacity={active !== null && active !== i ? 0.35 : 1}
                    className="transition-opacity duration-200 motion-reduce:transition-none"
                    onPointerEnter={() => setActive(i)}
                  >
                    <circle r={(outer + inner) / 2} fill="none" stroke={ink(7)} strokeWidth={ring} />
                    {end > 0.001 && <path d={arcGen({ innerRadius: inner, outerRadius: outer, startAngle: 0, endAngle: end }) ?? ""} fill={colors[i]} />}
                  </g>
                );
              })}
            </svg>
            {center && <div className="pointer-events-none absolute inset-0 flex items-center justify-center text-center">{center}</div>}
          </PlotSurface>
        )}
        {legend !== false && (
          <ul aria-hidden="true" className={cn("grid min-w-0 gap-0.5 text-[13px]", side ? "flex-1" : "w-full")}>
            {data.map((d, i) => (
              <li
                key={d.label}
                onPointerEnter={() => setActive(i)}
                onPointerLeave={() => setActive(null)}
                className={cn(
                  "flex h-8 items-center gap-2.5 rounded-md px-2 transition-[opacity,background-color] duration-200 motion-reduce:transition-none",
                  active === i && "bg-[color-mix(in_srgb,var(--foreground)_5%,transparent)]",
                  active !== null && active !== i && "opacity-50",
                )}
              >
                <Swatch color={colors[i]} />
                <span className="min-w-0 flex-1 truncate">{d.label}</span>
                <span className="font-mono text-[12px] tabular-nums">{formatValue(d.value, format)}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </ChartFrame>
  );
}
