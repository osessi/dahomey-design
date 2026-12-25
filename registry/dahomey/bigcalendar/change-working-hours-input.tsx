"use client";

/**
 * Semaine aux heures d'ouverture réglables, from Big Calendar (https://github.com/lramos33/big-calendar).
 * Copyright (c) 2025 Leonardo Ramos. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import { addDays, format, startOfWeek } from "date-fns";
import { Moon } from "lucide-react";
import { useCalendar } from "./contexts/calendar-context";

import { Button } from "./ui/button";
import { Switch } from "./ui/switch";
import { TimeInput } from "./ui/time-input";

import type { TimeValue } from "react-aria-components";

export function ChangeWorkingHoursInput() {
  const { workingHours, setWorkingHours, t } = useCalendar();

  // The days in the order of the language's week, named by date-fns.
  const days = Array.from({ length: 7 }, (_, i) => {
    const date = addDays(startOfWeek(new Date(), t.week), i);
    return { index: date.getDay(), name: format(date, "EEEE", { locale: t.dfns }) };
  });

  const [localWorkingHours, setLocalWorkingHours] = useState({ ...workingHours });
  const [error, setError] = useState(false);

  const handleToggleDay = (dayId: number) => {
    setLocalWorkingHours(prev => ({
      ...prev,
      [dayId]: prev[dayId].from > 0 || prev[dayId].to > 0 ? { from: 0, to: 0 } : { from: 9, to: 17 },
    }));
  };

  const handleTimeChange = (dayId: number, timeType: "from" | "to", value: TimeValue | null) => {
    if (!value) return;

    setLocalWorkingHours(prev => {
      const updatedDay = { ...prev[dayId], [timeType]: value.hour };
      if (timeType === "to" && value.hour === 0 && updatedDay.from === 0) updatedDay.to = 24;
      return { ...prev, [dayId]: updatedDay };
    });
  };

  const handleSave = () => {
    const updatedWorkingHours = { ...localWorkingHours };

    for (const dayId in updatedWorkingHours) {
      const day = updatedWorkingHours[parseInt(dayId)];
      const isDayActive = localWorkingHours[parseInt(dayId)].from > 0 || localWorkingHours[parseInt(dayId)].to > 0;

      if (isDayActive) {
        if (day.from === 0 && day.to === 0) {
          updatedWorkingHours[dayId] = { from: 0, to: 24 };
        } else if (day.to === 0 && day.from > 0) {
          updatedWorkingHours[dayId] = { ...day, to: 24 };
        }
      } else {
        updatedWorkingHours[dayId] = { from: 0, to: 0 };
      }
    }

    const invalid = Object.values(updatedWorkingHours).some(day => day.to > 0 && day.to <= day.from);
    setError(invalid);
    if (invalid) return;

    setWorkingHours(updatedWorkingHours);
  };

  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm font-semibold">{t.working}</p>
      <p className="text-sm text-muted-foreground">{t.workingHint}</p>

      <div className="space-y-4">
        {days.map(day => {
          const isDayActive = localWorkingHours[day.index].from > 0 || localWorkingHours[day.index].to > 0;

          return (
            <div key={day.index} className="flex min-h-9 flex-wrap items-center gap-x-4 gap-y-2">
              <div className="flex w-40 items-center gap-2">
                <Switch aria-label={day.name} checked={isDayActive} onCheckedChange={() => handleToggleDay(day.index)} />
                <span className="text-sm font-medium first-letter:uppercase inline-block">{day.name}</span>
              </div>

              {isDayActive ? (
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <span>{t.from}</span>
                    <TimeInput
                      label={`${day.name}, ${t.from}`}
                      hourCycle={t.hourCycle}
                      granularity="hour"
                      value={{ hour: localWorkingHours[day.index].from, minute: 0 } as TimeValue}
                      onChange={value => handleTimeChange(day.index, "from", value)}
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <span>{t.to}</span>
                    <TimeInput
                      label={`${day.name}, ${t.to}`}
                      hourCycle={t.hourCycle}
                      granularity="hour"
                      value={{ hour: localWorkingHours[day.index].to % 24, minute: 0 } as TimeValue}
                      onChange={value => handleTimeChange(day.index, "to", value)}
                    />
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Moon className="size-4" />
                  <span>{t.closed}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {error && (
        <p role="alert" className="text-sm text-destructive">
          {t.order}
        </p>
      )}

      <Button type="button" className="mt-2 w-fit" onClick={handleSave}>
        {t.apply}
      </Button>
    </div>
  );
}
