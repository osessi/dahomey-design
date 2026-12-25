/**
 * Semaine aux heures d'ouverture réglables, from Big Calendar (https://github.com/lramos33/big-calendar).
 * Copyright (c) 2025 Leonardo Ramos. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { format, isSameDay } from "date-fns";

import { useCalendar } from "../contexts/calendar-context";
import { useEffect, useState } from "react";

interface IProps {
  /** The days shown: the line is only drawn when today is one of them. */
  days: Date[];
  firstVisibleHour: number;
  lastVisibleHour: number;
}

export function CalendarTimeline({ days, firstVisibleHour, lastVisibleHour }: IProps) {
  const { t } = useCalendar();
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60 * 1000);
    return () => clearInterval(timer);
  }, []);

  const getCurrentTimePosition = () => {
    const minutes = currentTime.getHours() * 60 + currentTime.getMinutes();

    const visibleStartMinutes = firstVisibleHour * 60;
    const visibleEndMinutes = lastVisibleHour * 60;
    const visibleRangeMinutes = visibleEndMinutes - visibleStartMinutes;

    return ((minutes - visibleStartMinutes) / visibleRangeMinutes) * 100;
  };

  const formatCurrentTime = () => {
    return format(currentTime, t.time, { locale: t.dfns });
  };

  const currentHour = currentTime.getHours();
  if (!days.some(day => isSameDay(day, currentTime)) || currentHour < firstVisibleHour || currentHour >= lastVisibleHour) return null;

  return (
    <div data-slot="now-line" className="pointer-events-none absolute inset-x-0 z-20 border-t border-primary" style={{ top: `${getCurrentTimePosition()}%` }}>
      <div className="absolute left-0 top-0 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary"></div>
      <div className="absolute -left-18 flex w-16 -translate-y-1/2 justify-end bg-background pr-1 text-xs font-medium text-foreground">{formatCurrentTime()}</div>
    </div>
  );
}
