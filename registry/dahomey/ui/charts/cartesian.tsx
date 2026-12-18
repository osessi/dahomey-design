/*
 * The cartesian engine behind the area, line and bar charts: measured width, value scale with
 * rounded ticks, hairline grid, thinned x labels, crosshair or band highlight, tooltip,
 * keyboard walk and entrance. Flat fills only, colours from the theme.
 */
"use client";

import { area as d3area, curveLinear, curveMonotoneX, curveStepAfter, line as d3line } from "d3-shape";
import * as React from "react";
import { cn } from "@/lib/utils";
import {
  type Datum,
  type Series,
  type ValueFormat,
  describeSeries,
  formatCompact,
  formatValue,
  ink,
  nearestIndex,
  niceScale,
  seriesColor,
  seriesValues,
  stackExtent,
  stackSeries,
  thinTicks,
  tint,
  valueOf,
} from "./chart-core";
import { ChartFrame, ChartLegend, ChartTooltip, PlotSurface, TICK, useEntrance, useProgress, useWidth } from "./chart-frame";

export type CartesianKind = "area" | "line" | "bar";

export type ReferenceLine = { value: number; label?: string };

export type CartesianChartProps = {
  /** Rows of data, in x order. */
  data: Datum[];
  /** Key of the x value (a category or a date label) in each row. */
  x: string;
  /** The series to draw, by key. */
  series: Series[];
  /** Accessible name of the chart. */
  label: string;
  /** Text summary for screen readers. Default: written from the data. */
  summary?: string;
  /** Heading of the x column in the hidden data table. Default: `x`. */
  xLabel?: string;
  /** Format of the values (tooltip, table; short form on the axis). fr-FR by default. */
  format?: ValueFormat;
  /** Format of the x labels on the axis and in the tooltip title. */
  formatX?: (value: string, index: number) => string;
  /** Stack the series (bars and areas). */
  stacked?: boolean;
  /** Plot height in px, without the legend. Default 240. */
  height?: number;
  /** Legend above the plot. Default: from two series. */
  legend?: boolean;
  /** Value axis labels. Default true. */
  yAxis?: boolean;
  /** Curve of lines and areas. Default "monotone". */
  curve?: "monotone" | "linear" | "step";
  /** A dashed horizontal line at a value: a goal, a threshold. */
  reference?: ReferenceLine;
  /** Draw a dot on every point (lines). */
  dots?: boolean;
  className?: string;
};

const CURVES = { monotone: curveMonotoneX, linear: curveLinear, step: curveStepAfter } as const;
const M = { top: 10, right: 6, bottom: 26 } as const;

export function CartesianChart({ kind, ...props }: CartesianChartProps & { kind: CartesianKind }) {
  const {
    data,
    x,
    series,
    label,
    summary,
    xLabel = x,
    format,
    formatX = (v) => v,
    stacked = false,
    height = 240,
    legend = series.length > 1,
    yAxis = true,
    curve = "monotone",
    reference,
    dots = false,
    className,
  } = props;
  const [box, width] = useWidth<HTMLDivElement>();
  const entrance = useEntrance(box);
  const progress = useProgress(entrance);
  const clipId = React.useId().replace(/:/g, "");
  const [active, setActive] = React.useState<number | null>(null);
  const [focusSeries, setFocusSeries] = React.useState<number | null>(null);

  const colors = series.map((s, i) => seriesColor(i, s.color));
  const stacks = React.useMemo(() => (stacked ? stackSeries(data, series) : null), [stacked, data, series]);
  const scale = React.useMemo(() => {
    const values = stacks ? stackExtent(stacks) : seriesValues(data, series);
    if (reference) values.push(reference.value);
    return niceScale(values, height < 180 ? 3 : 4);
  }, [stacks, data, series, reference, height]);

  const tickText = scale.ticks.map((t) => formatCompact(t, format));
  const left = yAxis ? Math.ceil(Math.max(...tickText.map((t) => t.length)) * 6.4) + 12 : 4;
  const innerW = Math.max(0, width - left - M.right);
  const innerH = Math.max(0, height - M.top - M.bottom);
  const [d0, d1] = scale.domain;
  const y = (v: number) => M.top + innerH - ((v - d0) / (d1 - d0)) * innerH;
  const base = y(Math.max(d0, Math.min(d1, 0)));

  // x positions: points spread edge to edge for lines and areas, bands for bars.
  const n = data.length;
  const band = kind === "bar" ? innerW / Math.max(1, n) : 0;
  const xs = data.map((_, i) => (kind === "bar" ? left + band * (i + 0.5) : left + (n > 1 ? (innerW * i) / (n - 1) : innerW / 2)));
  const shownTicks = thinTicks(n, innerW, Math.max(36, Math.max(...data.map((d, i) => formatX(String(d[x] ?? ""), i).length)) * 6.7 + 26));

  const pick = (clientX: number, target: HTMLElement) => {
    const rect = target.getBoundingClientRect();
    setActive(nearestIndex(xs, clientX - rect.left));
  };

  const fullSummary = summary ?? describeSeries(data, x, series, format);
  const table = {
    head: [xLabel, ...series.map((s) => s.label)],
    rows: data.map((d) => [String(d[x] ?? ""), ...series.map((s) => (valueOf(d, s.key) === null ? "—" : formatValue(valueOf(d, s.key)!, format)))]),
  };
  const rowsAt = (i: number) =>
    series.map((s, k) => {
      const v = valueOf(data[i], s.key);
      return { label: s.label, color: colors[k], dashed: s.dashed, value: v === null ? "—" : formatValue(v, format) };
    });
  const announce =
    active !== null ? `${formatX(String(data[active]?.[x] ?? ""), active)} : ${rowsAt(active).map((r) => `${r.label} ${r.value}`).join(", ")}` : "";
  const total = active !== null && stacked && series.length > 1 ? series.reduce((sum, s) => sum + (valueOf(data[active], s.key) ?? 0), 0) : null;

  const curveFn = CURVES[curve];

  return (
    <ChartFrame label={label} summary={fullSummary} table={table} className={className}>
      {legend && (
        <ChartLegend
          className="mb-3"
          items={series.map((s, i) => ({ label: s.label, color: colors[i], dashed: s.dashed }))}
          active={focusSeries}
          onHover={setFocusSeries}
        />
      )}
      <div ref={box} style={{ height }} className="relative w-full">
        {width > 0 && (
          <PlotSurface
            label={label}
            count={n}
            active={active}
            onActiveChange={setActive}
            announce={announce}
            className="absolute inset-0"
            onPointerMove={(e) => pick(e.clientX, e.currentTarget)}
            onPointerDown={(e) => pick(e.clientX, e.currentTarget)}
          >
            <svg aria-hidden="true" width={width} height={height} className="block overflow-visible">
              <defs>
                <clipPath id={`${clipId}-r`}>
                  <rect x={0} y={-8} height={height + 16} width={width * progress} />
                </clipPath>
              </defs>

              {/* Grid and value axis */}
              {scale.ticks.map((t, i) => (
                <g key={t}>
                  <line x1={left} x2={left + innerW} y1={y(t)} y2={y(t)} stroke={ink(t === 0 ? 16 : 7)} shapeRendering="crispEdges" />
                  {yAxis && (
                    <text x={left - 10} y={y(t)} dy="0.34em" textAnchor="end" {...TICK}>
                      {tickText[i]}
                    </text>
                  )}
                </g>
              ))}

              {/* Band highlight behind bars */}
              {kind === "bar" && active !== null && (
                <rect x={xs[active] - band / 2} y={M.top} width={band} height={innerH} rx={4} fill={ink(4.5)} />
              )}

              {kind === "bar" ? (
                <Bars
                  data={data}
                  series={series}
                  colors={colors}
                  stacks={stacks}
                  xs={xs}
                  band={band}
                  y={y}
                  base={base}
                  active={active}
                  focusSeries={focusSeries}
                  shown={entrance.shown}
                  animate={entrance.animate}
                />
              ) : (
                <g clipPath={`url(#${clipId}-r)`}>
                  {series.map((s, k) => {
                    const color = colors[k];
                    const dim = focusSeries !== null && focusSeries !== k;
                    const top = (i: number) => (stacks ? y(stacks[i][k].y1) : y(valueOf(data[i], s.key) ?? 0));
                    const bottom = (i: number) => (stacks ? y(stacks[i][k].y0) : base);
                    const defined = (i: number) => valueOf(data[i], s.key) !== null;
                    const idx = data.map((_, i) => i);
                    const linePath = d3line<number>().defined(defined).x((i) => xs[i]).y(top).curve(curveFn)(idx) ?? "";
                    const areaPath =
                      kind === "area" ? (d3area<number>().defined(defined).x((i) => xs[i]).y0(bottom).y1(top).curve(curveFn)(idx) ?? "") : "";
                    return (
                      <g key={s.key} className="transition-opacity duration-200 motion-reduce:transition-none" opacity={dim ? 0.3 : 1}>
                        {kind === "area" && (
                          <path d={areaPath} fill={stacks ? tint(color, s.dashed ? 10 : 22) : color} fillOpacity={stacks ? 1 : s.dashed ? 0.05 : series.length > 1 ? 0.1 : 0.14} />
                        )}
                        <path
                          d={linePath}
                          fill="none"
                          stroke={color}
                          strokeWidth={s.dashed ? 1.5 : 2}
                          strokeDasharray={s.dashed ? "4 4" : undefined}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        {dots &&
                          idx.filter(defined).map((i) => <circle key={i} cx={xs[i]} cy={top(i)} r={2.5} fill={color} stroke="var(--chart-surface, var(--card, var(--background)))" strokeWidth={1.5} />)}
                      </g>
                    );
                  })}
                </g>
              )}

              {reference && (
                <g>
                  <line x1={left} x2={left + innerW} y1={y(reference.value)} y2={y(reference.value)} stroke={ink(45)} strokeDasharray="2 4" strokeLinecap="round" />
                  {reference.label && (
                    <g transform={`translate(${left + innerW}, ${y(reference.value)})`}>
                      {/* The label sits on the line, on an opaque pill of the chart surface. */}
                      <rect x={-(reference.label.length * 6.4 + 14)} y={-9} width={reference.label.length * 6.4 + 14} height={18} rx={9} fill="var(--chart-surface, var(--card, var(--background)))" />
                      <rect x={-(reference.label.length * 6.4 + 14)} y={-9} width={reference.label.length * 6.4 + 14} height={18} rx={9} fill={ink(7)} />
                      <text x={-7} dy="0.34em" textAnchor="end" {...TICK} fill="var(--foreground)" fillOpacity={0.8}>
                        {reference.label}
                      </text>
                    </g>
                  )}
                </g>
              )}

              {/* Crosshair and active points (lines and areas) */}
              {kind !== "bar" && active !== null && (
                <g>
                  <line x1={xs[active]} x2={xs[active]} y1={M.top} y2={M.top + innerH} stroke={ink(28)} shapeRendering="crispEdges" />
                  {series.map((s, k) => {
                    const v = valueOf(data[active], s.key);
                    if (v === null) return null;
                    const cy = stacks ? y(stacks[active][k].y1) : y(v);
                    return <circle key={s.key} cx={xs[active]} cy={cy} r={4} fill={colors[k]} stroke="var(--chart-surface, var(--card, var(--background)))" strokeWidth={2} />;
                  })}
                </g>
              )}

              {/* x labels */}
              {shownTicks.map((i) => {
                const anchor = kind === "bar" || n < 2 ? "middle" : i === 0 ? "start" : i === n - 1 ? "end" : "middle";
                return (
                  <text
                    key={i}
                    x={xs[i]}
                    y={M.top + innerH + 18}
                    textAnchor={anchor}
                    {...TICK}
                    fill={active === i ? "var(--foreground)" : TICK.fill}
                  >
                    {formatX(String(data[i][x] ?? ""), i)}
                  </text>
                );
              })}
            </svg>

            {active !== null && (
              <ChartTooltip
                x={xs[active]}
                y={M.top}
                width={width}
                title={formatX(String(data[active][x] ?? ""), active)}
                rows={[...rowsAt(active), ...(total !== null ? [{ label: "Total", value: formatValue(total, format) }] : [])]}
              />
            )}
          </PlotSurface>
        )}
      </div>
    </ChartFrame>
  );
}

/** Rounded-top bar path (rounded bottom for negative bars), radius clamped to the bar. */
function barPath(x: number, w: number, yTop: number, yBottom: number, r: number, roundTop: boolean, roundBottom: boolean): string {
  const h = Math.max(0, yBottom - yTop);
  const rr = Math.min(r, w / 2, h);
  const rt = roundTop ? rr : 0;
  const rb = roundBottom ? rr : 0;
  return [
    `M${x},${yBottom - rb}`,
    `V${yTop + rt}`,
    rt ? `Q${x},${yTop} ${x + rt},${yTop}` : "",
    `H${x + w - rt}`,
    rt ? `Q${x + w},${yTop} ${x + w},${yTop + rt}` : "",
    `V${yBottom - rb}`,
    rb ? `Q${x + w},${yBottom} ${x + w - rb},${yBottom}` : "",
    `H${x + rb}`,
    rb ? `Q${x},${yBottom} ${x},${yBottom - rb}` : "",
    "Z",
  ].join("");
}

function Bars({
  data,
  series,
  colors,
  stacks,
  xs,
  band,
  y,
  base,
  active,
  focusSeries,
  shown,
  animate,
}: {
  data: Datum[];
  series: Series[];
  colors: string[];
  stacks: ReturnType<typeof stackSeries> | null;
  xs: number[];
  band: number;
  y: (v: number) => number;
  base: number;
  active: number | null;
  focusSeries: number | null;
  shown: boolean;
  animate: boolean;
}) {
  const groupW = Math.min(band * (stacks || series.length === 1 ? 0.62 : 0.78), stacks || series.length === 1 ? 44 : 22 * series.length + 4);
  const gap = stacks ? 0 : Math.min(3, groupW * 0.06);
  const barW = stacks ? groupW : (groupW - gap * (series.length - 1)) / series.length;
  const radius = Math.min(4, barW / 3);
  return (
    <g>
      {data.map((_, i) => {
        const x0 = xs[i] - groupW / 2;
        const dimmed = active !== null && active !== i;
        // Top segment of the stack gets the rounded corners.
        const topIndex = stacks ? stacks[i].reduce((top, seg, k) => (seg.value > 0 ? k : top), -1) : -1;
        const bottomIndex = stacks ? stacks[i].reduce((bot, seg, k) => (seg.value < 0 ? k : bot), -1) : -1;
        return (
          <g
            key={i}
            opacity={dimmed ? 0.45 : 1}
            style={{
              transform: shown ? "scaleY(1)" : "scaleY(0)",
              transformOrigin: `0px ${base}px`,
              transformBox: "view-box",
              transition: animate ? `transform 700ms cubic-bezier(0.22,1,0.36,1) ${Math.min(i * 28, 420)}ms, opacity 200ms` : "opacity 200ms",
            }}
          >
            {series.map((s, k) => {
              const v = valueOf(data[i], s.key);
              if (v === null || v === 0) return null;
              let yTop: number;
              let yBottom: number;
              let bx = x0;
              if (stacks) {
                const seg = stacks[i][k];
                yTop = y(seg.y1);
                yBottom = y(seg.y0);
                // A 1px seam between stacked segments, cut from the lower one.
                if (k !== topIndex && v > 0) yTop += 1;
              } else {
                bx = x0 + k * (barW + gap);
                yTop = v >= 0 ? y(v) : base;
                yBottom = v >= 0 ? base : y(v);
              }
              const roundTop = stacks ? k === topIndex : v > 0;
              const roundBottom = stacks ? k === bottomIndex : v < 0;
              return (
                <path
                  key={s.key}
                  d={barPath(bx, barW, yTop, yBottom, radius, roundTop, roundBottom)}
                  fill={colors[k]}
                  className={cn("transition-opacity duration-200 motion-reduce:transition-none")}
                  opacity={focusSeries !== null && focusSeries !== k ? 0.3 : 1}
                />
              );
            })}
          </g>
        );
      })}
    </g>
  );
}
