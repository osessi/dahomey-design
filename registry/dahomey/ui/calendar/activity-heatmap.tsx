/*
 * ActivityHeatmap: a year (or n weeks) of daily values as a grid of days, one column per week,
 * coloured in five discrete steps of the theme's primary. Month and weekday labels follow the
 * week start; a tooltip gives the value and date on hover or focus. It is an ARIA grid with a
 * roving tab stop: arrows move by day and week, Enter or Space picks the day.
 */
"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { type CalendarLocale, dayKey, dayStart, fromDayKey, shiftDays, weekDays, weekdayOrder } from "./calendar-core";
import { fmt, formatDate, weekdayNames } from "./calendar-i18n";
import { type CalendarBaseProps, FOCUS_RING, useCalendarSettings, useNow } from "./calendar-ui";

export type HeatmapDatum = { date: Date | string; value: number };

export type ActivityHeatmapProps = CalendarBaseProps & {
  /** Values per day: `{ "2026-12-08": 3 }` (keys `yyyy-MM-dd`), or a list of `{ date, value }`. */
  data: Record<string, number> | HeatmapDatum[];
  /** Last day shown. Default: today. */
  end?: Date;
  /** Number of weeks (columns). Default 53: a full year. */
  weeks?: number;
  /** Lower bounds of levels 1 to 4 (ascending). Default: quarters of the highest value. */
  thresholds?: [number, number, number, number];
  /** How a value reads: « 3 activités », « 3 contributions ». */
  valueLabel?: (value: number, locale: CalendarLocale) => string;
  onDayClick?: (day: Date, value: number) => void;
  /** Heading above the grid. */
  title?: React.ReactNode;
  /** Optional art beside the heading, and in the empty state (a sector figure). */
  illustration?: React.ReactNode;
  /** Shown under the grid when every value is zero. */
  emptyState?: React.ReactNode;
  /** Totals and streaks above the grid. Default true. */
  showStats?: boolean;
  showLegend?: boolean;
  "aria-label"?: string;
  className?: string;
};

const TEXT = {
  fr: {
    heatmap: "Activité",
    less: "Moins",
    more: "Plus",
    total: "Total",
    best: "Meilleur jour",
    streak: "Plus longue série",
    current: "Série en cours",
    days: (n: number) => (n <= 1 ? `${n} jour` : `${n} jours`),
    empty: "Aucune activité sur cette période.",
    summary: (total: string, from: string, to: string) => `${total} du ${from} au ${to}.`,
    bestDay: (day: string, value: string) => `Jour le plus actif : ${day}, ${value}.`,
    hint: "Flèches pour parcourir les jours, Entrée pour choisir.",
    level: (n: number) => `Niveau ${n} sur 4`,
  },
  en: {
    heatmap: "Activity",
    less: "Less",
    more: "More",
    total: "Total",
    best: "Best day",
    streak: "Longest streak",
    current: "Current streak",
    days: (n: number) => (n === 1 ? "1 day" : `${n} days`),
    empty: "No activity in this period.",
    summary: (total: string, from: string, to: string) => `${total} from ${from} to ${to}.`,
    bestDay: (day: string, value: string) => `Busiest day: ${day}, ${value}.`,
    hint: "Arrow keys move between days, Enter picks one.",
    level: (n: number) => `Level ${n} of 4`,
  },
} as const;

const NUM: Record<CalendarLocale, Intl.NumberFormat> = { fr: new Intl.NumberFormat("fr-FR"), en: new Intl.NumberFormat("en-US") };

/** « 3 activités », « Aucune activité » / « 3 activities ». */
export function defaultValueLabel(value: number, locale: CalendarLocale): string {
  const n = NUM[locale].format(value);
  if (locale === "fr") return value === 0 ? "Aucune activité" : value <= 1 ? `${n} activité` : `${n} activités`;
  return value === 0 ? "No activity" : value === 1 ? "1 activity" : `${n} activities`;
}

/** Lower bounds of levels 1–4: any value counts, then quarters of the highest. */
export function heatmapThresholds(max: number): [number, number, number, number] {
  if (max <= 0) return [1, 2, 3, 4];
  const q = (f: number) => Math.max(Number.MIN_VALUE, max * f);
  return [Number.MIN_VALUE, q(0.25), q(0.5), q(0.75)];
}

/** The level (0–4) of a value. */
export function heatmapLevel(value: number, thresholds: [number, number, number, number]): 0 | 1 | 2 | 3 | 4 {
  if (!(value > 0)) return 0;
  let level = 0;
  for (const t of thresholds) if (value >= t) level += 1;
  return Math.max(1, level) as 1 | 2 | 3 | 4;
}

/* Five discrete steps: the surface, then primary at four strengths. */
const LEVEL_BG = [
  "bg-[color-mix(in_srgb,var(--foreground)_7%,var(--surface-1,var(--background)))]",
  "bg-[color-mix(in_srgb,var(--primary)_30%,var(--surface-1,var(--background)))]",
  "bg-[color-mix(in_srgb,var(--primary)_52%,var(--surface-1,var(--background)))]",
  "bg-[color-mix(in_srgb,var(--primary)_76%,var(--surface-1,var(--background)))]",
  "bg-primary",
];

export function ActivityHeatmap({
  data,
  end,
  weeks = 53,
  thresholds,
  valueLabel = defaultValueLabel,
  onDayClick,
  title,
  illustration,
  emptyState,
  showStats = true,
  showLegend = true,
  className,
  ...rest
}: ActivityHeatmapProps) {
  const { locale, zone, weekStartsOn } = useCalendarSettings(rest);
  const tx = TEXT[locale];
  const now = useNow();
  const scroller = React.useRef<HTMLDivElement>(null);
  const inner = React.useRef<HTMLDivElement>(null);
  const [focusKey, setFocusKey] = React.useState<string | null>(null);
  const [tip, setTip] = React.useState<{ key: string; x: number; y: number } | null>(null);
  const focusNext = React.useRef(false);
  const uid = React.useId();

  const lastDay = end ?? now;

  const values = React.useMemo(() => {
    const map = new Map<string, number>();
    if (!zone) return map;
    const add = (k: string, v: number) => map.set(k, (map.get(k) ?? 0) + (Number.isFinite(v) ? v : 0));
    if (Array.isArray(data)) for (const d of data) add(typeof d.date === "string" ? d.date : dayKey(d.date, zone), d.value);
    else for (const [k, v] of Object.entries(data)) add(k, v);
    return map;
  }, [data, zone]);

  const model = React.useMemo(() => {
    if (!zone || !lastDay) return null;
    const endDay = dayStart(lastDay, zone);
    const endKey = dayKey(endDay, zone);
    const firstWeek = weekDays(shiftDays(endDay, -(Math.max(1, weeks) - 1) * 7, zone), weekStartsOn, zone);
    const columns: Date[][] = [];
    let cursor = firstWeek[0];
    for (let w = 0; w < Math.max(1, weeks); w++) {
      columns.push(Array.from({ length: 7 }, (_, i) => shiftDays(cursor, i, zone)));
      cursor = shiftDays(cursor, 7, zone);
    }
    const firstKey = dayKey(columns[0][0], zone);
    const inRange = (k: string) => k >= firstKey && k <= endKey;
    let total = 0;
    let max = 0;
    let bestKey: string | null = null;
    let longest = 0;
    let run = 0;
    for (const col of columns)
      for (const d of col) {
        const k = dayKey(d, zone);
        if (!inRange(k)) continue;
        const v = values.get(k) ?? 0;
        total += v;
        if (v > max) {
          max = v;
          bestKey = k;
        }
        run = v > 0 ? run + 1 : 0;
        longest = Math.max(longest, run);
      }
    // The current streak runs back from the last day (or the day before, if it is still empty).
    let current = 0;
    let probe = endDay;
    if (!(values.get(endKey) ?? 0)) probe = shiftDays(endDay, -1, zone);
    while (dayKey(probe, zone) >= firstKey && (values.get(dayKey(probe, zone)) ?? 0) > 0) {
      current += 1;
      probe = shiftDays(probe, -1, zone);
    }
    return { columns, endKey, firstKey, total, max, bestKey, longest, current, inRange };
  }, [zone, lastDay, weeks, weekStartsOn, values]);

  // Show the latest weeks first on narrow screens.
  React.useLayoutEffect(() => {
    const el = scroller.current;
    if (el) el.scrollLeft = el.scrollWidth;
  }, [model?.endKey]);

  React.useEffect(() => {
    if (!focusNext.current || !focusKey) return;
    focusNext.current = false;
    inner.current?.querySelector<HTMLElement>(`[data-day="${focusKey}"]`)?.focus();
  });

  if (!zone || !model) return <div aria-busy="true" className={cn("h-[220px] rounded-xl bg-surface-1", className)} />;

  const levels = thresholds ?? heatmapThresholds(model.max);
  const order = weekdayOrder(weekStartsOn);
  const shortNames = weekdayNames(locale, "short");
  const longNames = weekdayNames(locale, "long");
  const longDay = (d: Date) => fmt(d, locale, zone, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const tabKey = focusKey && model.inRange(focusKey) ? focusKey : model.endKey;

  const moveTo = (key: string) => {
    const k = key < model.firstKey ? model.firstKey : key > model.endKey ? model.endKey : key;
    focusNext.current = true;
    setFocusKey(k);
  };

  const onKeyDown = (e: React.KeyboardEvent, day: Date, row: number) => {
    const by = (n: number) => dayKey(shiftDays(day, n, zone), zone);
    const lastCol = model.columns.length - 1;
    const moves: Record<string, () => string> = {
      ArrowUp: () => by(-1),
      ArrowDown: () => by(1),
      ArrowLeft: () => by(-7),
      ArrowRight: () => by(7),
      PageUp: () => by(-28),
      PageDown: () => by(28),
      Home: () => (e.ctrlKey || e.metaKey ? model.firstKey : dayKey(model.columns[0][row], zone)),
      End: () => {
        if (e.ctrlKey || e.metaKey) return model.endKey;
        const k = dayKey(model.columns[lastCol][row], zone);
        return k > model.endKey ? dayKey(model.columns[lastCol - 1]?.[row] ?? day, zone) : k;
      },
    };
    if (moves[e.key]) {
      e.preventDefault();
      moveTo(moves[e.key]());
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onDayClick?.(day, values.get(dayKey(day, zone)) ?? 0);
    } else if (e.key === "Escape") setTip(null);
  };

  const showTip = (el: HTMLElement, key: string) => {
    const box = inner.current;
    if (!box) return;
    const a = el.getBoundingClientRect();
    const b = box.getBoundingClientRect();
    setTip({ key, x: a.left - b.left + a.width / 2, y: a.top - b.top });
  };

  // Month labels: on the first column holding the 1st of a month (or the first column).
  const monthOf = (d: Date) => fmt(d, locale, zone, { month: "short" }).replace(".", "");
  const monthLabels = model.columns.map((col) => {
    const first = col.find((d) => dayKey(d, zone).endsWith("-01"));
    return first ? monthOf(first) : "";
  });
  // The partial month at the start gets a label only when it has room (three columns).
  if (!monthLabels[0] && !monthLabels.slice(1, 3).some(Boolean)) monthLabels[0] = monthOf(model.columns[0][6]);

  const tipValue = tip ? (values.get(tip.key) ?? 0) : 0;
  const totalText = valueLabel(model.total, locale);
  const fromText = formatDate(fromDayKey(model.firstKey, zone), locale, zone);
  const toText = formatDate(fromDayKey(model.endKey, zone), locale, zone);
  const summaryId = `${uid}-summary`;
  const empty = model.total === 0;
  const stat = (label: string, valueText: string) => (
    <div className="grid gap-0.5">
      <dt className="text-[11px] text-muted-foreground">{label}</dt>
      <dd className="text-[15px] font-semibold tracking-tight tabular-nums">{valueText}</dd>
    </div>
  );

  return (
    <section aria-label={rest["aria-label"] ?? (typeof title === "string" ? title : tx.heatmap)} className={cn("grid w-full min-w-0 gap-4 rounded-xl bg-surface-1 p-4 sm:p-5", className)}>
      {(title || illustration || showStats) && (
        <header className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
          <div className="grid min-w-0 gap-3">
            {title && <h3 className="text-[15px] font-semibold tracking-tight">{title}</h3>}
            {showStats && !empty && (
              <dl className="flex flex-wrap gap-x-7 gap-y-2">
                {stat(tx.total, NUM[locale].format(model.total))}
                {model.bestKey && stat(tx.best, fmt(fromDayKey(model.bestKey, zone), locale, zone, { day: "numeric", month: "short" }).replace(/\.$/, ""))}
                {stat(tx.streak, tx.days(model.longest))}
                {stat(tx.current, tx.days(model.current))}
              </dl>
            )}
          </div>
          {illustration && (
            <div aria-hidden="true" className="h-16 w-20 shrink-0 [&>svg]:size-full">
              {illustration}
            </div>
          )}
        </header>
      )}

      <p id={summaryId} className="sr-only">
        {tx.summary(totalText, fromText, toText)}{" "}
        {model.bestKey ? tx.bestDay(longDay(fromDayKey(model.bestKey, zone)), valueLabel(model.max, locale)) : ""} {tx.hint}
      </p>

      <div ref={scroller} className="-mx-1 overflow-x-auto overscroll-x-contain px-1 pt-1 pb-1">
        <div ref={inner} className="relative inline-grid gap-[3px] [--cell:11px] sm:[--cell:12px]" onPointerLeave={() => setTip(null)}>
          <div aria-hidden="true" className="flex gap-[3px] pl-8">
            {monthLabels.map((m, i) => (
              <span key={i} className="relative h-4 w-(--cell) shrink-0">
                {m && <span className="absolute top-0 left-0 text-[11px] whitespace-nowrap text-muted-foreground first-letter:uppercase">{m}</span>}
              </span>
            ))}
          </div>
          <div role="grid" aria-label={rest["aria-label"] ?? (typeof title === "string" ? title : tx.heatmap)} aria-describedby={summaryId} className="grid gap-[3px]">
            {order.map((wd, row) => (
              <div key={wd} role="row" className="flex items-center gap-[3px]">
                <span role="rowheader" className="w-8 shrink-0 pr-1.5 text-[10.5px] leading-none text-muted-foreground">
                  <span className="sr-only">{longNames[wd]}</span>
                  <span aria-hidden="true" className={cn(row % 2 === 0 && "invisible")}>
                    {shortNames[wd].replace(".", "")}
                  </span>
                </span>
                {model.columns.map((col) => {
                  const day = col[row];
                  const key = dayKey(day, zone);
                  if (!model.inRange(key)) return <span key={key} role="gridcell" aria-hidden="true" className="size-(--cell) shrink-0" />;
                  const v = values.get(key) ?? 0;
                  const level = heatmapLevel(v, levels);
                  const isToday = now ? key === dayKey(now, zone) : false;
                  return (
                    <span
                      key={key}
                      role="gridcell"
                      data-day={key}
                      data-level={level}
                      tabIndex={key === tabKey ? 0 : -1}
                      aria-label={`${longDay(day)} : ${valueLabel(v, locale)}`}
                      aria-current={isToday ? "date" : undefined}
                      onFocus={(e) => {
                        setFocusKey(key);
                        showTip(e.currentTarget, key);
                      }}
                      onBlur={() => setTip(null)}
                      onPointerEnter={(e) => showTip(e.currentTarget, key)}
                      onClick={() => {
                        setFocusKey(key);
                        onDayClick?.(day, v);
                      }}
                      onKeyDown={(e) => onKeyDown(e, day, row)}
                      className={cn(
                        "size-(--cell) shrink-0 rounded-[3px] transition-[box-shadow] duration-100 motion-reduce:transition-none",
                        LEVEL_BG[level],
                        onDayClick && "cursor-pointer",
                        isToday && "ring-1 ring-foreground/50 ring-offset-1 ring-offset-surface-1",
                        "hover:ring-1 hover:ring-foreground/40",
                        FOCUS_RING,
                      )}
                    />
                  );
                })}
              </div>
            ))}
          </div>

          {tip && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-full rounded-md bg-foreground px-2 py-1 text-[11.5px] whitespace-nowrap text-background"
              style={{ left: tip.x, top: tip.y - 6 }}
            >
              <span className="font-semibold">{valueLabel(tipValue, locale)}</span>
              <span className="opacity-70"> · {fmt(fromDayKey(tip.key, zone), locale, zone, { weekday: "short", day: "numeric", month: "short", year: "numeric" })}</span>
            </div>
          )}
        </div>
      </div>

      {(showLegend || empty) && (
        <footer className="flex flex-wrap items-center justify-between gap-3">
          {empty ? (
            <div className="flex items-center gap-3 text-[13px] text-muted-foreground">{emptyState ?? tx.empty}</div>
          ) : (
            <span className="text-[12px] text-muted-foreground">
              {totalText} · {fromText} – {toText}
            </span>
          )}
          {showLegend && (
            <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground" aria-hidden="true">
              <span className="mr-0.5">{tx.less}</span>
              {LEVEL_BG.map((bg, i) => (
                <span key={i} title={tx.level(i)} className={cn("size-[11px] rounded-[3px]", bg)} />
              ))}
              <span className="ml-0.5">{tx.more}</span>
            </div>
          )}
        </footer>
      )}
    </section>
  );
}
