/*
 * Calendar core: the pure date logic shared by every Dahomey calendar component.
 * No React here. Every function is timezone-aware: pass an IANA zone ("Europe/Paris",
 * "Africa/Porto-Novo"), or leave it out for the browser's own zone.
 *
 * Instants are plain `Date`s. Days, hours and grids are read in the display zone, so a
 * 09:00 event stays at 09:00 on the grid across a daylight-saving change.
 */
import { TZDate, tz as tzContext } from "@date-fns/tz";
import {
  addDays,
  addMinutes,
  addMonths,
  addWeeks,
  addYears,
  differenceInCalendarDays,
  endOfMonth,
  getDaysInMonth,
  startOfDay,
  startOfMonth,
  startOfWeek,
} from "date-fns";

export type CalendarLocale = "fr" | "en";
export type WeekDay = 0 | 1 | 2 | 3 | 4 | 5 | 6;

/** Theme colours (follow --primary, --brand-2, --brand-3), or any CSS colour. */
export type EventColor = "primary" | "brand-2" | "brand-3" | "neutral" | (string & {});

export type RecurrenceFrequency = "daily" | "weekly" | "monthly" | "yearly";

/** The nth weekday of the month (1 to 5), or its last one (-1). */
export type NthWeekday = { weekday: WeekDay; n: 1 | 2 | 3 | 4 | 5 | -1 };

export type Recurrence = {
  freq: RecurrenceFrequency;
  /** Every n days, weeks, months or years. Default 1. */
  interval?: number;
  /** Weekly only: the days it happens on (0 = Sunday). Default: the start's weekday. */
  byWeekday?: WeekDay[];
  /**
   * Monthly and yearly only: the nth (or last) weekday of the month, e.g. the 2nd Tuesday
   * or the last Friday. Default: the start's day of the month. Months without a 5th such
   * weekday are skipped.
   */
  byNthWeekday?: NthWeekday;
  /** Stop after this many occurrences. */
  count?: number;
  /** Last day it may happen (inclusive, read in the display zone). */
  until?: Date;
  /** Skipped occurrences, as day keys (`yyyy-MM-dd` of the occurrence's start). */
  exdates?: string[];
};

export type CalendarEvent = {
  id: string;
  title: string;
  start: Date;
  /** Exclusive. For an all-day event, the start of the day after its last day. */
  end: Date;
  allDay?: boolean;
  color?: EventColor;
  location?: string;
  description?: string;
  guests?: string[];
  recurrence?: Recurrence;
  /** Locked events cannot be dragged, resized or edited. */
  readOnly?: boolean;
};

/** One concrete occurrence of an event (itself, or one repeat of a series). */
export type Occurrence = CalendarEvent & {
  /** Unique per occurrence: `<id>` or `<id>@<yyyy-MM-dd>` for a repeat. */
  key: string;
  /** The event this occurrence comes from. */
  source: CalendarEvent;
};

export type DateRange = { from: Date; to: Date };

export const MINUTES_PER_DAY = 1440;

/* ------------------------------------------------------------------ zones */

const ctx = (zone?: string) => (zone ? { in: tzContext(zone) } : undefined);

/** The browser's zone, or UTC on a server without one. */
export function localTimeZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    return "UTC";
  }
}

/** A date read in a zone: its getHours(), getDate()… are the wall clock there. */
export function inZone(date: Date, zone?: string): Date {
  return zone ? new TZDate(date.getTime(), zone) : new Date(date.getTime());
}

/** The instant of a wall-clock time in a zone. A time skipped by DST moves forward. */
export function wallTime(year: number, month: number, day: number, minutes = 0, zone?: string): Date {
  const h = Math.floor(minutes / 60);
  const m = minutes - h * 60;
  return zone ? new Date(new TZDate(year, month, day, h, m, zone).getTime()) : new Date(year, month, day, h, m);
}

/** The instant at `minutes` past midnight (wall clock) on the day of `day`. */
export function atMinutes(day: Date, minutes: number, zone?: string): Date {
  const d = inZone(day, zone);
  return wallTime(d.getFullYear(), d.getMonth(), d.getDate(), minutes, zone);
}

/** Midnight of the day of `date`, in the zone. */
export function dayStart(date: Date, zone?: string): Date {
  return new Date(startOfDay(date, ctx(zone)).getTime());
}

/** Calendar days from a to b (wall clock in the zone). */
export function daysBetween(a: Date, b: Date, zone?: string): number {
  return differenceInCalendarDays(inZone(b, zone), inZone(a, zone));
}

/** Adds whole calendar days, keeping the wall-clock time (DST-safe). */
export function shiftDays(date: Date, days: number, zone?: string): Date {
  return new Date(addDays(inZone(date, zone), days).getTime());
}

/** Minutes past midnight, wall clock, in the zone. */
export function minutesOfDay(date: Date, zone?: string): number {
  const d = inZone(date, zone);
  return d.getHours() * 60 + d.getMinutes();
}

/** `yyyy-MM-dd` of the day of `date` in the zone: a stable key for a calendar day. */
export function dayKey(date: Date, zone?: string): string {
  const d = inZone(date, zone);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** Midnight (in the zone) of a `yyyy-MM-dd` key. */
export function fromDayKey(key: string, zone?: string): Date {
  const [y, m, d] = key.split("-").map(Number);
  return wallTime(y, m - 1, d, 0, zone);
}

export function isSameDay(a: Date, b: Date, zone?: string): boolean {
  return dayKey(a, zone) === dayKey(b, zone);
}

export function isSameMonth(a: Date, b: Date, zone?: string): boolean {
  const x = inZone(a, zone);
  const y = inZone(b, zone);
  return x.getFullYear() === y.getFullYear() && x.getMonth() === y.getMonth();
}

/** The zone's offset from UTC at an instant, in minutes (Paris in winter: 60). */
export function zoneOffset(date: Date, zone?: string): number {
  if (!zone) return -date.getTimezoneOffset();
  return -new TZDate(date.getTime(), zone).getTimezoneOffset();
}

/** `GMT+1`, `GMT-4:30`, `GMT`. */
export function formatOffset(minutes: number): string {
  if (minutes === 0) return "GMT";
  const sign = minutes > 0 ? "+" : "-";
  const abs = Math.abs(minutes);
  const h = Math.floor(abs / 60);
  const m = abs % 60;
  return `GMT${sign}${h}${m ? `:${String(m).padStart(2, "0")}` : ""}`;
}

/* ---------------------------------------------------------------- weeks */

/** Monday in French, Sunday in English. */
export function weekStartFor(locale: CalendarLocale): WeekDay {
  return locale === "fr" ? 1 : 0;
}

/** The seven days of the week containing `date`, from its first day. */
export function weekDays(date: Date, weekStartsOn: WeekDay, zone?: string): Date[] {
  const first = startOfWeek(date, { weekStartsOn, ...ctx(zone) });
  return Array.from({ length: 7 }, (_, i) => new Date(addDays(first, i).getTime()));
}

/** `count` consecutive days from the day of `date`. */
export function nextDays(date: Date, count: number, zone?: string): Date[] {
  const first = startOfDay(date, ctx(zone));
  return Array.from({ length: count }, (_, i) => new Date(addDays(first, i).getTime()));
}

/**
 * The weeks shown for a month: from the week holding the 1st to the week holding the last
 * day (4 to 6 rows), or always 6 rows with `fixedWeeks`.
 */
export function monthGrid(month: Date, weekStartsOn: WeekDay, zone?: string, fixedWeeks = false): Date[][] {
  const first = startOfWeek(startOfMonth(month, ctx(zone)), { weekStartsOn, ...ctx(zone) });
  const last = endOfMonth(month, ctx(zone));
  const weeks: Date[][] = [];
  let cursor = first;
  while (weeks.length < 6 && (fixedWeeks || cursor <= last)) {
    weeks.push(Array.from({ length: 7 }, (_, i) => new Date(addDays(cursor, i).getTime())));
    cursor = addDays(cursor, 7);
  }
  return weeks;
}

/** Weekday numbers (0 = Sunday) in display order. */
export function weekdayOrder(weekStartsOn: WeekDay): WeekDay[] {
  return Array.from({ length: 7 }, (_, i) => ((weekStartsOn + i) % 7) as WeekDay);
}

/** Moves a date by whole units of a view (month, week, day), in the zone. */
export function stepDate(date: Date, unit: "month" | "week" | "day" | "year", amount: number, zone?: string): Date {
  const d = inZone(date, zone);
  const out = unit === "month" ? addMonths(d, amount) : unit === "week" ? addWeeks(d, amount) : unit === "year" ? addYears(d, amount) : addDays(d, amount);
  return new Date(out.getTime());
}

/* ---------------------------------------------------------------- snaps */

/** Rounds minutes to the nearest step (15 → 0, 15, 30, 45). */
export function snapMinutes(minutes: number, step = 15): number {
  return Math.round(minutes / step) * step;
}

export function floorMinutes(minutes: number, step = 15): number {
  return Math.floor(minutes / step) * step;
}

export const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/* --------------------------------------------------------------- events */

/** The event's length in minutes (real elapsed time). */
export function durationMinutes(event: Pick<CalendarEvent, "start" | "end">): number {
  return Math.round((event.end.getTime() - event.start.getTime()) / 60_000);
}

/** Whether an event covers some of [from, to). */
export function overlapsRange(event: Pick<CalendarEvent, "start" | "end">, from: Date, to: Date): boolean {
  if (event.end.getTime() === event.start.getTime()) return event.start >= from && event.start < to;
  return event.start < to && event.end > from;
}

/** Events that show in the all-day row: all-day ones and timed ones of 24 hours or more. */
export function isAllDayLike(event: Pick<CalendarEvent, "start" | "end" | "allDay">): boolean {
  return Boolean(event.allDay) || durationMinutes(event) >= MINUTES_PER_DAY;
}

/** Sort: earlier start first, then longer first, then title. */
export function compareEvents(a: CalendarEvent, b: CalendarEvent): number {
  return a.start.getTime() - b.start.getTime() || durationMinutes(b) - durationMinutes(a) || a.title.localeCompare(b.title);
}

/** Moves an event to a new start, keeping its length. All-day events move by whole days. */
export function moveEvent<T extends CalendarEvent>(event: T, start: Date, zone?: string): T {
  if (event.allDay) {
    const days = daysBetween(event.start, start, zone);
    return { ...event, start: shiftDays(event.start, days, zone), end: shiftDays(event.end, days, zone) };
  }
  const length = event.end.getTime() - event.start.getTime();
  return { ...event, start, end: new Date(start.getTime() + length) };
}

/* ----------------------------------------------------------- recurrence */

/**
 * The occurrences of one event that touch [from, to), in the zone. A series repeats on the
 * wall clock: a weekly 09:00 meeting stays at 09:00 after a DST change. Monthly repeats skip
 * months without that day (a series on the 31st skips April), as RFC 5545 does.
 */
export function expandEvent(event: CalendarEvent, from: Date, to: Date, zone?: string): Occurrence[] {
  const rule = event.recurrence;
  if (!rule) return overlapsRange(event, from, to) ? [{ ...event, key: event.id, source: event }] : [];

  const interval = Math.max(1, Math.floor(rule.interval ?? 1));
  const start = inZone(event.start, zone);
  const length = event.end.getTime() - event.start.getTime();
  const spanDays = event.allDay ? daysBetween(event.start, event.end, zone) : 0;
  const startMinutes = start.getHours() * 60 + start.getMinutes();
  const exdates = new Set(rule.exdates ?? []);
  const untilKey = rule.until ? dayKey(rule.until, zone) : null;
  const max = rule.count ?? Infinity;
  const out: Occurrence[] = [];
  let produced = 0;

  const emit = (y: number, m: number, d: number): "stop" | "go" => {
    const occStart = wallTime(y, m, d, startMinutes, zone);
    const key = dayKey(occStart, zone);
    if (untilKey && key > untilKey) return "stop";
    if (produced >= max) return "stop";
    produced += 1;
    if (occStart >= to) return "stop";
    if (exdates.has(key)) return "go";
    const occEnd = event.allDay ? shiftDays(occStart, spanDays, zone) : new Date(occStart.getTime() + length);
    const occ = { ...event, start: occStart, end: occEnd };
    if (overlapsRange(occ, from, to)) out.push({ ...occ, key: occStart.getTime() === event.start.getTime() ? event.id : `${event.id}@${key}`, source: event });
    return "go";
  };

  // A hard stop, so a malformed rule can never spin forever.
  const LIMIT = 20_000;
  const y0 = start.getFullYear();
  const m0 = start.getMonth();
  const d0 = start.getDate();

  if (rule.freq === "daily" || rule.freq === "weekly") {
    const days =
      rule.freq === "weekly"
        ? [...new Set(rule.byWeekday?.length ? rule.byWeekday : [start.getDay() as WeekDay])].sort((a, b) => a - b)
        : null;
    const periodDays = rule.freq === "daily" ? interval : 7 * interval;
    // Weekly periods are anchored on the Sunday-based week of the start.
    const anchor = rule.freq === "weekly" ? d0 - start.getDay() : d0;
    // Skip whole periods that end before the range, unless a count must be honoured.
    let period = 0;
    if (!rule.count) {
      const gap = daysBetween(event.start, from, zone) - Math.ceil(length / 86_400_000);
      if (gap > 2 * periodDays) period = Math.floor(gap / periodDays) - 1;
    }
    for (let i = 0; i < LIMIT; i++, period++) {
      const base = anchor + period * periodDays;
      if (!days) {
        if (emit(y0, m0, base) === "stop") break;
        continue;
      }
      let stop = false;
      for (const wd of days) {
        const offset = base + wd;
        if (offset < d0) continue;
        if (emit(y0, m0, offset) === "stop") {
          stop = true;
          break;
        }
      }
      if (stop) break;
    }
    return out;
  }

  const nth = rule.byNthWeekday;
  for (let i = 0; i < LIMIT; i++) {
    const monthIndex = rule.freq === "monthly" ? m0 + i * interval : m0;
    const year = rule.freq === "yearly" ? y0 + i * interval : y0 + Math.floor(monthIndex / 12);
    const month = ((monthIndex % 12) + 12) % 12;
    const day = nth ? nthWeekdayOfMonth(year, month, nth) : getDaysInMonth(new Date(year, month, 1)) < d0 ? null : d0;
    // A month without that day (the 31st, a 5th Friday), or one whose day falls before the start.
    if (day === null || (nth && wallTime(year, month, day, startMinutes, zone) < event.start)) {
      if (wallTime(year, month, 1, 0, zone) >= to) break;
      continue;
    }
    if (emit(year, month, day) === "stop") break;
  }
  return out;
}

/** Day of the month (1 to 31) of the nth or last weekday, or null when that month has none. */
export function nthWeekdayOfMonth(year: number, month: number, { weekday, n }: NthWeekday): number | null {
  const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  if (n === -1) {
    const lastWd = new Date(Date.UTC(year, month, daysInMonth)).getUTCDay();
    return daysInMonth - ((lastWd - weekday + 7) % 7);
  }
  const firstWd = new Date(Date.UTC(year, month, 1)).getUTCDay();
  const day = 1 + ((weekday - firstWd + 7) % 7) + (n - 1) * 7;
  return day <= daysInMonth ? day : null;
}

/** Every occurrence of every event that touches [from, to), sorted. */
export function expandEvents(events: CalendarEvent[], from: Date, to: Date, zone?: string): Occurrence[] {
  return events.flatMap((e) => expandEvent(e, from, to, zone)).sort(compareEvents);
}

/** The series an occurrence belongs to, with that one day skipped. */
export function skipOccurrence(series: CalendarEvent, occurrence: Pick<Occurrence, "start">, zone?: string): CalendarEvent {
  if (!series.recurrence) return series;
  const key = dayKey(occurrence.start, zone);
  const exdates = [...new Set([...(series.recurrence.exdates ?? []), key])];
  return { ...series, recurrence: { ...series.recurrence, exdates } };
}

/* --------------------------------------------------------------- layout */

export type TimedBox<T extends CalendarEvent = Occurrence> = {
  event: T;
  /** Minutes from the top of the day column. */
  top: number;
  /** Minutes tall (at least `minHeight`). */
  height: number;
  /** Column inside its overlap group, from 0. */
  column: number;
  /** Columns in its overlap group. */
  columns: number;
  /** Columns it covers, stretching right over columns that stay free (1 or more). */
  span: number;
  /** Continues from the previous day / onto the next day. */
  startsBefore: boolean;
  endsAfter: boolean;
};

/**
 * Places the timed events of one day: events that overlap share the width in columns, and an
 * event stretches right over columns that stay free during its time (as Google Calendar does).
 * Events crossing midnight are cut to the day. Positions are wall-clock minutes.
 */
export function layoutDay<T extends CalendarEvent>(events: T[], day: Date, zone?: string, minHeight = 15): TimedBox<T>[] {
  const from = dayStart(day, zone);
  const to = shiftDays(from, 1, zone);
  const boxes = events
    .filter((e) => !isAllDayLike(e) && overlapsRange(e, from, to))
    .sort(compareEvents)
    .map((event) => {
      const startsBefore = event.start < from;
      const endsAfter = event.end > to;
      const top = startsBefore ? 0 : minutesOfDay(event.start, zone);
      const bottom = endsAfter || event.end.getTime() === to.getTime() ? MINUTES_PER_DAY : minutesOfDay(event.end, zone);
      return { event, top, bottom: Math.min(MINUTES_PER_DAY, Math.max(bottom, top + minHeight)), startsBefore, endsAfter };
    });

  const result: TimedBox<T>[] = [];
  let group: ((typeof boxes)[number] & { column: number })[] = [];
  let groupEnd = -1;
  let columnsEnd: number[] = [];

  const flush = () => {
    const columns = columnsEnd.length;
    for (const box of group) {
      let span = 1;
      for (let c = box.column + 1; c < columns; c++) {
        if (group.some((o) => o.column === c && o.top < box.bottom && o.bottom > box.top)) break;
        span += 1;
      }
      result.push({
        event: box.event,
        top: box.top,
        height: box.bottom - box.top,
        column: box.column,
        columns,
        span,
        startsBefore: box.startsBefore,
        endsAfter: box.endsAfter,
      });
    }
    group = [];
    columnsEnd = [];
    groupEnd = -1;
  };

  for (const box of boxes) {
    if (group.length && box.top >= groupEnd) flush();
    let column = columnsEnd.findIndex((end) => end <= box.top);
    if (column === -1) {
      column = columnsEnd.length;
      columnsEnd.push(box.bottom);
    } else columnsEnd[column] = box.bottom;
    group.push({ ...box, column });
    groupEnd = Math.max(groupEnd, box.bottom);
  }
  if (group.length) flush();
  return result;
}

export type SpanSegment<T extends CalendarEvent = Occurrence> = {
  event: T;
  /** First day index in the row (0–6). */
  startIndex: number;
  /** Days covered in this row. */
  length: number;
  /** Lane (row) inside the band, from 0. */
  lane: number;
  startsBefore: boolean;
  endsAfter: boolean;
};

/**
 * Lays events out as bars across a row of consecutive days (a week of the month view, or the
 * all-day band of the time grid): each bar takes the first lane free over all its days.
 * `timed` also places events shorter than a day on their start day (the month view).
 */
export function layoutSpans<T extends CalendarEvent>(
  events: T[],
  days: Date[],
  zone?: string,
  timed = false,
): { segments: SpanSegment<T>[]; lanes: number } {
  if (!days.length) return { segments: [], lanes: 0 };
  const rowStart = dayStart(days[0], zone);
  const rowEnd = shiftDays(dayStart(days[days.length - 1], zone), 1, zone);
  const lastIndex = days.length - 1;
  const candidates = events.filter((e) => (timed || isAllDayLike(e)) && overlapsRange(e, rowStart, rowEnd));
  // Day-long bars first so they keep the top lanes, then by start.
  candidates.sort(
    (a, b) =>
      Number(isAllDayLike(b)) - Number(isAllDayLike(a)) ||
      a.start.getTime() - b.start.getTime() ||
      durationMinutes(b) - durationMinutes(a) ||
      a.title.localeCompare(b.title),
  );

  const lanes: boolean[][] = [];
  const segments: SpanSegment<T>[] = [];
  for (const event of candidates) {
    const startsBefore = event.start < rowStart;
    const startIndex = startsBefore ? 0 : clamp(daysBetween(rowStart, event.start, zone), 0, lastIndex);
    // The end is exclusive: an event ending at midnight does not touch that day.
    const lastInstant = new Date(Math.max(event.start.getTime(), event.end.getTime() - 1));
    const endsAfter = event.end > rowEnd;
    const endIndex = endsAfter ? lastIndex : clamp(daysBetween(rowStart, lastInstant, zone), startIndex, lastIndex);
    let lane = 0;
    while (lanes[lane]?.slice(startIndex, endIndex + 1).some(Boolean)) lane += 1;
    lanes[lane] ??= Array(days.length).fill(false);
    for (let i = startIndex; i <= endIndex; i++) lanes[lane][i] = true;
    segments.push({ event, startIndex, length: endIndex - startIndex + 1, lane, startsBefore, endsAfter });
  }
  return { segments, lanes: lanes.length };
}

/* --------------------------------------------------------------- ranges */

export type RangePreset = { id: string; label: string; range: DateRange };

/** Common periods for a range picker, up to today (inclusive day ranges). */
export function rangePresets(today: Date, locale: CalendarLocale, zone?: string): RangePreset[] {
  const t = dayStart(today, zone);
  const fr = locale === "fr";
  const d = inZone(t, zone);
  const monthStart = wallTime(d.getFullYear(), d.getMonth(), 1, 0, zone);
  const prevMonthStart = wallTime(d.getFullYear(), d.getMonth() - 1, 1, 0, zone);
  const prevMonthEnd = shiftDays(monthStart, -1, zone);
  const quarterStart = wallTime(d.getFullYear(), Math.floor(d.getMonth() / 3) * 3, 1, 0, zone);
  const yearStart = wallTime(d.getFullYear(), 0, 1, 0, zone);
  const week = weekDays(t, weekStartFor(locale), zone);
  return [
    { id: "today", label: fr ? "Aujourd'hui" : "Today", range: { from: t, to: t } },
    { id: "yesterday", label: fr ? "Hier" : "Yesterday", range: { from: shiftDays(t, -1, zone), to: shiftDays(t, -1, zone) } },
    { id: "this-week", label: fr ? "Cette semaine" : "This week", range: { from: week[0], to: week[6] } },
    { id: "last-7", label: fr ? "7 derniers jours" : "Last 7 days", range: { from: shiftDays(t, -6, zone), to: t } },
    { id: "last-30", label: fr ? "30 derniers jours" : "Last 30 days", range: { from: shiftDays(t, -29, zone), to: t } },
    { id: "this-month", label: fr ? "Ce mois-ci" : "This month", range: { from: monthStart, to: t } },
    { id: "last-month", label: fr ? "Le mois dernier" : "Last month", range: { from: prevMonthStart, to: prevMonthEnd } },
    { id: "this-quarter", label: fr ? "Ce trimestre" : "This quarter", range: { from: quarterStart, to: t } },
    { id: "this-year", label: fr ? "Cette année" : "This year", range: { from: yearStart, to: t } },
  ];
}

/** Puts a picked range in order. */
export function orderRange(a: Date, b: Date): DateRange {
  return a <= b ? { from: a, to: b } : { from: b, to: a };
}

/** Number of days in an inclusive day range. */
export function rangeLength(range: DateRange, zone?: string): number {
  return daysBetween(range.from, range.to, zone) + 1;
}

/* -------------------------------------------------------------- booking */

/** Open hours per weekday (0 = Sunday), as [start, end) minute pairs in the host's zone. */
export type WeeklyHours = Partial<Record<WeekDay, [number, number][]>>;

export type SlotOptions = {
  /** The day to list, any instant in it (read in the viewer's zone). */
  day: Date;
  hours: WeeklyHours;
  /** Meeting length, minutes. */
  duration: number;
  /** Gap between slot starts, minutes. Default: the duration. */
  step?: number;
  /** Taken times. */
  busy?: { start: Date; end: Date }[];
  /** The host's zone: where `hours` are read. */
  hostZone?: string;
  /** The viewer's zone: which day `day` is. */
  viewerZone?: string;
  /** Nothing before now + notice. */
  now?: Date;
  minNoticeMinutes?: number;
  /** Specific days closed (host's `yyyy-MM-dd`). */
  closedDays?: string[];
};

/**
 * The start times a visitor may book on a day of their own zone: the host's open hours
 * (in the host's zone, so 09:00 in Cotonou is 03:00 in New York), cut by busy times, the
 * notice period and the end of the day.
 */
export function availableSlots(options: SlotOptions): Date[] {
  const { day, hours, duration, busy = [], hostZone, viewerZone, minNoticeMinutes = 0, closedDays = [] } = options;
  const step = Math.max(5, options.step ?? duration);
  const from = dayStart(day, viewerZone);
  const to = shiftDays(from, 1, viewerZone);
  const earliest = options.now ? new Date(options.now.getTime() + minNoticeMinutes * 60_000) : null;
  const closed = new Set(closedDays);
  const slots: Date[] = [];
  // The viewer's day can cross two or three of the host's days.
  for (let offset = -1; offset <= 1; offset++) {
    const hostDay = shiftDays(dayStart(from, hostZone), offset, hostZone);
    if (closed.has(dayKey(hostDay, hostZone))) continue;
    const weekday = inZone(hostDay, hostZone).getDay() as WeekDay;
    for (const [open, close] of hours[weekday] ?? []) {
      for (let m = open; m + duration <= close; m += step) {
        const start = atMinutes(hostDay, m, hostZone);
        const end = addMinutes(start, duration);
        if (start < from || start >= to) continue;
        if (earliest && start < earliest) continue;
        if (busy.some((b) => b.start < end && b.end > start)) continue;
        slots.push(start);
      }
    }
  }
  return slots.sort((a, b) => a.getTime() - b.getTime()).filter((s, i, all) => i === 0 || s.getTime() !== all[i - 1].getTime());
}

/* ------------------------------------------------------------------ ids */

let seq = 0;
/** A short unique id for a new event. */
export function newEventId(): string {
  seq += 1;
  return `evt-${Date.now().toString(36)}-${seq.toString(36)}`;
}
