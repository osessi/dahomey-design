"use client";

/**
 * Semaine aux heures d'ouverture réglables, from Big Calendar (https://github.com/lramos33/big-calendar).
 * Copyright (c) 2025 Leonardo Ramos. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";

import { useCalendar } from "./contexts/calendar-context";

import { Button } from "./ui/button";
import { TimeInput } from "./ui/time-input";

import type { TimeValue } from "react-aria-components";

export function ChangeVisibleHoursInput() {
  const { visibleHours, setVisibleHours, t } = useCalendar();

  const [from, setFrom] = useState<{ hour: number; minute: number }>({ hour: visibleHours.from, minute: 0 });
  const [to, setTo] = useState<{ hour: number; minute: number }>({ hour: visibleHours.to % 24, minute: 0 });
  const [error, setError] = useState(false);

  const handleApply = () => {
    const toHour = to.hour === 0 ? 24 : to.hour;
    setError(toHour <= from.hour);
    if (toHour <= from.hour) return;
    setVisibleHours({ from: from.hour, to: toHour });
  };

  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm font-semibold">{t.visible}</p>
      <p className="text-sm text-muted-foreground">{t.visibleHint}</p>

      <div className="flex items-center gap-4">
        <p>{t.from}</p>
        <TimeInput label={`${t.visible}, ${t.from}`} hourCycle={t.hourCycle} granularity="hour" value={from as TimeValue} onChange={value => value && setFrom({ hour: value.hour, minute: 0 })} />
        <p>{t.to}</p>
        <TimeInput label={`${t.visible}, ${t.to}`} hourCycle={t.hourCycle} granularity="hour" value={to as TimeValue} onChange={value => value && setTo({ hour: value.hour, minute: 0 })} />
      </div>

      {error && (
        <p role="alert" className="text-sm text-destructive">
          {t.order}
        </p>
      )}

      <Button type="button" className="mt-2 w-fit" onClick={handleApply}>
        {t.apply}
      </Button>
    </div>
  );
}
