"use client";

/**
 * Semaine aux heures d'ouverture réglables, from Big Calendar (https://github.com/lramos33/big-calendar).
 * Copyright (c) 2025 Leonardo Ramos. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useCalendar } from "./contexts/calendar-context";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";

export function ChangeBadgeVariantInput() {
  const { badgeVariant, setBadgeVariant, t } = useCalendar();

  return (
    <div className="space-y-2">
      <p className="text-sm font-semibold">{t.badge}</p>

      <Select value={badgeVariant} onValueChange={setBadgeVariant}>
        <SelectTrigger aria-label={t.badge} className="w-52">
          <SelectValue />
        </SelectTrigger>

        <SelectContent>
          <SelectItem value="dot">{t.badges.dot}</SelectItem>
          <SelectItem value="colored">{t.badges.colored}</SelectItem>
          <SelectItem value="mixed">{t.badges.mixed}</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
