/*
 * CalendarWeek: seven days on an hour grid. Drag to create, move and resize; Monday first in
 * French, Sunday in English.
 */
"use client";

import { type CalendarViewProps, TimeView } from "./time-view";

export type CalendarWeekProps = CalendarViewProps;

export function CalendarWeek(props: CalendarWeekProps) {
  return <TimeView mode="week" {...props} />;
}

export type { CalendarEvent, Occurrence } from "./calendar-core";
