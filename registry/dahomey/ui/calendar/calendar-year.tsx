/*
 * CalendarYear: the twelve months of a year at a glance. Each day is tinted (or dotted) by how
 * many events it holds, today is marked and public holidays stand out. The days of the whole
 * year form one keyboard grid: arrows cross from one month into the next, Page Up and Page
 * Down jump a month (with Shift, a year), Enter opens the day.
 */
"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import {
  type CalendarEvent,
  dayKey,
  dayStart,
  expandEvents,
  inZone,
  isSameMonth,
  monthGrid,
  shiftDays,
  stepDate,
  wallTime,
  weekdayOrder,
} from "./calendar-core";
import { CalendarHeader } from "./calendar-header";
import { fmt, strings, weekdayNames } from "./calendar-i18n";
import { type CalendarBaseProps, FOCUS_RING, useCalendarSettings, useControllableState, useNow } from "./calendar-ui";

export type YearHoliday = {
  /** The day, as a date (read in the display zone) or a `yyyy-MM-dd` key. */
  date: Date | string;
  label: string;
  /** `public`: a legal holiday; `custom`: a local feast, a closure. Same shape as PrintableCalendar's `Holiday`. */
  kind?: "public" | "custom";
};

export type CalendarYearProps = CalendarBaseProps & {
  /** The year shown. Controlled. */
  year?: number;
  /** Initial year when uncontrolled. Default: the current year. */
  defaultYear?: number;
  onYearChange?: (year: number) => void;
  /** Events counted per day. Repeats are expanded over the year; a multi-day event counts on each of its days. */
  events?: CalendarEvent[];
  /** Days off shown apart, with their name in the day's accessible label. */
  holidays?: YearHoliday[];
  /** Click or Enter on a day. */
  onDayClick?: (day: Date) => void;
  /** Click on a month's name (to open that month). */
  onMonthClick?: (month: Date) => void;
  /** `tint` (default): the day's background deepens with its events. `dots`: up to three dots. */
  display?: "tint" | "dots";
  /** Events needed for each of the four levels. Default [1, 2, 4, 6]. */
  thresholds?: [number, number, number, number];
  /** Show the header with the year and navigation. Default true. */
  header?: boolean;
  /**
   * Art for a sector (an Isometric figure, a logo): shown beside the title and in the empty
   * state. Decorative, hidden from assistive technology.
   */
  illustration?: React.ReactNode;
  headerActions?: React.ReactNode;
  /** Show the legend under the months. Default true. */
  legend?: boolean;
  className?: string;
};

const COPY = {
  fr: {
    year: "Année",
    less: "Moins",
    more: "Plus",
    legend: "Légende",
    holiday: "Jour férié",
    hint: "Flèches pour changer de jour, Page haut et Page bas pour changer de mois, Entrée pour ouvrir le jour.",
    openMonth: (m: string) => `Ouvrir ${m}`,
  },
  en: {
    year: "Year",
    less: "Less",
    more: "More",
    legend: "Legend",
    holiday: "Public holiday",
    hint: "Arrow keys change the day, Page Up and Page Down change the month, Enter opens the day.",
    openMonth: (m: string) => `Open ${m}`,
  },
} as const;

/** Background and text of each density level (0 = no event). */
const LEVELS = [
  "",
  "bg-[color-mix(in_srgb,var(--primary)_14%,var(--surface-1,var(--background)))]",
  "bg-[color-mix(in_srgb,var(--primary)_28%,var(--surface-1,var(--background)))]",
  "bg-[color-mix(in_srgb,var(--primary)_46%,var(--surface-1,var(--background)))]",
  "bg-primary text-primary-foreground",
];

const keyOf = (value: Date | string, zone?: string) => (typeof value === "string" ? value.slice(0, 10) : dayKey(value, zone));

export function CalendarYear({
  year,
  defaultYear,
  onYearChange,
  events,
  holidays,
  onDayClick,
  onMonthClick,
  display = "tint",
  thresholds = [1, 2, 4, 6],
  header = true,
  illustration,
  headerActions,
  legend = true,
  className,
  ...base
}: CalendarYearProps) {
  const { locale, zone, weekStartsOn } = useCalendarSettings(base);
  const t = strings(locale);
  const c = COPY[locale];
  const now = useNow();
  const [current, setCurrent] = useControllableState<number>(year, () => defaultYear ?? new Date().getFullYear(), onYearChange);
  const [focusKey, setFocusKey] = React.useState<string | null>(null);
  const root = React.useRef<HTMLDivElement>(null);
  const pendingFocus = React.useRef<string | null>(null);
  const hintId = React.useId();
  const titleId = React.useId();

  const from = zone ? wallTime(current, 0, 1, 0, zone) : null;
  const fromMs = from?.getTime() ?? 0;
  const { counts, monthCounts } = React.useMemo(() => {
    const map = new Map<string, number>();
    const months = Array<number>(12).fill(0);
    if (!zone || !events?.length) return { counts: map, monthCounts: months };
    const start = new Date(fromMs);
    const end = wallTime(current + 1, 0, 1, 0, zone);
    for (const occ of expandEvents(events, start, end, zone)) {
      // Every day the occurrence touches (its end is exclusive), cut to the year.
      const last = new Date(Math.max(occ.start.getTime(), occ.end.getTime() - 1));
      let day = dayStart(occ.start < start ? start : occ.start, zone);
      const stop = last >= end ? new Date(end.getTime() - 1) : last;
      const touched = new Set<number>();
      for (let i = 0; i < 370 && day <= stop; i++) {
        const k = dayKey(day, zone);
        map.set(k, (map.get(k) ?? 0) + 1);
        touched.add(Number(k.slice(5, 7)) - 1);
        day = shiftDays(day, 1, zone);
      }
      for (const m of touched) months[m] += 1;
    }
    return { counts: map, monthCounts: months };
  }, [events, fromMs, current, zone]);

  const holidayMap = React.useMemo(() => {
    const map = new Map<string, string[]>();
    for (const h of holidays ?? []) {
      const k = keyOf(h.date, zone);
      map.set(k, [...(map.get(k) ?? []), h.label]);
    }
    return map;
  }, [holidays, zone]);

  // Restore focus on the day picked with the keyboard (it may sit in a re-rendered year).
  React.useEffect(() => {
    if (!pendingFocus.current) return;
    const el = root.current?.querySelector<HTMLElement>(`[data-day="${pendingFocus.current}"]`);
    if (el) {
      el.focus();
      pendingFocus.current = null;
    }
  });

  const levelOf = (count: number) => (count >= thresholds[3] ? 4 : count >= thresholds[2] ? 3 : count >= thresholds[1] ? 2 : count >= thresholds[0] ? 1 : 0);
  const todayKey = now ? dayKey(now, zone) : "";
  const yearPrefix = `${current}-`;
  const tabKey = focusKey?.startsWith(yearPrefix) ? focusKey : todayKey.startsWith(yearPrefix) ? todayKey : `${current}-01-01`;

  const focusDay = (day: Date) => {
    const k = dayKey(day, zone);
    const y = Number(k.slice(0, 4));
    if (y !== current) setCurrent(y);
    setFocusKey(k);
    pendingFocus.current = k;
  };

  const onKeyDown = (e: React.KeyboardEvent, day: Date) => {
    const order = weekdayOrder(weekStartsOn);
    const pos = order.indexOf(inZone(day, zone).getDay() as never);
    const moves: Record<string, () => Date> = {
      ArrowLeft: () => shiftDays(day, -1, zone),
      ArrowRight: () => shiftDays(day, 1, zone),
      ArrowUp: () => shiftDays(day, -7, zone),
      ArrowDown: () => shiftDays(day, 7, zone),
      Home: () => shiftDays(day, -pos, zone),
      End: () => shiftDays(day, 6 - pos, zone),
      PageUp: () => stepDate(day, e.shiftKey ? "year" : "month", -1, zone),
      PageDown: () => stepDate(day, e.shiftKey ? "year" : "month", 1, zone),
    };
    if (moves[e.key]) {
      e.preventDefault();
      focusDay(moves[e.key]());
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onDayClick?.(day);
    }
  };

  const names = weekdayNames(locale, "narrow");
  const longNames = weekdayNames(locale, "long");
  const order = weekdayOrder(weekStartsOn);
  const thisYear = now ? Number(dayKey(now, zone).slice(0, 4)) : null;

  return (
    <div ref={root} className={cn("@container grid min-w-0 gap-3", className)}>
      {header && (
        <div className="flex min-w-0 items-center gap-3">
          {illustration && (
            <div aria-hidden="true" className="hidden h-11 w-14 shrink-0 text-foreground @[30rem]:block [&>svg]:size-full">
              {illustration}
            </div>
          )}
          <CalendarHeader
            className="min-w-0 flex-1"
          title={String(current)}
          locale={locale}
          onToday={() => {
            if (now) focusDay(dayStart(now, zone));
          }}
          onPrevious={() => setCurrent(current - 1)}
          onNext={() => setCurrent(current + 1)}
          todayDisabled={thisYear === current}
        >
          {headerActions}
        </CalendarHeader>
        </div>
      )}
      {!zone || !from ? (
        <div className="h-[560px] rounded-xl bg-surface-1" aria-busy="true" />
      ) : (
        <div
          role="group"
          aria-label={`${c.year} ${current}`}
          aria-describedby={hintId}
          className="grid grid-cols-1 gap-x-5 gap-y-6 rounded-xl bg-surface-1 p-4 select-none @[32rem]:grid-cols-2 @[48rem]:grid-cols-3 @[64rem]:grid-cols-4 @[32rem]:p-5"
        >
          {Array.from({ length: 12 }, (_, m) => {
            const month = wallTime(current, m, 1, 0, zone);
            const weeks = monthGrid(month, weekStartsOn, zone);
            const id = `${titleId}-${m}`;
            const name = fmt(month, locale, zone, { month: "long" });
            const label = `${name.charAt(0).toUpperCase()}${name.slice(1)}`;
            const monthTotal = monthCounts[m];
            return (
              <section key={m} className="grid min-w-0 content-start gap-1.5">
                <div className="flex h-7 items-center justify-between gap-2 px-0.5">
                  <h3 id={id} className="min-w-0 text-[13px] font-semibold tracking-[-0.01em]">
                    {onMonthClick ? (
                      <button
                        type="button"
                        onClick={() => onMonthClick(month)}
                        aria-label={`${c.openMonth(`${label} ${current}`)}${monthTotal ? `, ${t.eventsCount(monthTotal)}` : ""}`}
                        className={cn("-mx-1.5 cursor-pointer rounded-md px-1.5 py-0.5 transition-colors hover:bg-accent", FOCUS_RING)}
                      >
                        {label}
                      </button>
                    ) : (
                      <>
                        {label}
                        {monthTotal > 0 && <span className="sr-only">{`, ${t.eventsCount(monthTotal)}`}</span>}
                      </>
                    )}
                  </h3>
                  {monthTotal > 0 && (
                    <span aria-hidden="true" title={t.eventsCount(monthTotal)} className="font-mono text-[10px] text-muted-foreground tabular-nums">
                      {monthTotal}
                    </span>
                  )}
                </div>
                <table role="grid" aria-labelledby={id} className="w-full table-fixed border-collapse">
                  <thead>
                    <tr>
                      {order.map((wd) => (
                        <th key={wd} scope="col" abbr={longNames[wd]} className="p-0 pb-1 text-center text-[10px] font-medium text-muted-foreground uppercase">
                          {names[wd]}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {weeks.map((week) => (
                      <tr key={dayKey(week[0], zone)}>
                        {week.map((day) => {
                          const key = dayKey(day, zone);
                          if (!isSameMonth(day, month, zone)) return <td key={key} role="gridcell" className="p-0" />;
                          const count = counts.get(key) ?? 0;
                          const level = levelOf(count);
                          const holiday = holidayMap.get(key);
                          const today = key === todayKey;
                          const weekend = [0, 6].includes(inZone(day, zone).getDay());
                          const parts = [
                            fmt(day, locale, zone, { weekday: "long", day: "numeric", month: "long", year: "numeric" }),
                            today ? t.today.toLowerCase() : null,
                            holiday ? `${c.holiday.toLowerCase()}${locale === "fr" ? " : " : ": "}${holiday.join(", ")}` : null,
                            count ? t.eventsCount(count) : t.noEvents.toLowerCase(),
                          ].filter(Boolean);
                          const aria = parts.join(", ");
                          return (
                            <td key={key} role="gridcell" aria-current={today ? "date" : undefined} className="p-[1.5px]">
                              <button
                                type="button"
                                data-day={key}
                                data-level={level}
                                data-holiday={holiday ? "" : undefined}
                                tabIndex={key === tabKey ? 0 : -1}
                                aria-label={aria}
                                title={holiday ? holiday.join(", ") : undefined}
                                onClick={() => {
                                  setFocusKey(key);
                                  onDayClick?.(day);
                                }}
                                onFocus={() => setFocusKey(key)}
                                onKeyDown={(e) => onKeyDown(e, day)}
                                className={cn(
                                  "relative mx-auto grid aspect-square w-full max-w-9 place-items-center rounded-md text-[11px] leading-none font-medium tabular-nums transition-colors duration-100 motion-reduce:transition-none",
                                  onDayClick ? "cursor-pointer" : "cursor-default",
                                  FOCUS_RING,
                                  display === "tint" && level > 0 ? LEVELS[level] : "hover:bg-accent",
                                  display === "tint" && level > 0 && level < 4 && "hover:brightness-95 dark:hover:brightness-110",
                                  weekend && !level && !holiday && "text-muted-foreground",
                                  holiday && !(display === "tint" && level === 4) && "font-semibold text-[color-mix(in_srgb,var(--brand-2,var(--primary))_70%,var(--foreground))]",
                                  today && "font-bold inset-ring-2 inset-ring-foreground",
                                )}
                              >
                                <span aria-hidden="true">{fmt(day, locale, zone, { day: "numeric" })}</span>
                                {holiday && (
                                  <span
                                    aria-hidden="true"
                                    className="absolute top-[3px] right-[3px] size-[5px] rounded-full bg-[var(--brand-2,var(--primary))] ring-1 ring-surface-1"
                                  />
                                )}
                                {display === "dots" && count > 0 && (
                                  <span aria-hidden="true" className="absolute bottom-[3px] left-1/2 flex -translate-x-1/2 gap-[2px]">
                                    {Array.from({ length: Math.min(3, level) }, (_, i) => (
                                      <span key={i} className="size-[3px] rounded-full bg-primary" />
                                    ))}
                                  </span>
                                )}
                              </button>
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>
            );
          })}
        </div>
      )}
      {legend && zone && (
        <div role="group" aria-label={c.legend} className="flex flex-wrap items-center gap-x-5 gap-y-2 px-1 text-[12px] text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <span>{c.less}</span>
            {display === "tint" ? (
              LEVELS.map((cls, i) => <span key={i} aria-hidden="true" className={cn("size-3 rounded-[3px]", i === 0 ? "bg-surface-2" : cls)} />)
            ) : (
              [1, 2, 3].map((n) => (
                <span key={n} aria-hidden="true" className="flex size-3 items-end justify-center gap-[1px] pb-[2px]">
                  {Array.from({ length: n }, (_, i) => (
                    <span key={i} className="size-[3px] rounded-full bg-primary" />
                  ))}
                </span>
              ))
            )}
            <span>{c.more}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className="size-3 rounded-[3px] inset-ring-2 inset-ring-foreground" />
            {t.today}
          </span>
          {holidays && holidays.length > 0 && (
            <span className="inline-flex items-center gap-1.5">
              <span aria-hidden="true" className="size-[7px] rounded-full bg-[var(--brand-2,var(--primary))]" />
              {c.holiday}
            </span>
          )}
        </div>
      )}
      <p id={hintId} hidden>
        {c.hint}
      </p>
    </div>
  );
}

export type { CalendarEvent } from "./calendar-core";
