/*
 * Calendar heatmap: activity per day over weeks, one column per week, five levels of the
 * theme colour. Month and day labels, a legend, a tooltip per day and an arrow-key walk
 * (up and down by day, left and right by week). On narrow screens it scrolls to the latest week.
 */
"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { type ValueFormat, dayKey, formatValue, heatLevel, heatWeeks, ink, seriesColor, tint, toDay } from "./chart-core";
import { ChartFrame, ChartTooltip, PlotSurface, TICK, useEntrance, useWidth } from "./chart-frame";

export type HeatmapDatum = { date: string | Date; value: number };

export type HeatmapProps = {
  data: HeatmapDatum[];
  label: string;
  summary?: string;
  /** First day shown. Default: 52 weeks before `to`. */
  from?: string | Date;
  /** Last day shown. Default: the latest date of the data. */
  to?: string | Date;
  format?: ValueFormat;
  /** Words for a value in the tooltip (« 12 contributions »). Default: the formatted number. */
  valueLabel?: (value: number) => string;
  /** 0 = Sunday, 1 = Monday. Default 1. */
  weekStartsOn?: 0 | 1;
  /** Any CSS colour. Default the theme's primary colour. */
  color?: string;
  /** Legend « Moins … Plus ». Default true. */
  legend?: boolean;
  locale?: string;
  className?: string;
};

const GAP = 3;
const LEFT = 30;
const TOP = 18;
const LEVELS = [0, 28, 50, 74, 100];

export function Heatmap({ data, label, summary, from, to, format, valueLabel, weekStartsOn = 1, color, legend = true, locale = "fr-FR", className }: HeatmapProps) {
  const fr = locale.startsWith("fr");
  const [box, width] = useWidth<HTMLDivElement>();
  const scroller = React.useRef<HTMLDivElement>(null);
  const entrance = useEntrance(box);
  const [active, setActive] = React.useState<number | null>(null);

  const values = React.useMemo(() => {
    const m = new Map<string, number>();
    for (const d of data) {
      const k = dayKey(toDay(d.date));
      m.set(k, (m.get(k) ?? 0) + d.value);
    }
    return m;
  }, [data]);
  const end = to ? toDay(to) : data.length ? toDay(data.map((d) => toDay(d.date)).reduce((a, b) => (b > a ? b : a))) : toDay(new Date());
  const start = from ? toDay(from) : new Date(end.getFullYear(), end.getMonth(), end.getDate() - 52 * 7 + 1);
  const weeks = heatWeeks(start, end, values, weekStartsOn);
  const max = Math.max(0, ...values.values());
  const base = seriesColor(0, color);
  const fill = (level: number) => (level === 0 ? ink(7) : tint(base, LEVELS[level]));

  const cell = width ? Math.max(10, Math.min(15, Math.floor((width - LEFT - GAP * (weeks.length - 1)) / weeks.length))) : 12;
  const innerW = LEFT + weeks.length * (cell + GAP);
  const innerH = TOP + 7 * (cell + GAP);

  // Show the latest weeks first when the grid is wider than its box.
  React.useLayoutEffect(() => {
    const node = scroller.current;
    if (node) node.scrollLeft = node.scrollWidth;
  }, [width, weeks.length]);

  const flat = weeks.flat();
  const first = flat.findIndex(Boolean);
  const last = flat.length - 1 - [...flat].reverse().findIndex(Boolean);
  const pickActive = (i: number | null) => setActive(i === null ? null : Math.max(first, Math.min(last, i)));

  const dateFmt = new Intl.DateTimeFormat(locale, { weekday: "short", day: "numeric", month: "short", year: "numeric" });
  const monthFmt = new Intl.DateTimeFormat(locale, { month: "short" });
  const dayFmt = new Intl.DateTimeFormat(locale, { weekday: "short" });
  const say = (v: number | null) => (valueLabel ? valueLabel(v ?? 0) : formatValue(v ?? 0, format));

  // Month labels on the first week that holds the 1st (or the first week).
  const months: { col: number; text: string }[] = [];
  weeks.forEach((week, col) => {
    const firstOfMonth = week.find((d) => d && d.date.getDate() === 1);
    if (firstOfMonth || col === 0) {
      const d = (firstOfMonth ?? week.find(Boolean))!;
      if (months.length && col - months[months.length - 1].col < 3) {
        if (firstOfMonth) months[months.length - 1] = { col, text: monthFmt.format(d.date) };
        return;
      }
      months.push({ col, text: monthFmt.format(d.date) });
    }
  });

  const days = flat.filter((d): d is NonNullable<typeof d> => Boolean(d));
  const total = days.reduce((s, d) => s + (d.value ?? 0), 0);
  const activeDays = days.filter((d) => (d.value ?? 0) > 0).length;
  const peak = days.reduce((a, b) => ((b.value ?? 0) > (a?.value ?? 0) ? b : a), days[0]);
  const autoSummary =
    summary ??
    (fr
      ? `Du ${dateFmt.format(start)} au ${dateFmt.format(end)} : ${formatValue(total, format)} au total, ${activeDays} jours actifs sur ${days.length}${peak?.value ? `, le plus haut le ${dateFmt.format(peak.date)} (${say(peak.value)})` : ""}.`
      : `From ${dateFmt.format(start)} to ${dateFmt.format(end)}: ${formatValue(total, format)} in total, ${activeDays} active days out of ${days.length}${peak?.value ? `, peak on ${dateFmt.format(peak.date)} (${say(peak.value)})` : ""}.`);
  const byMonth = new Map<string, { text: string; total: number; active: number; max: number }>();
  for (const d of days) {
    const k = `${d.date.getFullYear()}-${d.date.getMonth()}`;
    const row = byMonth.get(k) ?? { text: new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }).format(d.date), total: 0, active: 0, max: 0 };
    row.total += d.value ?? 0;
    row.active += (d.value ?? 0) > 0 ? 1 : 0;
    row.max = Math.max(row.max, d.value ?? 0);
    byMonth.set(k, row);
  }
  const table = {
    head: fr ? ["Mois", "Total", "Jours actifs", "Maximum en un jour"] : ["Month", "Total", "Active days", "Daily maximum"],
    rows: [...byMonth.values()].map((m) => [m.text, formatValue(m.total, format), String(m.active), formatValue(m.max, format)]),
  };

  const activeDay = active !== null ? flat[active] : null;
  const ax = active !== null ? LEFT + Math.floor(active / 7) * (cell + GAP) + cell / 2 : 0;
  const ay = active !== null ? TOP + (active % 7) * (cell + GAP) : 0;
  const labelRows = weekStartsOn === 1 ? [0, 2, 4] : [1, 3, 5];

  return (
    <ChartFrame label={label} summary={autoSummary} table={table} className={className}>
      <div ref={box} className="w-full">
        <div ref={scroller} className="overflow-x-auto overflow-y-hidden pb-1 [scrollbar-width:thin]">
          {width > 0 && (
            <PlotSurface
              label={label}
              count={flat.length}
              active={active}
              onActiveChange={pickActive}
              columns={7}
              announce={activeDay ? `${dateFmt.format(activeDay.date)} : ${say(activeDay.value)}` : ""}
              style={{ width: innerW, height: innerH }}
              onPointerMove={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const col = Math.floor((e.clientX - rect.left - LEFT) / (cell + GAP));
                const row = Math.floor((e.clientY - rect.top - TOP) / (cell + GAP));
                const i = col * 7 + row;
                setActive(col >= 0 && row >= 0 && row < 7 && col < weeks.length && flat[i] ? i : null);
              }}
            >
              <svg aria-hidden="true" width={innerW} height={innerH} className="block overflow-visible">
                {months.map((m) => (
                  <text key={m.col} x={LEFT + m.col * (cell + GAP)} y={10} {...TICK}>
                    {m.text}
                  </text>
                ))}
                {labelRows.map((row) => {
                  const d = new Date(2026, 10, 2 + row + (weekStartsOn === 0 ? -1 : 0)); // a Monday-based week
                  return (
                    <text key={row} x={0} y={TOP + row * (cell + GAP) + cell / 2} dy="0.34em" {...TICK} fontSize={10}>
                      {dayFmt.format(d)}
                    </text>
                  );
                })}
                {weeks.map((week, col) =>
                  week.map((d, row) => {
                    if (!d) return null;
                    const lvl = heatLevel(d.value, max);
                    const i = col * 7 + row;
                    return (
                      <rect
                        key={d.key}
                        x={LEFT + col * (cell + GAP)}
                        y={TOP + row * (cell + GAP)}
                        width={cell}
                        height={cell}
                        rx={Math.min(3, cell / 4)}
                        fill={fill(lvl)}
                        stroke={active === i ? "var(--foreground)" : undefined}
                        strokeWidth={active === i ? 1.5 : undefined}
                        style={{
                          opacity: entrance.shown ? 1 : 0,
                          transition: entrance.animate ? `opacity 420ms ease-out ${Math.min(col * 14, 700)}ms` : undefined,
                        }}
                      />
                    );
                  }),
                )}
              </svg>
              {activeDay && (
                <ChartTooltip
                  x={ax}
                  y={Math.max(0, ay - 52)}
                  width={Math.max(innerW, width)}
                  title={dateFmt.format(activeDay.date)}
                  rows={[{ label: fr ? "Valeur" : "Value", value: say(activeDay.value) }]}
                />
              )}
            </PlotSurface>
          )}
        </div>
        {legend && (
          <div aria-hidden="true" className={cn("mt-2 flex items-center justify-end gap-1.5 text-[11.5px] text-muted-foreground")}>
            <span className="mr-1">{fr ? "Moins" : "Less"}</span>
            {LEVELS.map((_, lvl) => (
              <span key={lvl} className="size-[11px] rounded-[3px]" style={{ background: fill(lvl) }} />
            ))}
            <span className="ml-1">{fr ? "Plus" : "More"}</span>
          </div>
        )}
      </div>
    </ChartFrame>
  );
}
