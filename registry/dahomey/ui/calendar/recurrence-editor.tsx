/*
 * RecurrenceEditor: builds the repeat rule of an event. Daily, weekly (on chosen weekdays),
 * monthly or yearly (on the start's day, its nth weekday or its last weekday), every n
 * periods, ending never, on a day or after n times. A sentence says the rule in words and
 * the next dates are listed. The value is the `recurrence` field of a CalendarEvent; RFC 5545
 * RRULE strings convert both ways with toRRule / fromRRule.
 */
"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import {
  type CalendarLocale,
  type NthWeekday,
  type Recurrence,
  type RecurrenceFrequency,
  type WeekDay,
  dayStart,
  expandEvent,
  fromDayKey,
  inZone,
  shiftDays,
  stepDate,
  weekdayOrder,
} from "./calendar-core";
import { fmt, formatDate, formatTime, weekdayNames } from "./calendar-i18n";
import { type CalendarBaseProps, FIELD, FOCUS_RING, Icons, Segmented, useCalendarSettings, useControllableState } from "./calendar-ui";
import { DatePicker } from "./date-picker";

export type { NthWeekday };

/**
 * The `recurrence` field of a CalendarEvent. Without `byNthWeekday` a monthly or yearly
 * series falls on the start's day of the month.
 */
export type RecurrenceRule = Recurrence;

export type RecurrenceEditorProps = CalendarBaseProps & {
  /** The first occurrence: the day and time the series starts from. */
  start: Date;
  value?: RecurrenceRule;
  /** Default: weekly, on the start's weekday. */
  defaultValue?: RecurrenceRule;
  onChange?: (rule: RecurrenceRule) => void;
  /** How many upcoming dates to list. Default 5; 0 hides the list. */
  previewCount?: number;
  /** Form field name: the rule is posted as an RRULE string. */
  name?: string;
  /** Optional heading shown above the controls, e.g. the event's name. */
  title?: React.ReactNode;
  /** Optional art beside the heading (a sector figure): decorative, kept small. */
  illustration?: React.ReactNode;
  "aria-label"?: string;
  className?: string;
};

const TEXT = {
  fr: {
    editor: "Répétition",
    frequency: "Fréquence",
    units: { daily: "Jour", weekly: "Semaine", monthly: "Mois", yearly: "Année" },
    every: (f: RecurrenceFrequency) => (f === "weekly" ? "Toutes les" : "Tous les"),
    unitWord: (f: RecurrenceFrequency, n: number) =>
      f === "daily" ? (n > 1 ? "jours" : "jour") : f === "weekly" ? (n > 1 ? "semaines" : "semaine") : f === "monthly" ? "mois" : n > 1 ? "ans" : "an",
    interval: "Intervalle",
    weekdays: "Jours de la semaine",
    onDay: "Jour du mois",
    ends: "Fin",
    never: "Jamais",
    on: "Le",
    after: "Après",
    occurrences: (n: number) => (n > 1 ? "occurrences" : "occurrence"),
    untilDay: "Date de fin",
    count: "Nombre d'occurrences",
    next: "Prochaines dates",
    over: "La série s'arrête là.",
    none: "Aucune date à venir.",
  },
  en: {
    editor: "Repeat",
    frequency: "Frequency",
    units: { daily: "Day", weekly: "Week", monthly: "Month", yearly: "Year" },
    every: () => "Every",
    unitWord: (f: RecurrenceFrequency, n: number) => {
      const w = f === "daily" ? "day" : f === "weekly" ? "week" : f === "monthly" ? "month" : "year";
      return n > 1 ? `${w}s` : w;
    },
    interval: "Interval",
    weekdays: "Days of the week",
    onDay: "Day of the month",
    ends: "Ends",
    never: "Never",
    on: "On",
    after: "After",
    occurrences: (n: number) => (n > 1 ? "occurrences" : "occurrence"),
    untilDay: "End date",
    count: "Number of occurrences",
    next: "Next dates",
    over: "The series ends here.",
    none: "No upcoming dates.",
  },
} as const;

const TAG: Record<CalendarLocale, string> = { fr: "fr-FR", en: "en-US" };
const RRULE_DAYS = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"];

/* ------------------------------------------------------------- patterns */

/** Which week of its month a day falls in (1 to 5), and whether it is the month's last such weekday. */
export function weekdayPosition(date: Date, zone?: string): { weekday: WeekDay; n: 1 | 2 | 3 | 4 | 5; last: boolean } {
  const d = inZone(date, zone);
  const day = d.getDate();
  const daysInMonth = new Date(Date.UTC(d.getFullYear(), d.getMonth() + 1, 0)).getUTCDate();
  return { weekday: d.getDay() as WeekDay, n: Math.ceil(day / 7) as 1 | 2 | 3 | 4 | 5, last: day + 7 > daysInMonth };
}

/**
 * The first `count` occurrences of a series from its start, expanded by the calendar core
 * so the list matches what the calendars show.
 */
export function nextOccurrences(rule: RecurrenceRule, start: Date, count = 5, zone?: string, after?: Date): Date[] {
  const interval = Math.max(1, Math.floor(rule.interval ?? 1));
  const from = after && after > start ? after : start;
  // A window long enough for `count` periods, months without the day and leap years.
  const unit = rule.freq === "daily" ? "day" : rule.freq === "weekly" ? "week" : rule.freq === "monthly" ? "month" : "year";
  const periods = interval * (count + 1) * (rule.freq === "yearly" ? 4 : rule.freq === "monthly" ? 2 : 1) + 2;
  let to = stepDate(from, unit, periods, zone);
  const event = { id: "preview", title: "", start, end: start, recurrence: rule };
  let found = expandEvent(event, from, to, zone).map((o) => o.start);
  // Exceptions and skipped months (a 5th Friday, the 31st) can thin the window out: widen it once.
  if (found.length < count) {
    to = stepDate(to, unit, periods * 4, zone);
    found = expandEvent(event, from, to, zone).map((o) => o.start);
  }
  return found.slice(0, count);
}

/* ------------------------------------------------------------- summary */

const EN_ORDINAL_WORDS: Record<number, string> = { 1: "first", 2: "second", 3: "third", 4: "fourth", 5: "fifth", [-1]: "last" };

function enOrdinal(n: number): string {
  const s = n % 100 >= 11 && n % 100 <= 13 ? "th" : n % 10 === 1 ? "st" : n % 10 === 2 ? "nd" : n % 10 === 3 ? "rd" : "th";
  return `${n}${s}`;
}

function listOf(items: string[], locale: CalendarLocale): string {
  try {
    return new Intl.ListFormat(TAG[locale], { type: "conjunction" }).format(items);
  } catch {
    return items.join(", ");
  }
}

/**
 * The rule in one sentence: « Toutes les 2 semaines le lundi et le mercredi, 10 fois »,
 * « Every month on the last Friday, until Mar 31, 2027 ».
 */
export function summarizeRecurrence(rule: RecurrenceRule, start: Date, locale: CalendarLocale, zone?: string, weekStartsOn?: WeekDay): string {
  const fr = locale === "fr";
  const n = Math.max(1, Math.floor(rule.interval ?? 1));
  const s = inZone(start, zone);
  const long = weekdayNames(locale, "long");
  const months = (m: number) => fmt(new Date(Date.UTC(2000, m, 15, 12)), locale, "UTC", { month: "long" });
  const nth = rule.byNthWeekday;
  const nthText = (p: NthWeekday) =>
    fr ? `le ${p.n === -1 ? "dernier" : p.n === 1 ? "1er" : `${p.n}e`} ${long[p.weekday]}` : `the ${EN_ORDINAL_WORDS[p.n]} ${long[p.weekday]}`;
  let text: string;

  switch (rule.freq) {
    case "daily":
      text = fr ? (n === 1 ? "Tous les jours" : `Tous les ${n} jours`) : n === 1 ? "Every day" : `Every ${n} days`;
      break;
    case "weekly": {
      const order = weekdayOrder(weekStartsOn ?? (fr ? 1 : 0));
      const picked = new Set(rule.byWeekday?.length ? rule.byWeekday : [s.getDay() as WeekDay]);
      const days = order.filter((d) => picked.has(d));
      const head = fr ? (n === 1 ? "Toutes les semaines" : `Toutes les ${n} semaines`) : n === 1 ? "Every week" : `Every ${n} weeks`;
      const workWeek = days.length === 5 && [1, 2, 3, 4, 5].every((d) => picked.has(d as WeekDay));
      if (days.length === 7) text = fr ? `${head}, tous les jours` : `${head}, every day`;
      else if (workWeek) text = fr ? `${head}, du lundi au vendredi` : `${head}, Monday to Friday`;
      else text = fr ? `${head} ${listOf(days.map((d) => `le ${long[d]}`), locale)}` : `${head} on ${listOf(days.map((d) => long[d]), locale)}`;
      break;
    }
    case "monthly": {
      const head = fr ? (n === 1 ? "Tous les mois" : `Tous les ${n} mois`) : n === 1 ? "Every month" : `Every ${n} months`;
      const day = s.getDate();
      text = nth ? `${head}${fr ? "" : " on"} ${nthText(nth)}` : fr ? `${head} le ${day === 1 ? "1er" : day}` : `${head} on the ${enOrdinal(day)}`;
      break;
    }
    case "yearly": {
      const head = fr ? (n === 1 ? "Tous les ans" : `Tous les ${n} ans`) : n === 1 ? "Every year" : `Every ${n} years`;
      const month = months(s.getMonth());
      const day = s.getDate();
      if (nth) text = fr ? `${head} ${nthText(nth)} de ${month}` : `${head} on ${nthText(nth)} of ${month}`;
      else text = fr ? `${head} le ${day === 1 ? "1er" : day} ${month}` : `${head} on ${month} ${day}`;
      break;
    }
  }
  if (rule.count) text += fr ? `, ${rule.count} fois` : rule.count === 1 ? ", once" : `, ${rule.count} times`;
  else if (rule.until) text += fr ? `, jusqu'au ${formatDate(rule.until, locale, zone)}` : `, until ${formatDate(rule.until, locale, zone)}`;
  return text;
}

/* --------------------------------------------------------------- RRULE */

const pad = (n: number, w = 2) => String(n).padStart(w, "0");

/**
 * The rule as an RFC 5545 RRULE value (without the `RRULE:` prefix). UNTIL is written as the
 * last second of that day in the zone, in UTC, as RFC 5545 asks for a zoned DTSTART. A yearly
 * nth-weekday rule needs `start` for its month. Skipped dates belong in EXDATE, not here.
 */
export function toRRule(rule: RecurrenceRule, start?: Date, zone?: string): string {
  const parts = [`FREQ=${rule.freq.toUpperCase()}`];
  const interval = Math.max(1, Math.floor(rule.interval ?? 1));
  if (interval > 1) parts.push(`INTERVAL=${interval}`);
  if (rule.freq === "weekly" && rule.byWeekday?.length) {
    const days = [...new Set(rule.byWeekday)].sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7));
    parts.push(`BYDAY=${days.map((d) => RRULE_DAYS[d]).join(",")}`);
  }
  if ((rule.freq === "monthly" || rule.freq === "yearly") && rule.byNthWeekday) {
    if (rule.freq === "yearly" && start) parts.push(`BYMONTH=${inZone(start, zone).getMonth() + 1}`);
    parts.push(`BYDAY=${rule.byNthWeekday.n}${RRULE_DAYS[rule.byNthWeekday.weekday]}`);
  }
  if (rule.count) parts.push(`COUNT=${Math.floor(rule.count)}`);
  else if (rule.until) {
    const last = new Date(shiftDays(dayStart(rule.until, zone), 1, zone).getTime() - 1000);
    parts.push(
      `UNTIL=${last.getUTCFullYear()}${pad(last.getUTCMonth() + 1)}${pad(last.getUTCDate())}T${pad(last.getUTCHours())}${pad(last.getUTCMinutes())}${pad(last.getUTCSeconds())}Z`,
    );
  }
  return parts.join(";");
}

/**
 * Reads an RRULE (`RRULE:` prefix optional). Supports FREQ, INTERVAL, COUNT, UNTIL, weekly
 * BYDAY, and monthly / yearly BYDAY with an ordinal (`2TU`, `-1FR`) or with BYSETPOS.
 * Returns null for a frequency the calendar does not repeat on (hourly…) or a malformed rule.
 */
export function fromRRule(text: string, zone?: string): RecurrenceRule | null {
  const body = text.trim().replace(/^RRULE:/i, "");
  const map = new Map<string, string>();
  for (const part of body.split(";")) {
    const [k, v] = part.split("=");
    if (k && v !== undefined) map.set(k.trim().toUpperCase(), v.trim().toUpperCase());
  }
  const freq = map.get("FREQ")?.toLowerCase();
  if (freq !== "daily" && freq !== "weekly" && freq !== "monthly" && freq !== "yearly") return null;
  const rule: RecurrenceRule = { freq };
  const interval = Number(map.get("INTERVAL") ?? 1);
  if (Number.isFinite(interval) && interval > 1) rule.interval = Math.floor(interval);
  const count = Number(map.get("COUNT"));
  if (map.has("COUNT") && Number.isFinite(count) && count > 0) rule.count = Math.floor(count);

  const until = map.get("UNTIL");
  if (until && !rule.count) {
    const m = /^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})(Z)?)?$/.exec(until);
    if (!m) return null;
    const [, y, mo, d, h, mi, sec, z] = m;
    if (h !== undefined && z) rule.until = dayStart(new Date(Date.UTC(+y, +mo - 1, +d, +h, +mi, +sec)), zone);
    else rule.until = fromDayKey(`${y}-${mo}-${d}`, zone);
  }

  const byday = map.get("BYDAY");
  if (byday) {
    const items = byday.split(",").map((x) => /^([+-]?\d{1,2})?(SU|MO|TU|WE|TH|FR|SA)$/.exec(x.trim()));
    if (items.some((x) => !x)) return null;
    const parsed = items.map((x) => ({ n: x![1] ? Number(x![1]) : null, weekday: RRULE_DAYS.indexOf(x![2]) as WeekDay }));
    if (freq === "weekly") rule.byWeekday = [...new Set(parsed.map((p) => p.weekday))].sort((a, b) => a - b);
    else if (freq === "monthly" || freq === "yearly") {
      const setpos = map.has("BYSETPOS") ? Number(map.get("BYSETPOS")) : null;
      if (parsed.length !== 1) return null;
      const n = parsed[0].n ?? setpos;
      if (n !== null) {
        if (!(n === -1 || (n >= 1 && n <= 5))) return null;
        rule.byNthWeekday = { weekday: parsed[0].weekday, n: n as NthWeekday["n"] };
      }
    }
  }
  return rule;
}

/* ------------------------------------------------------------ component */

type MonthMode = "day" | "nth" | "last";

const RADIO =
  "grid size-4 shrink-0 cursor-pointer appearance-none place-items-center rounded-full bg-input ring-1 ring-border ring-inset transition-colors before:size-2 before:scale-0 before:rounded-full before:bg-primary-foreground before:transition-transform before:content-[''] checked:bg-primary checked:ring-primary checked:before:scale-100 motion-reduce:transition-none motion-reduce:before:transition-none " +
  FOCUS_RING;

export function RecurrenceEditor({ start, value, defaultValue, onChange, previewCount = 5, name, title, illustration, className, ...rest }: RecurrenceEditorProps) {
  const { locale, zone, weekStartsOn } = useCalendarSettings(rest);
  const tx = TEXT[locale];
  const fr = locale === "fr";
  const startWd = (zone ? inZone(start, zone) : start).getDay() as WeekDay;
  const [rule, setRule] = useControllableState<RecurrenceRule>(value, () => defaultValue ?? { freq: "weekly", byWeekday: [startWd] }, onChange);
  const uid = React.useId();
  // Last values typed in the end fields, kept while another end is chosen.
  const [draftCount, setDraftCount] = React.useState(rule.count ?? 10);
  const [draftUntil, setDraftUntil] = React.useState<Date | null>(rule.until ?? null);

  if (!zone) return <div aria-busy="true" className={cn("h-[420px] rounded-xl bg-surface-1", className)} />;

  const interval = Math.max(1, Math.floor(rule.interval ?? 1));
  const pos = weekdayPosition(start, zone);
  const long = weekdayNames(locale, "long");
  const narrow = weekdayNames(locale, "narrow");
  const order = weekdayOrder(weekStartsOn);
  const days = new Set(rule.byWeekday?.length ? rule.byWeekday : [startWd]);
  const monthMode: MonthMode = rule.byNthWeekday ? (rule.byNthWeekday.n === -1 ? "last" : "nth") : "day";
  const endMode = rule.count ? "count" : rule.until ? "until" : "never";
  const defaultUntil = draftUntil ?? dayStart(stepDate(start, "month", 3, zone), zone);

  const patch = (p: Partial<RecurrenceRule>) => {
    const next: RecurrenceRule = { ...rule, ...p };
    for (const k of Object.keys(next) as (keyof RecurrenceRule)[]) if (next[k] === undefined) delete next[k];
    setRule(next);
  };

  const setFreq = (freq: RecurrenceFrequency) => {
    patch({
      freq,
      byWeekday: freq === "weekly" ? (rule.byWeekday?.length ? rule.byWeekday : [startWd]) : undefined,
      byNthWeekday: freq === "monthly" || freq === "yearly" ? rule.byNthWeekday : undefined,
    });
  };

  const toggleDay = (d: WeekDay) => {
    const next = new Set(days);
    if (next.has(d)) {
      if (next.size === 1) return;
      next.delete(d);
    } else next.add(d);
    patch({ byWeekday: [...next].sort((a, b) => a - b) });
  };

  const setMonthMode = (mode: MonthMode) =>
    patch({ byNthWeekday: mode === "day" ? undefined : { weekday: pos.weekday, n: mode === "last" ? -1 : (pos.n as NthWeekday["n"]) } });

  const setEnd = (mode: "never" | "until" | "count") =>
    patch({ count: mode === "count" ? draftCount : undefined, until: mode === "until" ? defaultUntil : undefined });

  const monthName = fmt(start, locale, zone, { month: "long" });
  const dayNum = inZone(start, zone).getDate();
  const ordFr = (n: number) => (n === 1 ? "1er" : `${n}e`);
  const monthOptions: { mode: MonthMode; label: string }[] = [
    {
      mode: "day",
      label:
        rule.freq === "yearly"
          ? fr
            ? `Le ${dayNum === 1 ? "1er" : dayNum} ${monthName}`
            : `On ${monthName} ${dayNum}`
          : fr
            ? `Le ${dayNum === 1 ? "1er" : dayNum} de chaque mois`
            : `On the ${enOrdinal(dayNum)} of each month`,
    },
  ];
  const ofMonth = rule.freq === "yearly" ? (fr ? ` de ${monthName}` : ` of ${monthName}`) : "";
  if (pos.n <= 4) monthOptions.push({ mode: "nth", label: fr ? `Le ${ordFr(pos.n)} ${long[pos.weekday]}${ofMonth}` : `On the ${EN_ORDINAL_WORDS[pos.n]} ${long[pos.weekday]}${ofMonth}` });
  if (pos.last) monthOptions.push({ mode: "last", label: fr ? `Le dernier ${long[pos.weekday]}${ofMonth}` : `On the last ${long[pos.weekday]}${ofMonth}` });

  const summary = summarizeRecurrence(rule, start, locale, zone, weekStartsOn);
  const preview = previewCount > 0 ? nextOccurrences(rule, start, previewCount + 1, zone) : [];
  const shown = preview.slice(0, previewCount);
  const ended = preview.length <= previewCount && (Boolean(rule.count) || Boolean(rule.until));
  const timed = inZone(start, zone).getHours() * 60 + inZone(start, zone).getMinutes() !== 0;

  const label = "text-[12px] font-medium text-muted-foreground";
  const numberField = cn(FIELD, "h-9 w-16 px-2 text-center tabular-nums [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none");
  const readNumber = (v: string, max: number) => {
    const n = Math.floor(Number(v));
    return Number.isFinite(n) && n >= 1 ? Math.min(max, n) : null;
  };

  return (
    <section aria-label={rest["aria-label"] ?? tx.editor} className={cn("@container grid w-full max-w-md gap-5 rounded-xl bg-surface-1 p-4 sm:p-5", className)}>
      {(title || illustration) && (
        <header className="flex items-center justify-between gap-3">
          {title && (
            <div className="grid gap-0.5">
              <h3 className="text-[15px] font-semibold tracking-tight">{title}</h3>
              <p className="text-[12px] text-muted-foreground first-letter:uppercase">
                {fmt(start, locale, zone, { weekday: "long", day: "numeric", month: "long" })}
                {inZone(start, zone).getHours() + inZone(start, zone).getMinutes() > 0 ? ` · ${formatTime(start, locale, zone)}` : ""}
              </p>
            </div>
          )}
          {illustration && (
            <div aria-hidden="true" className="ml-auto h-14 w-[70px] shrink-0 [&>svg]:size-full">
              {illustration}
            </div>
          )}
        </header>
      )}
      <div className="grid gap-2">
        <span className={label} id={`${uid}-freq`}>
          {tx.frequency}
        </span>
        <Segmented
          label={tx.frequency}
          value={rule.freq}
          onChange={setFreq}
          className="w-full [&>button]:flex-1"
          options={(["daily", "weekly", "monthly", "yearly"] as const).map((f) => ({ value: f, label: tx.units[f] }))}
        />
        <div className="flex flex-wrap items-center gap-2 text-[13px]">
          <label htmlFor={`${uid}-interval`}>{tx.every(rule.freq)}</label>
          <input
            id={`${uid}-interval`}
            type="number"
            inputMode="numeric"
            min={1}
            max={99}
            value={interval}
            aria-label={`${tx.interval} (${tx.unitWord(rule.freq, 2)})`}
            onChange={(e) => {
              const n = readNumber(e.target.value, 99);
              if (n) patch({ interval: n > 1 ? n : undefined });
            }}
            className={numberField}
          />
          <span>{tx.unitWord(rule.freq, interval)}</span>
        </div>
      </div>

      {rule.freq === "weekly" && (
        <div className="grid gap-2">
          <span className={label} id={`${uid}-days`}>
            {tx.weekdays}
          </span>
          <div role="group" aria-labelledby={`${uid}-days`} className="flex flex-wrap gap-1.5">
            {order.map((d) => {
              const on = days.has(d);
              return (
                <button
                  key={d}
                  type="button"
                  aria-pressed={on}
                  aria-label={long[d]}
                  title={long[d]}
                  onClick={() => toggleDay(d)}
                  className={cn(
                    "grid size-9 cursor-pointer place-items-center rounded-full text-[13px] font-medium transition-colors duration-150 select-none motion-reduce:transition-none",
                    on ? "bg-primary text-primary-foreground" : "bg-surface-2 text-muted-foreground hover:bg-accent hover:text-foreground",
                    FOCUS_RING,
                  )}
                >
                  {narrow[d].toUpperCase()}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {(rule.freq === "monthly" || rule.freq === "yearly") && (
        <fieldset className="grid gap-2">
          <legend className={cn(label, "mb-2")}>{tx.onDay}</legend>
          {monthOptions.map((o) => (
            <label key={o.mode} className="flex cursor-pointer items-center gap-2.5 text-[13px]">
              <input type="radio" name={`${uid}-month`} className={RADIO} checked={monthMode === o.mode} onChange={() => setMonthMode(o.mode)} />
              {o.label}
            </label>
          ))}
        </fieldset>
      )}

      <fieldset className="grid gap-2.5">
        <legend className={cn(label, "mb-2")}>{tx.ends}</legend>
        <label className="flex h-9 cursor-pointer items-center gap-2.5 text-[13px]">
          <input type="radio" name={`${uid}-end`} className={RADIO} checked={endMode === "never"} onChange={() => setEnd("never")} />
          {tx.never}
        </label>
        <div className="flex flex-wrap items-center gap-2.5 text-[13px]">
          <label className="flex cursor-pointer items-center gap-2.5">
            <input type="radio" name={`${uid}-end`} className={RADIO} checked={endMode === "until"} onChange={() => setEnd("until")} />
            {tx.on}
          </label>
          <DatePicker
            locale={locale}
            timeZone={zone}
            weekStartsOn={weekStartsOn}
            presets={false}
            aria-label={tx.untilDay}
            min={start}
            value={rule.until ?? defaultUntil}
            onChange={(d) => {
              if (!d) return;
              setDraftUntil(d);
              patch({ until: d, count: undefined });
            }}
            className={cn("max-w-56 flex-1", endMode !== "until" && "opacity-60")}
          />
        </div>
        <div className="flex flex-wrap items-center gap-2.5 text-[13px]">
          <label className="flex cursor-pointer items-center gap-2.5">
            <input type="radio" name={`${uid}-end`} className={RADIO} checked={endMode === "count"} onChange={() => setEnd("count")} />
            {tx.after}
          </label>
          <input
            type="number"
            inputMode="numeric"
            min={1}
            max={999}
            aria-label={tx.count}
            value={rule.count ?? draftCount}
            onFocus={() => endMode !== "count" && setEnd("count")}
            onChange={(e) => {
              const n = readNumber(e.target.value, 999);
              if (!n) return;
              setDraftCount(n);
              patch({ count: n, until: undefined });
            }}
            className={cn(numberField, endMode !== "count" && "opacity-60")}
          />
          <span>{tx.occurrences(rule.count ?? draftCount)}</span>
        </div>
      </fieldset>

      <div className="grid gap-3 pt-4 shadow-[inset_0_1px_0_var(--border)]">
        <p aria-live="polite" className="flex items-start gap-2 text-[14px] font-medium text-foreground">
          {Icons.repeat("mt-0.5 text-muted-foreground")}
          <span>{summary}</span>
        </p>
        {previewCount > 0 && (
          <div className="grid gap-1.5">
            <span className={label} id={`${uid}-next`}>
              {tx.next}
            </span>
            {shown.length ? (
              <ol aria-labelledby={`${uid}-next`} className="grid gap-0.5">
                {shown.map((d, i) => (
                  <li key={d.getTime()} className="flex items-baseline gap-3 text-[13px]">
                    <span className="w-4 text-right font-mono text-[11px] text-muted-foreground tabular-nums">{i + 1}</span>
                    <span className="first-letter:uppercase">{fmt(d, locale, zone, { weekday: "short", day: "numeric", month: "short", year: "numeric" })}</span>
                    {timed && <span className="text-muted-foreground tabular-nums">{formatTime(d, locale, zone)}</span>}
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-[13px] text-muted-foreground">{tx.none}</p>
            )}
            {ended && shown.length > 0 && <p className="text-[12px] text-muted-foreground">{tx.over}</p>}
          </div>
        )}
      </div>
      {name && <input type="hidden" name={name} value={toRRule(rule, start, zone)} />}
    </section>
  );
}
