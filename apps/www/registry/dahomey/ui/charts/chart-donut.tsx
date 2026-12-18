/*
 * Donut chart: shares of a whole as a thin ring of rounded, spaced segments, the total (or the
 * picked segment) in the middle, and a legend with values and percentages that add up to 100.
 */
"use client";

import { arc as d3arc, pie as d3pie } from "d3-shape";
import * as React from "react";
import { cn } from "@/lib/utils";
import { type ValueFormat, formatValue, ink, percentages, seriesColor } from "./chart-core";
import { ChartFrame, PlotSurface, Swatch, useEntrance, useProgress, useWidth } from "./chart-frame";

export type DonutDatum = { label: string; value: number; color?: string };

export type DonutChartProps = {
  data: DonutDatum[];
  /** Accessible name of the chart. */
  label: string;
  /** Text summary for screen readers. Default: written from the data. */
  summary?: string;
  format?: ValueFormat;
  /** Word under the total in the middle. Default « Total ». */
  totalLabel?: string;
  /** Ring diameter in px (it shrinks to fit). Default 200. */
  size?: number;
  /** Ring thickness as a share of the radius. Default 0.2. */
  thickness?: number;
  /** Legend beside the ring (from 480 px wide), below it, or none. Default "auto". */
  legend?: "auto" | "below" | false;
  locale?: string;
  className?: string;
};

export function DonutChart({
  data,
  label,
  summary,
  format,
  totalLabel,
  size = 200,
  thickness = 0.2,
  legend = "auto",
  locale = "fr-FR",
  className,
}: DonutChartProps) {
  const fr = locale.startsWith("fr");
  const [box, width] = useWidth<HTMLDivElement>();
  const entrance = useEntrance(box);
  const [active, setActive] = React.useState<number | null>(null);
  const t = useProgress(entrance, 1);

  const total = data.reduce((sum, d) => sum + Math.max(0, d.value), 0);
  const pcts = percentages(data.map((d) => d.value));
  const colors = data.map((d, i) => seriesColor(i, d.color));
  const side = legend === "auto" && width >= 480;
  const diameter = Math.max(120, Math.min(size, side ? width * 0.5 : width));
  const r = diameter / 2;
  const inner = r * (1 - thickness);
  const arcs = d3pie<DonutDatum>()
    .value((d) => Math.max(0, d.value))
    .sort(null)
    .startAngle(0)
    .endAngle(Math.PI * 2 * t)
    .padAngle(data.length > 1 ? 0.018 : 0)(data);
  const arcGen = d3arc<{ startAngle: number; endAngle: number; padAngle: number; innerRadius: number; outerRadius: number }>().cornerRadius(Math.min(4, (r - inner) / 3));

  const centerValue = active !== null ? formatValue(data[active].value, format) : formatValue(total, format);
  const centerLabel = active !== null ? data[active].label : (totalLabel ?? (fr ? "Total" : "Total"));
  const autoSummary =
    summary ??
    (data.length
      ? `${fr ? "Total" : "Total"} ${formatValue(total, format)}. ${data.map((d, i) => `${d.label} ${formatValue(d.value, format)} (${pcts[i]} %)`).join(", ")}.`
      : fr
        ? "Aucune donnée."
        : "No data.");
  const table = {
    head: [fr ? "Segment" : "Segment", fr ? "Valeur" : "Value", fr ? "Part" : "Share"],
    rows: data.map((d, i) => [d.label, formatValue(d.value, format), `${pcts[i]} %`]),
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
            announce={active !== null ? `${data[active].label} : ${formatValue(data[active].value, format)}, ${pcts[active]} %` : ""}
            className="shrink-0 rounded-full"
            style={{ width: diameter, height: diameter }}
          >
            <svg aria-hidden="true" width={diameter} height={diameter} viewBox={`${-r} ${-r} ${diameter} ${diameter}`} className="block">
              <circle r={(r - 2 + inner) / 2} fill="none" stroke={ink(5)} strokeWidth={r - 2 - inner} />
              {arcs.map((a, i) => {
                const on = active === i;
                return (
                  <path
                    key={i}
                    d={arcGen({ ...a, innerRadius: on ? inner - 2 : inner, outerRadius: on ? r : r - 2 }) ?? ""}
                    fill={colors[i]}
                    opacity={active !== null && !on ? 0.35 : 1}
                    className="transition-opacity duration-200 motion-reduce:transition-none"
                    onPointerEnter={() => setActive(i)}
                  />
                );
              })}
            </svg>
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="font-semibold tracking-[-0.03em] tabular-nums" style={{ fontSize: Math.max(16, Math.round(diameter * 0.12)) }}>
                {centerValue}
              </span>
              <span className="mt-0.5 max-w-[60%] truncate text-[12px] text-muted-foreground">{centerLabel}</span>
            </div>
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
                <span className="w-10 text-right font-mono text-[12px] text-muted-foreground tabular-nums">{pcts[i]} %</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </ChartFrame>
  );
}
