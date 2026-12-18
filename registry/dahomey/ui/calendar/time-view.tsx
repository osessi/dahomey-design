/*
 * The week and day views: a header (title, today, previous, next) over a TimeGrid, with the
 * date and the events controlled or not.
 */
"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { type CalendarEvent, type Occurrence, isSameDay, nextDays, stepDate, weekDays } from "./calendar-core";
import { CalendarHeader } from "./calendar-header";
import { formatLongDay, formatWeekRange, strings } from "./calendar-i18n";
import {
  type CalendarBaseProps,
  type EventsStateProps,
  draftEvent,
  useCalendarSettings,
  useControllableState,
  useEventsState,
  useNow,
} from "./calendar-ui";
import { TimeGrid, type TimeGridProps, type TimeRangeDraft } from "./time-grid";

export type CalendarViewProps = CalendarBaseProps &
  EventsStateProps & {
    /** The date shown (any instant in the week or day). Controlled. */
    date?: Date;
    /** Initial date when uncontrolled. Default: today. */
    defaultDate?: Date;
    onDateChange?: (date: Date) => void;
    /**
     * Fires when time is dragged or picked on empty space. Leave it out and the view adds an
     * untitled event itself (through `onEventsChange`).
     */
    onEventCreate?: (draft: TimeRangeDraft) => void;
    /** Fires after an event was moved or resized (the whole series for a repeat). */
    onEventChange?: (event: CalendarEvent) => void;
    onEventClick?: (occurrence: Occurrence, element: HTMLElement) => void;
    /** Show the header with the title and navigation. Default true. */
    header?: boolean;
    /** Extra controls in the header. */
    headerActions?: React.ReactNode;
    className?: string;
    /** Classes of the grid (its height: `h-[640px]` by default). */
    gridClassName?: string;
  } & Pick<TimeGridProps, "hourHeight" | "step" | "readOnly" | "draft" | "selectedKey" | "scrollTo" | "hideAllDay" | "onDayClick">;

export function TimeView({
  mode,
  days: dayCount = 3,
  date,
  defaultDate,
  onDateChange,
  events,
  defaultEvents,
  onEventsChange,
  onEventCreate,
  onEventChange,
  onEventClick,
  header = true,
  headerActions,
  className,
  gridClassName,
  ...rest
}: CalendarViewProps & { mode: "week" | "day" | "days"; days?: number }) {
  const { locale, zone, weekStartsOn } = useCalendarSettings(rest);
  const t = strings(locale);
  const now = useNow(60_000);
  const [current, setCurrent] = useControllableState<Date>(date, () => defaultDate ?? new Date(), onDateChange);
  const state = useEventsState({ events, defaultEvents, onEventsChange });

  const days = React.useMemo(
    () => (mode === "week" ? weekDays(current, weekStartsOn, zone) : nextDays(current, mode === "day" ? 1 : dayCount, zone)),
    [mode, current, weekStartsOn, zone, dayCount],
  );
  const unit = mode === "week" ? "week" : "day";
  const amount = mode === "days" ? dayCount : 1;
  const title = mode === "day" ? capitalize(formatLongDay(current, locale, zone)) : formatWeekRange(days[0], days[days.length - 1], locale, zone);
  const showsToday = now ? days.some((d) => isSameDay(d, now, zone)) : false;

  const { locale: _l, timeZone: _z, weekStartsOn: _w, ...gridProps } = rest;
  void _l;
  void _z;
  void _w;

  return (
    <div className={cn("grid min-w-0 gap-3", className)}>
      {header && (
        <CalendarHeader
          title={zone ? title : ""}
          locale={locale}
          onToday={() => setCurrent(new Date())}
          onPrevious={() => setCurrent(stepDate(current, unit, -amount, zone))}
          onNext={() => setCurrent(stepDate(current, unit, amount, zone))}
          todayDisabled={showsToday}
        >
          {headerActions}
        </CalendarHeader>
      )}
      <TimeGrid
        {...gridProps}
        locale={locale}
        timeZone={zone}
        days={days}
        events={state.events}
        label={title}
        className={gridClassName}
        onCreate={(draft) => (onEventCreate ? onEventCreate(draft) : state.upsert(draftEvent(draft, t.newEvent)))}
        onEventChange={(event) => {
          state.upsert(event);
          onEventChange?.(event);
        }}
        onEventClick={onEventClick}
      />
    </div>
  );
}

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
