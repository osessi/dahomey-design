/**
 * Returns Calendar, from beUI (https://beui.dev).
 * Copyright (c) 2026 Saurabh Chauhan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

/** English defaults. Override per instance with `labels`, or app-wide with `LocaleProvider`. */
export const returnsCalendarMessages = {
  year: "Year",
  monthCell: "{month} {year} {value}%",
  yearCell: "{year} {value}% for the year",
  years: "{count} years",
  months: "{count} months",
  forYear: "for the year",
};

export type ReturnsCalendarMessages = typeof returnsCalendarMessages;
