"use client";

/**
 * Semaine aux heures d'ouverture réglables, from Big Calendar (https://github.com/lramos33/big-calendar).
 * Copyright (c) 2025 Leonardo Ramos. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { endOfWeek, isSameDay, parseISO, startOfWeek } from "date-fns";
import { Settings } from "lucide-react";

import { useCalendar } from "./contexts/calendar-context";

import { CalendarHeader } from "./header/calendar-header";
import { CalendarDayView } from "./week-and-day-view/calendar-day-view";
import { CalendarWeekView } from "./week-and-day-view/calendar-week-view";

import { ChangeBadgeVariantInput } from "./change-badge-variant-input";
import { ChangeVisibleHoursInput } from "./change-visible-hours-input";
import { ChangeWorkingHoursInput } from "./change-working-hours-input";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "./ui/accordion";

import type { TCalendarView } from "./types";

interface IProps {
  /** The view shown first. Default: the week. */
  defaultView?: TCalendarView;
  /** Show the settings (event style, visible hours, working hours) under the calendar. Default: true. */
  settings?: boolean;
  /** Open the settings at first. */
  defaultSettingsOpen?: boolean;
}

export function ClientContainer({ defaultView = "week", settings = true, defaultSettingsOpen = false }: IProps) {
  const { selectedDate, selectedUserId, events, t } = useCalendar();
  const [chosen, setView] = useState<TCalendarView>(defaultView);

  // Seven columns do not fit a narrow container: the day shows there.
  const root = useRef<HTMLDivElement>(null);
  const [narrow, setNarrow] = useState(false);
  useLayoutEffect(() => {
    if (!root.current) return;
    const observer = new ResizeObserver(([entry]) => setNarrow(entry.contentRect.width < 560));
    observer.observe(root.current);
    return () => observer.disconnect();
  }, []);
  const view = narrow ? "day" : chosen;

  const filteredEvents = useMemo(() => {
    return events.filter(event => {
      const eventStartDate = parseISO(event.startDate);
      const eventEndDate = parseISO(event.endDate);

      if (view === "week") {
        const weekStart = startOfWeek(selectedDate, t.week);
        const weekEnd = endOfWeek(selectedDate, t.week);

        const isInSelectedWeek = eventStartDate <= weekEnd && eventEndDate >= weekStart;
        const isUserMatch = selectedUserId === "all" || event.user.id === selectedUserId;
        return isInSelectedWeek && isUserMatch;
      }

      const dayStart = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate(), 0, 0, 0);
      const dayEnd = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate(), 23, 59, 59);
      const isInSelectedDay = eventStartDate <= dayEnd && eventEndDate >= dayStart;
      const isUserMatch = selectedUserId === "all" || event.user.id === selectedUserId;
      return isInSelectedDay && isUserMatch;
    });
  }, [selectedDate, selectedUserId, events, view, t]);

  const singleDayEvents = filteredEvents.filter(event => {
    const startDate = parseISO(event.startDate);
    const endDate = parseISO(event.endDate);
    return isSameDay(startDate, endDate);
  });

  const multiDayEvents = filteredEvents.filter(event => {
    const startDate = parseISO(event.startDate);
    const endDate = parseISO(event.endDate);
    return !isSameDay(startDate, endDate);
  });

  return (
    <div ref={root} data-slot="working-hours-calendar" className="@container isolate flex w-full min-w-0 flex-col gap-4 text-foreground">
      <div className="overflow-hidden rounded-xl border bg-background">
        <CalendarHeader view={view} onViewChange={setView} narrow={narrow} events={filteredEvents} />

        {view === "day" && <CalendarDayView singleDayEvents={singleDayEvents} multiDayEvents={multiDayEvents} />}
        {view === "week" && <CalendarWeekView singleDayEvents={singleDayEvents} multiDayEvents={multiDayEvents} />}
      </div>

      {settings && (
        <Accordion type="single" collapsible defaultValue={defaultSettingsOpen ? "item-1" : undefined}>
          <AccordionItem value="item-1" className="border-none">
            <AccordionTrigger className="flex-none gap-2 rounded-md py-0 outline-none hover:no-underline focus-visible:ring-2 focus-visible:ring-ring">
              <span className="flex items-center gap-2">
                <Settings aria-hidden="true" className="size-4" />
                <span className="text-base font-semibold">{t.settings}</span>
              </span>
            </AccordionTrigger>

            <AccordionContent>
              <div className="mt-4 flex flex-col gap-6 px-1">
                <ChangeBadgeVariantInput />
                <ChangeVisibleHoursInput />
                <ChangeWorkingHoursInput />
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      )}
    </div>
  );
}
