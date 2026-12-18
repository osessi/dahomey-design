/*
 * Agenda: the events of a period as a list, grouped by day, with the time, the colour, the
 * place and the guests. Empty days are skipped; today is marked.
 */
"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { type CalendarEvent, type Occurrence, dayKey, dayStart, expandEvents, isAllDayLike, isSameDay, shiftDays, stepDate } from "./calendar-core";
import { CalendarHeader } from "./calendar-header";
import { fmt, formatDate, formatTime, strings } from "./calendar-i18n";
import {
  type CalendarBaseProps,
  FOCUS_RING,
  type EventsStateProps,
  Icons,
  eventStyle,
  useCalendarSettings,
  useControllableState,
  useEventsState,
  useNow,
} from "./calendar-ui";

export type AgendaProps = CalendarBaseProps &
  EventsStateProps & {
    /** First day listed. Controlled. */
    date?: Date;
    defaultDate?: Date;
    onDateChange?: (date: Date) => void;
    /** Days covered from `date`. Default 30. */
    days?: number;
    onEventClick?: (occurrence: Occurrence, element: HTMLElement) => void;
    header?: boolean;
    headerActions?: React.ReactNode;
    /** Shown when the period has no event. */
    empty?: React.ReactNode;
    selectedKey?: string | null;
    className?: string;
    /** Classes of the scrolling list (its height: `max-h-[640px]` by default). */
    listClassName?: string;
  };

export function Agenda({
  date,
  defaultDate,
  onDateChange,
  days = 30,
  events,
  defaultEvents,
  onEventsChange,
  onEventClick,
  header = true,
  headerActions,
  empty,
  selectedKey,
  className,
  listClassName,
  ...base
}: AgendaProps) {
  const { locale, zone } = useCalendarSettings(base);
  const t = strings(locale);
  const now = useNow(60_000);
  const [current, setCurrent] = useControllableState<Date>(date, () => defaultDate ?? new Date(), onDateChange);
  const state = useEventsState({ events, defaultEvents, onEventsChange });

  const from = dayStart(current, zone);
  const to = shiftDays(from, days, zone);
  const fromMs = from.getTime();
  const toMs = to.getTime();
  const groups = React.useMemo(() => {
    if (!zone) return [];
    const map = new Map<string, { day: Date; items: Occurrence[] }>();
    for (const occ of expandEvents(state.events, from, to, zone)) {
      // A multi-day event shows on each of its days in the period.
      const first = occ.start < from ? from : dayStart(occ.start, zone);
      for (let d = first; d < occ.end && d < to; d = shiftDays(d, 1, zone)) {
        const key = dayKey(d, zone);
        if (!map.has(key)) map.set(key, { day: d, items: [] });
        map.get(key)!.items.push(occ);
      }
    }
    return [...map.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([key, g]) => ({ key, ...g }));
  }, [state.events, fromMs, toMs, zone]); // eslint-disable-line react-hooks/exhaustive-deps

  const title = zone ? `${formatDate(from, locale, zone)} – ${formatDate(shiftDays(to, -1, zone), locale, zone)}` : "";

  return (
    <div className={cn("grid min-w-0 gap-3", className)}>
      {header && (
        <CalendarHeader
          title={title}
          locale={locale}
          onToday={() => setCurrent(new Date())}
          onPrevious={() => setCurrent(stepDate(current, "day", -days, zone))}
          onNext={() => setCurrent(stepDate(current, "day", days, zone))}
          todayDisabled={now ? isSameDay(now, current, zone) : false}
        >
          {headerActions}
        </CalendarHeader>
      )}
      <div className={cn("@container max-h-[640px] min-h-0 overflow-y-auto rounded-xl bg-surface-1 [scrollbar-width:thin]", listClassName)}>
        {!zone ? (
          <div className="h-40" aria-busy="true" />
        ) : groups.length === 0 ? (
          (empty ?? (
            <div className="grid place-items-center gap-1 px-6 py-16 text-center">
              <span className="mb-2 grid size-10 place-items-center rounded-full bg-surface-2 text-muted-foreground">{Icons.calendar("size-5")}</span>
              <p className="text-sm font-semibold">{t.noEvents}</p>
              <p className="text-[13px] text-muted-foreground">{t.noEventsHint}</p>
            </div>
          ))
        ) : (
          <ol aria-label={title} className="divide-y divide-[var(--border)]">
            {groups.map(({ key, day, items }) => {
              const today = now ? isSameDay(day, now, zone) : false;
              const label = fmt(day, locale, zone, { weekday: "long", day: "numeric", month: "long" });
              return (
                <li key={key} className="grid gap-x-4 gap-y-1 px-3 py-3 @[34rem]:grid-cols-[112px_minmax(0,1fr)] @[34rem]:px-4">
                  <h3 className="flex items-baseline gap-2 @[34rem]:sticky @[34rem]:top-3 @[34rem]:self-start" aria-label={`${label}${today ? `, ${t.today.toLowerCase()}` : ""}`}>
                    <span
                      aria-hidden="true"
                      className={cn(
                        "grid size-8 shrink-0 place-items-center rounded-full text-[17px] font-semibold tabular-nums",
                        today && "bg-primary text-primary-foreground",
                      )}
                    >
                      {fmt(day, locale, zone, { day: "numeric" })}
                    </span>
                    <span aria-hidden="true" className={cn("text-[12px] font-medium uppercase tracking-wide", today ? "text-primary" : "text-muted-foreground")}>
                      {fmt(day, locale, zone, { month: "short", weekday: "short" }).replace(/\./g, "")}
                    </span>
                  </h3>
                  <ul className="grid gap-1">
                    {items.map((o) => (
                      <li key={`${o.key}-${key}`}>
                        <button
                          type="button"
                          data-selected={selectedKey === o.key || undefined}
                          onClick={(e) => onEventClick?.(o, e.currentTarget)}
                          style={eventStyle(o.color)}
                          className={cn(
                            "group/row flex w-full cursor-pointer items-start gap-3 rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-accent/70 data-selected:bg-accent",
                            FOCUS_RING,
                          )}
                        >
                          <span className="mt-0.5 w-[92px] shrink-0 text-[12px] text-muted-foreground tabular-nums">
                            {isAllDayLike(o) || o.allDay ? t.allDayLong : `${formatTime(o.start, locale, zone)} – ${formatTime(o.end, locale, zone)}`}
                          </span>
                          <span aria-hidden="true" className="mt-[5px] size-2.5 shrink-0 rounded-full bg-[var(--ev)]" />
                          <span className="grid min-w-0 flex-1 gap-0.5">
                            <span className="truncate text-[13px] font-semibold">{o.title || t.untitled}</span>
                            {(o.location || o.guests?.length) && (
                              <span className="flex min-w-0 items-center gap-3 text-[12px] text-muted-foreground">
                                {o.location && (
                                  <span className="flex min-w-0 items-center gap-1">
                                    {Icons.pin("size-3.5")}
                                    <span className="truncate">{o.location}</span>
                                  </span>
                                )}
                                {o.guests?.length ? (
                                  <span className="flex shrink-0 items-center gap-1">
                                    {Icons.users("size-3.5")}
                                    {o.guests.length}
                                  </span>
                                ) : null}
                              </span>
                            )}
                          </span>
                          {o.recurrence && <span className="mt-0.5 shrink-0 text-muted-foreground">{Icons.repeat("size-3.5")}</span>}
                        </button>
                      </li>
                    ))}
                  </ul>
                </li>
              );
            })}
          </ol>
        )}
      </div>
    </div>
  );
}

export type { CalendarEvent, Occurrence };
