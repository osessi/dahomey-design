/*
 * CalendarDay: one day on an hour grid, or a few days side by side with `days`.
 */
"use client";

import { type CalendarViewProps, TimeView } from "./time-view";

export type CalendarDayProps = CalendarViewProps & {
  /** Show this many consecutive days instead of one (a 3-day view). */
  days?: number;
};

export function CalendarDay({ days, ...props }: CalendarDayProps) {
  return days && days > 1 ? <TimeView mode="days" days={days} {...props} /> : <TimeView mode="day" {...props} />;
}

export type { CalendarEvent, Occurrence } from "./calendar-core";
