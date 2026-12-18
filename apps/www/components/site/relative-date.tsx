"use client";

import { useLocale } from "next-intl";
import { useSyncExternalStore } from "react";
import { intlLocale, type Locale } from "@/i18n/locales";

const DAY = 86_400_000;
const noop = () => () => {};
const today = () => Math.floor(Date.now() / DAY);

/**
 * « il y a 2 jours » once in the browser; the plain date on the server, so the
 * static page never shows a stale relative time.
 */
export function RelativeDate({ date }: { date: string }) {
  const lang = intlLocale(useLocale() as Locale);
  const day = useSyncExternalStore(noop, today, () => null);
  const then = new Date(`${date}T00:00:00Z`);
  const absolute = new Intl.DateTimeFormat(lang, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(then);
  const label =
    day === null
      ? absolute
      : new Intl.RelativeTimeFormat(lang, { numeric: "auto" }).format(Math.floor(then.getTime() / DAY) - day, "day");
  return (
    <time dateTime={date} title={absolute}>
      {label}
    </time>
  );
}
