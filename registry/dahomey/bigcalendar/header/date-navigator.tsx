/**
 * Semaine aux heures d'ouverture réglables, from Big Calendar (https://github.com/lramos33/big-calendar).
 * Copyright (c) 2025 Leonardo Ramos. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { formatDate } from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { useCalendar } from "../contexts/calendar-context";

import { Badge } from "../ui/badge";
import { Button } from "../ui/button";

import { navigateDate, rangeText } from "../helpers";

import type { IEvent } from "../interfaces";
import type { TCalendarView } from "../types";

interface IProps {
  view: TCalendarView;
  events: IEvent[];
}

export function DateNavigator({ view, events }: IProps) {
  const { selectedDate, setSelectedDate, t } = useCalendar();

  const month = formatDate(selectedDate, "MMMM", { locale: t.dfns });
  const year = selectedDate.getFullYear();

  const handlePrevious = () => setSelectedDate(navigateDate(selectedDate, view, "previous"));
  const handleNext = () => setSelectedDate(navigateDate(selectedDate, view, "next"));

  return (
    <div className="space-y-0.5">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <span className="text-lg font-semibold first-letter:uppercase inline-block">
          {month} {year}
        </span>
        <Badge variant="outline" className="whitespace-nowrap px-1.5">
          {t.count(events.length)}
        </Badge>
      </div>

      <div className="flex items-center gap-2">
        <Button variant="outline" className="size-6.5 px-0 [&_svg]:size-4.5" aria-label={t.previous} onClick={handlePrevious}>
          <ChevronLeft />
        </Button>

        <p aria-live="polite" className="text-sm text-muted-foreground">{rangeText(view, selectedDate, t)}</p>

        <Button variant="outline" className="size-6.5 px-0 [&_svg]:size-4.5" aria-label={t.next} onClick={handleNext}>
          <ChevronRight />
        </Button>
      </div>
    </div>
  );
}
