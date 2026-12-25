"use client";

/**
 * Semaine aux heures d'ouverture réglables, from Big Calendar (https://github.com/lramos33/big-calendar).
 * Copyright (c) 2025 Leonardo Ramos. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { createContext, useContext, useState } from "react";

import type { Dispatch, SetStateAction } from "react";
import type { IEvent, IUser } from "../interfaces";
import { calendarCopy, type CalendarCopy, type CalendarLocale } from "../copy";

import type { TBadgeVariant, TVisibleHours, TWorkingHours } from "../types";

interface ICalendarContext {
  /** Words, date formats and first day of the week. */
  t: CalendarCopy;
  selectedDate: Date;
  setSelectedDate: (date: Date | undefined) => void;
  selectedUserId: IUser["id"] | "all";
  setSelectedUserId: (userId: IUser["id"] | "all") => void;
  badgeVariant: TBadgeVariant;
  setBadgeVariant: (variant: TBadgeVariant) => void;
  users: IUser[];
  workingHours: TWorkingHours;
  setWorkingHours: Dispatch<SetStateAction<TWorkingHours>>;
  visibleHours: TVisibleHours;
  setVisibleHours: Dispatch<SetStateAction<TVisibleHours>>;
  events: IEvent[];
  setLocalEvents: Dispatch<SetStateAction<IEvent[]>>;
}

const CalendarContext = createContext<ICalendarContext | null>(null);

const WORKING_HOURS: TWorkingHours = {
  0: { from: 0, to: 0 },
  1: { from: 8, to: 17 },
  2: { from: 8, to: 17 },
  3: { from: 8, to: 17 },
  4: { from: 8, to: 17 },
  5: { from: 8, to: 17 },
  6: { from: 8, to: 12 },
};

const VISIBLE_HOURS = { from: 7, to: 18 };

interface ICalendarProviderProps {
  children: React.ReactNode;
  users: IUser[];
  events: IEvent[];
  /** Words and dates: French (Monday first) or English (Sunday first). Default: French. */
  locale?: CalendarLocale;
  defaultDate?: Date;
  defaultVisibleHours?: TVisibleHours;
  /** Open hours by weekday (0 is Sunday); { from: 0, to: 0 } is a closed day. */
  defaultWorkingHours?: TWorkingHours;
  defaultBadgeVariant?: TBadgeVariant;
}

export function CalendarProvider({
  children,
  users,
  events,
  locale = "fr",
  defaultDate,
  defaultVisibleHours = VISIBLE_HOURS,
  defaultWorkingHours = WORKING_HOURS,
  defaultBadgeVariant = "colored",
}: ICalendarProviderProps) {
  const [badgeVariant, setBadgeVariant] = useState<TBadgeVariant>(defaultBadgeVariant);
  const [visibleHours, setVisibleHours] = useState<TVisibleHours>(defaultVisibleHours);
  const [workingHours, setWorkingHours] = useState<TWorkingHours>(defaultWorkingHours);

  const [selectedDate, setSelectedDate] = useState(() => defaultDate ?? new Date());
  const [selectedUserId, setSelectedUserId] = useState<IUser["id"] | "all">("all");

  // This localEvents doesn't need to exists in a real scenario.
  // It's used here just to simulate the update of the events.
  // In a real scenario, the events would be updated in the backend
  // and the request that fetches the events should be refetched
  const [localEvents, setLocalEvents] = useState<IEvent[]>(events);

  const handleSelectDate = (date: Date | undefined) => {
    if (!date) return;
    setSelectedDate(date);
  };

  return (
    <CalendarContext.Provider
      value={{
        t: calendarCopy(locale),
        selectedDate,
        setSelectedDate: handleSelectDate,
        selectedUserId,
        setSelectedUserId,
        badgeVariant,
        setBadgeVariant,
        users,
        visibleHours,
        setVisibleHours,
        workingHours,
        setWorkingHours,
        // If you go to the refetch approach, you can remove the localEvents and pass the events directly
        events: localEvents,
        setLocalEvents,
      }}
    >
      {children}
    </CalendarContext.Provider>
  );
}

export function useCalendar(): ICalendarContext {
  const context = useContext(CalendarContext);
  if (!context) throw new Error("useCalendar must be used within a CalendarProvider.");
  return context;
}
