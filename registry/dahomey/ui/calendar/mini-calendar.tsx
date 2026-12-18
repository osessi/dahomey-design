/*
 * MiniCalendar: a month grid to pick a day or a range (one or two months side by side).
 * ARIA grid as in the WAI date picker pattern: arrows move a day or a week, Home and End go
 * to the week's ends, Page Up and Page Down change month (with Shift, year), Enter picks.
 */
"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import {
  type DateRange,
  dayKey,
  dayStart,
  isSameMonth,
  monthGrid,
  orderRange,
  shiftDays,
  stepDate,
  weekdayOrder,
} from "./calendar-core";
import { fmt, formatMonth, strings, weekdayNames } from "./calendar-i18n";
import { type CalendarBaseProps, FOCUS_RING, IconButton, Icons, useCalendarSettings, useControllableState, useNow } from "./calendar-ui";

type SingleProps = {
  mode?: "single";
  value?: Date | null;
  defaultValue?: Date | null;
  onChange?: (value: Date | null) => void;
};

type RangeProps = {
  mode: "range";
  value?: DateRange | null;
  defaultValue?: DateRange | null;
  /** Fires once both ends are picked. */
  onChange?: (value: DateRange | null) => void;
};

export type MiniCalendarProps = CalendarBaseProps &
  (SingleProps | RangeProps) & {
    /** The month shown first. Controlled. */
    month?: Date;
    defaultMonth?: Date;
    onMonthChange?: (month: Date) => void;
    /** 1 or 2 months side by side. */
    numberOfMonths?: 1 | 2;
    /** Days that cannot be picked. */
    isDisabled?: (day: Date) => boolean;
    min?: Date;
    max?: Date;
    /** Days with a dot under the number (events, open slots…). */
    isMarked?: (day: Date) => boolean;
    /** Show the days of the previous and next months. Default true. */
    showOutsideDays?: boolean;
    /** sm: 32 px days, md: 36 px (default). */
    size?: "sm" | "md";
    className?: string;
  };

export function MiniCalendar(props: MiniCalendarProps) {
  const { locale, zone, weekStartsOn } = useCalendarSettings(props);
  const t = strings(locale);
  const now = useNow(60_000);
  const { numberOfMonths = 1, isDisabled, min, max, isMarked, showOutsideDays = true, size = "md", className } = props;
  const range = props.mode === "range";

  const [single, setSingle] = useControllableState<Date | null>(
    range ? undefined : (props as SingleProps).value,
    range ? null : ((props as SingleProps).defaultValue ?? null),
    range ? undefined : (props as SingleProps).onChange,
  );
  const [picked, setPicked] = useControllableState<DateRange | null>(
    range ? (props as RangeProps).value : undefined,
    range ? ((props as RangeProps).defaultValue ?? null) : null,
    range ? (props as RangeProps).onChange : undefined,
  );
  const [anchor, setAnchor] = React.useState<Date | null>(null);
  const [hover, setHover] = React.useState<Date | null>(null);

  const initial = (range ? picked?.from : single) ?? props.defaultMonth ?? new Date();
  const [month, setMonth] = useControllableState<Date>(props.month, () => initial, props.onMonthChange);
  const [focusKey, setFocusKey] = React.useState<string | null>(null);
  const root = React.useRef<HTMLDivElement>(null);
  const focusNext = React.useRef(false);
  const titleId = React.useId();

  React.useEffect(() => {
    if (!focusNext.current || !focusKey) return;
    focusNext.current = false;
    root.current?.querySelector<HTMLElement>(`[data-day="${focusKey}"]`)?.focus();
  });

  const months = Array.from({ length: numberOfMonths }, (_, i) => stepDate(month, "month", i, zone));
  const minKey = min ? dayKey(min, zone) : null;
  const maxKey = max ? dayKey(max, zone) : null;
  const disabled = (d: Date) => {
    const k = dayKey(d, zone);
    return Boolean((minKey && k < minKey) || (maxKey && k > maxKey) || isDisabled?.(d));
  };

  // The range drawn: the picked one, or the one being picked under the pointer.
  const shown: DateRange | null = anchor ? orderRange(anchor, hover ?? anchor) : range ? picked : null;
  const fromKey = shown ? dayKey(shown.from, zone) : null;
  const toKey = shown ? dayKey(shown.to, zone) : null;
  const selectedKey = !range && single ? dayKey(single, zone) : null;
  const todayKey = now ? dayKey(now, zone) : "";

  const visibleKeys = new Set(months.flatMap((m) => monthGrid(m, weekStartsOn, zone).flat().filter((d) => isSameMonth(d, m, zone)).map((d) => dayKey(d, zone))));
  const tabKey =
    focusKey && visibleKeys.has(focusKey)
      ? focusKey
      : [selectedKey, fromKey, todayKey].find((k) => k && visibleKeys.has(k)) ?? dayKey(monthStart(month, zone), zone);

  const pick = (day: Date) => {
    if (disabled(day)) return;
    const d = dayStart(day, zone);
    if (!range) {
      setSingle(selectedKey === dayKey(d, zone) ? single : d);
      return;
    }
    if (!anchor) {
      setAnchor(d);
      setHover(d);
      return;
    }
    setPicked(orderRange(anchor, d));
    setAnchor(null);
    setHover(null);
  };

  const moveFocus = (day: Date) => {
    const last = months[months.length - 1];
    if (day < monthStart(months[0], zone)) setMonth(monthStart(day, zone));
    else if (day > shiftDays(monthStart(stepDate(last, "month", 1, zone), zone), -1, zone))
      setMonth(stepDate(monthStart(day, zone), "month", -(numberOfMonths - 1), zone));
    focusNext.current = true;
    setFocusKey(dayKey(day, zone));
    if (anchor) setHover(day);
  };

  const onKeyDown = (e: React.KeyboardEvent, day: Date) => {
    const order = weekdayOrder(weekStartsOn);
    const pos = order.indexOf(fromKeyDay(day, zone));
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
      moveFocus(moves[e.key]());
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      pick(day);
    } else if (e.key === "Escape" && anchor) {
      e.stopPropagation();
      setAnchor(null);
      setHover(null);
    }
  };

  const names = weekdayNames(locale, "short");
  const longNames = weekdayNames(locale, "long");
  const order = weekdayOrder(weekStartsOn);
  const cell = size === "sm" ? "size-8 text-[12px]" : "size-9 text-[13px]";

  if (!zone) return <div className={cn("h-[300px]", className)} aria-busy="true" />;

  return (
    <div ref={root} className={cn("inline-grid gap-3 select-none", className)}>
      <div className={cn("grid gap-6", numberOfMonths === 2 && "sm:grid-cols-2")}>
        {months.map((m, mi) => {
          const weeks = monthGrid(m, weekStartsOn, zone);
          const id = `${titleId}-${mi}`;
          return (
            <div key={dayKey(m, zone)} className={cn("grid content-start gap-2", mi > 0 && "hidden sm:grid")}>
              <div className="flex h-8 items-center justify-between gap-2">
                {mi === 0 ? (
                  <IconButton label={t.previous} onClick={() => setMonth(stepDate(month, "month", -1, zone))} className="size-8">
                    {Icons.left()}
                  </IconButton>
                ) : (
                  <span className="size-8" />
                )}
                <h3 id={id} aria-live="polite" className="text-[13px] font-semibold">
                  {formatMonth(m, locale, zone)}
                </h3>
                {mi === months.length - 1 ? (
                  <IconButton label={t.next} onClick={() => setMonth(stepDate(month, "month", 1, zone))} className="size-8">
                    {Icons.right()}
                  </IconButton>
                ) : (
                  <span className="hidden size-8 sm:block" />
                )}
                {mi === 0 && months.length > 1 && (
                  <IconButton label={t.next} onClick={() => setMonth(stepDate(month, "month", 1, zone))} className="size-8 sm:hidden">
                    {Icons.right()}
                  </IconButton>
                )}
              </div>
              <table role="grid" aria-labelledby={id} className="border-collapse">
                <thead>
                  <tr>
                    {order.map((wd) => (
                      <th key={wd} scope="col" abbr={longNames[wd]} className={cn("p-0 pb-1 text-center text-[11px] font-medium text-muted-foreground", cell.split(" ")[0])}>
                        {names[wd].replace(".", "").slice(0, 2)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {weeks.map((week) => (
                    <tr key={dayKey(week[0], zone)}>
                      {week.map((day, i) => {
                        const key = dayKey(day, zone);
                        const outside = !isSameMonth(day, m, zone);
                        if (outside && (!showOutsideDays || numberOfMonths > 1)) return <td key={key} role="gridcell" className="p-0" />;
                        const off = disabled(day);
                        const isFrom = key === fromKey;
                        const isTo = key === toKey;
                        const inRange = fromKey && toKey ? key >= fromKey && key <= toKey : false;
                        const selected = key === selectedKey || isFrom || isTo;
                        const today = key === todayKey;
                        const band = inRange && fromKey !== toKey;
                        return (
                          <td
                            key={key}
                            role="gridcell"
                            aria-selected={selected || inRange || undefined}
                            className={cn(
                              "relative p-0 py-px",
                              band && "bg-[color-mix(in_srgb,var(--primary)_14%,transparent)]",
                              band && (isFrom || i === 0 || key.endsWith("-01")) && "rounded-l-full",
                              band && (isTo || i === 6 || !isSameMonth(shiftDays(day, 1, zone), m, zone)) && "rounded-r-full",
                            )}
                          >
                            <button
                              type="button"
                              data-day={key}
                              tabIndex={key === tabKey && !outside ? 0 : -1}
                              disabled={off}
                              aria-current={today ? "date" : undefined}
                              aria-label={`${fmt(day, locale, zone, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}${
                                range && isFrom ? `, ${t.rangeStart.toLowerCase()}` : range && isTo ? `, ${t.rangeEnd.toLowerCase()}` : ""
                              }`}
                              onClick={() => pick(day)}
                              onFocus={() => setFocusKey(key)}
                              onPointerEnter={() => anchor && setHover(day)}
                              onKeyDown={(e) => onKeyDown(e, day)}
                              className={cn(
                                "relative mx-auto grid cursor-pointer place-items-center rounded-full font-medium tabular-nums transition-colors duration-100 motion-reduce:transition-none",
                                cell,
                                FOCUS_RING,
                                !selected && "hover:bg-accent",
                                outside && "text-muted-foreground",
                                today && !selected && "text-primary font-semibold",
                                selected && "bg-primary font-semibold text-primary-foreground",
                                off && "cursor-not-allowed text-muted-foreground/45 hover:bg-transparent",
                              )}
                            >
                              {fmt(day, locale, zone, { day: "numeric" })}
                              {isMarked?.(day) && !off && (
                                <span
                                  aria-hidden="true"
                                  className={cn("absolute bottom-1 left-1/2 size-1 -translate-x-1/2 rounded-full", selected ? "bg-primary-foreground" : "bg-primary")}
                                />
                              )}
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function monthStart(date: Date, zone?: string): Date {
  return dayStart(shiftDays(date, 1 - Number(dayKey(date, zone).slice(8)), zone), zone);
}

function fromKeyDay(day: Date, zone?: string) {
  const [y, m, d] = dayKey(day, zone).split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay() as 0 | 1 | 2 | 3 | 4 | 5 | 6;
}

export type { DateRange };
