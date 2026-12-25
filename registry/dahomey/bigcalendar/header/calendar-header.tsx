/**
 * Semaine aux heures d'ouverture réglables, from Big Calendar (https://github.com/lramos33/big-calendar).
 * Copyright (c) 2025 Leonardo Ramos. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Columns, List } from "lucide-react";

import { Button } from "../ui/button";

import { UserSelect } from "./user-select";
import { TodayButton } from "./today-button";
import { DateNavigator } from "./date-navigator";

import { useCalendar } from "../contexts/calendar-context";

import type { IEvent } from "../interfaces";
import type { TCalendarView } from "../types";

interface IProps {
  view: TCalendarView;
  onViewChange: (view: TCalendarView) => void;
  /** No room for the week: the switch is left out. */
  narrow?: boolean;
  events: IEvent[];
}

export function CalendarHeader({ view, onViewChange, narrow, events }: IProps) {
  const { t } = useCalendar();

  return (
    <div className="flex flex-col gap-4 border-b p-4 @3xl:flex-row @3xl:items-center @3xl:justify-between">
      <div className="flex items-center gap-3">
        <TodayButton />
        <DateNavigator view={view} events={events} />
      </div>

      <div className="flex items-center gap-1.5">
        <div className="flex w-full items-center gap-1.5">
          {!narrow && (
            <div role="group" aria-label={t.view} className="inline-flex">
              <Button
                type="button"
                aria-label={t.day}
                aria-pressed={view === "day"}
                title={t.day}
                size="icon"
                variant={view === "day" ? "default" : "outline"}
                className="rounded-r-none focus-visible:z-10 [&_svg]:size-5"
                onClick={() => onViewChange("day")}
              >
                <List strokeWidth={1.8} />
              </Button>

              <Button
                type="button"
                aria-label={t.weekView}
                aria-pressed={view === "week"}
                title={t.weekView}
                size="icon"
                variant={view === "week" ? "default" : "outline"}
                className="-ml-px rounded-l-none focus-visible:z-10 [&_svg]:size-5"
                onClick={() => onViewChange("week")}
              >
                <Columns strokeWidth={1.8} />
              </Button>
            </div>
          )}

          <UserSelect />
        </div>
      </div>
    </div>
  );
}
