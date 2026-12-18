/*
 * Radar chart: several dimensions on spokes, one flat polygon per series over a hairline web.
 * The pointer or the arrow keys walk the spokes, with a tooltip of every series on that spoke.
 */
"use client";

import * as React from "react";
import { type Datum, type Series, type ValueFormat, formatCompact, formatValue, ink, niceScale, seriesColor, seriesValues, valueOf } from "./chart-core";
import { ChartFrame, ChartLegend, ChartTooltip, PlotSurface, TICK, useEntrance, useProgress, useWidth } from "./chart-frame";

export type RadarChartProps = {
  /** One row per spoke. */
  data: Datum[];
  /** Key of the spoke name in each row. */
  x: string;
  series: Series[];
  label: string;
  summary?: string;
  xLabel?: string;
  format?: ValueFormat;
  /** Value at the rim. Default: rounded up from the data. */
  max?: number;
  /** Chart height in px. Default 300. */
  height?: number;
  legend?: boolean;
  className?: string;
};

export function RadarChart({ data, x, series, label, summary, xLabel = x, format, max, height = 300, legend = series.length > 1, className }: RadarChartProps) {
  const [box, width] = useWidth<HTMLDivElement>();
  const entrance = useEntrance(box);
  const [active, setActive] = React.useState<number | null>(null);
  const [focusSeries, setFocusSeries] = React.useState<number | null>(null);
  const t = useProgress(entrance, 0.9);

  const n = data.length;
  const scale = niceScale(max !== undefined ? [max] : seriesValues(data, series), 4);
  const rim = max ?? scale.domain[1];
  const rings = scale.ticks.filter((v) => v > 0 && v <= rim);
  const colors = series.map((s, i) => seriesColor(i, s.color));
  const cx = width / 2;
  const cy = height / 2;
  const R = Math.max(40, Math.min(width / 2 - 64, height / 2 - 28));
  const angle = (i: number) => -Math.PI / 2 + (i * 2 * Math.PI) / Math.max(1, n);
  const point = (i: number, v: number) => [cx + Math.cos(angle(i)) * R * (v / rim), cy + Math.sin(angle(i)) * R * (v / rim)] as const;
  const poly = (fn: (i: number) => number) => data.map((_, i) => point(i, fn(i)).join(",")).join(" ");

  const pick = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const a = Math.atan2(e.clientY - rect.top - cy, e.clientX - rect.left - cx);
    const step = (2 * Math.PI) / Math.max(1, n);
    setActive((((Math.round((a + Math.PI / 2) / step) % n) + n) % n) as number);
  };

  const rowsAt = (i: number) => series.map((s, k) => ({ label: s.label, color: colors[k], value: valueOf(data[i], s.key) === null ? "—" : formatValue(valueOf(data[i], s.key)!, format) }));
  const autoSummary =
    summary ??
    series
      .map((s) => {
        const vals = data.map((d) => ({ x: String(d[x] ?? ""), v: valueOf(d, s.key) ?? 0 }));
        const top = vals.reduce((a, b) => (b.v > a.v ? b : a), vals[0] ?? { x: "", v: 0 });
        const low = vals.reduce((a, b) => (b.v < a.v ? b : a), vals[0] ?? { x: "", v: 0 });
        return `${s.label} : le plus haut ${top.x} (${formatValue(top.v, format)}), le plus bas ${low.x} (${formatValue(low.v, format)})`;
      })
      .join(" ; ") + ".";
  const table = { head: [xLabel, ...series.map((s) => s.label)], rows: data.map((d) => [String(d[x] ?? ""), ...series.map((s) => (valueOf(d, s.key) === null ? "—" : formatValue(valueOf(d, s.key)!, format)))]) };
  const tip = active !== null ? point(active, rim) : null;

  return (
    <ChartFrame label={label} summary={autoSummary} table={table} className={className}>
      {legend && <ChartLegend className="mb-2" items={series.map((s, i) => ({ label: s.label, color: colors[i] }))} active={focusSeries} onHover={setFocusSeries} />}
      <div ref={box} className="relative w-full" style={{ height }}>
        {width > 0 && n > 2 && (
          <PlotSurface
            label={label}
            count={n}
            active={active}
            onActiveChange={setActive}
            keys="both"
            announce={active !== null ? `${String(data[active][x] ?? "")} : ${rowsAt(active).map((r) => `${r.label} ${r.value}`).join(", ")}` : ""}
            className="absolute inset-0"
            onPointerMove={pick}
            onPointerDown={pick}
          >
            <svg aria-hidden="true" width={width} height={height} className="block overflow-visible">
              {rings.map((v) => (
                <polygon key={v} points={poly(() => v)} fill="none" stroke={ink(v === rim ? 14 : 8)} />
              ))}
              {data.map((_, i) => {
                const [px, py] = point(i, rim);
                return <line key={i} x1={cx} y1={cy} x2={px} y2={py} stroke={active === i ? ink(30) : ink(8)} />;
              })}
              {rings.slice(0, -1).map((v) => (
                <text key={v} x={cx + 4} y={point(0, v)[1]} dy="-0.3em" {...TICK} fontSize={10} fillOpacity={0.8}>
                  {formatCompact(v, format)}
                </text>
              ))}
              {series.map((s, k) => (
                <g key={s.key} opacity={focusSeries !== null && focusSeries !== k ? 0.25 : 1} className="transition-opacity duration-200 motion-reduce:transition-none">
                  <polygon
                    points={poly((i) => (valueOf(data[i], s.key) ?? 0) * t)}
                    fill={colors[k]}
                    fillOpacity={series.length > 1 ? 0.12 : 0.16}
                    stroke={colors[k]}
                    strokeWidth={1.75}
                    strokeLinejoin="round"
                  />
                  {active !== null && (
                    <circle
                      cx={point(active, (valueOf(data[active], s.key) ?? 0) * t)[0]}
                      cy={point(active, (valueOf(data[active], s.key) ?? 0) * t)[1]}
                      r={4}
                      fill={colors[k]}
                      stroke="var(--chart-surface, var(--card, var(--background)))"
                      strokeWidth={2}
                    />
                  )}
                </g>
              ))}
              {data.map((d, i) => {
                const a = angle(i);
                const [lx, ly] = [cx + Math.cos(a) * (R + 14), cy + Math.sin(a) * (R + 14)];
                const anchor = Math.abs(Math.cos(a)) < 0.2 ? "middle" : Math.cos(a) > 0 ? "start" : "end";
                return (
                  <text key={i} x={lx} y={ly} dy={Math.sin(a) > 0.5 ? "0.9em" : Math.sin(a) < -0.5 ? "-0.2em" : "0.34em"} textAnchor={anchor} {...TICK} fontSize={11.5} fill={active === i ? "var(--foreground)" : TICK.fill}>
                    {String(d[x] ?? "")}
                  </text>
                );
              })}
            </svg>
            {tip && active !== null && <ChartTooltip x={tip[0]} y={Math.max(0, tip[1] - 8)} width={width} title={String(data[active][x] ?? "")} rows={rowsAt(active)} />}
          </PlotSurface>
        )}
      </div>
    </ChartFrame>
  );
}
