/**
 * Semaine aux heures d'ouverture réglables, from Big Calendar (https://github.com/lramos33/big-calendar).
 * Copyright (c) 2025 Leonardo Ramos. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { formatDate } from "date-fns";

import { useCalendar } from "../contexts/calendar-context";

export function TodayButton() {
  const { setSelectedDate, t } = useCalendar();

  const today = new Date();
  const handleClick = () => setSelectedDate(today);

  return (
    <button
      type="button"
      aria-label={`${t.today}, ${formatDate(today, "MMM", { locale: t.dfns })} ${today.getDate()}`}
      title={t.today}
      className="flex size-14 shrink-0 cursor-pointer flex-col items-start overflow-hidden rounded-lg border focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
      onClick={handleClick}
    >
      <span className="flex h-6 w-full items-center justify-center bg-primary text-center text-xs font-semibold text-primary-foreground">
        {formatDate(today, "MMM", { locale: t.dfns }).toUpperCase()}
      </span>
      <span className="flex w-full items-center justify-center text-lg font-bold">{today.getDate()}</span>
    </button>
  );
}
