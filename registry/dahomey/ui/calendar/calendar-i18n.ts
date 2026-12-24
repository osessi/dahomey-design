/*
 * Words and formats of the Dahomey calendar, in French and English. Dates are formatted
 * with Intl in the display zone, so labels always match the grid.
 */
import { type CalendarLocale, type Recurrence, type WeekDay, durationMinutes, inZone, isSameDay } from "./calendar-core";

const TAG: Record<CalendarLocale, string> = { fr: "fr-FR", en: "en-US" };

export const STRINGS = {
  fr: {
    today: "Aujourd'hui",
    previous: "Précédent",
    next: "Suivant",
    month: "Mois",
    week: "Semaine",
    day: "Jour",
    agenda: "Planning",
    allDay: "Journée",
    allDayLong: "Toute la journée",
    create: "Créer",
    newEvent: "Nouvel événement",
    editEvent: "Modifier l'événement",
    untitled: "(Sans titre)",
    more: (n: number) => `${n} de plus`,
    noEvents: "Aucun événement",
    noEventsHint: "Rien de prévu sur cette période.",
    events: "Événements",
    eventsCount: (n: number) => (n <= 1 ? `${n} événement` : `${n} événements`),
    timeZone: "Fuseau horaire",
    now: "Maintenant",
    moved: (what: string, when: string) => `${what} déplacé : ${when}`,
    resized: (what: string, when: string) => `${what} : ${when}`,
    created: (when: string) => `Nouvel événement : ${when}`,
    eventGridHint: "Flèches pour choisir un créneau, Entrée pour créer un événement.",
    eventHint: "Entrée pour ouvrir. Flèches pour déplacer, Maj + flèches pour changer la durée.",
    chooseDate: "Choisir une date",
    chooseRange: "Choisir une période",
    presets: "Raccourcis",
    clear: "Effacer",
    apply: "Appliquer",
    cancel: "Annuler",
    days: (n: number) => (n <= 1 ? `${n} jour` : `${n} jours`),
    rangeStart: "Début de période",
    rangeEnd: "Fin de période",
    selected: "sélectionné",
    calendars: "Agendas",
    shortcuts: "Raccourcis clavier",
  },
  en: {
    today: "Today",
    previous: "Previous",
    next: "Next",
    month: "Month",
    week: "Week",
    day: "Day",
    agenda: "Schedule",
    allDay: "All day",
    allDayLong: "All day",
    create: "Create",
    newEvent: "New event",
    editEvent: "Edit event",
    untitled: "(No title)",
    more: (n: number) => `${n} more`,
    noEvents: "No events",
    noEventsHint: "Nothing planned in this period.",
    events: "Events",
    eventsCount: (n: number) => (n === 1 ? "1 event" : `${n} events`),
    timeZone: "Time zone",
    now: "Now",
    moved: (what: string, when: string) => `${what} moved: ${when}`,
    resized: (what: string, when: string) => `${what}: ${when}`,
    created: (when: string) => `New event: ${when}`,
    eventGridHint: "Arrow keys pick a time slot, Enter creates an event.",
    eventHint: "Enter opens it. Arrow keys move it, Shift + arrow keys change its length.",
    chooseDate: "Pick a date",
    chooseRange: "Pick a date range",
    presets: "Presets",
    clear: "Clear",
    apply: "Apply",
    cancel: "Cancel",
    days: (n: number) => (n === 1 ? "1 day" : `${n} days`),
    rangeStart: "Range start",
    rangeEnd: "Range end",
    selected: "selected",
    calendars: "Calendars",
    shortcuts: "Keyboard shortcuts",
  },
} as const;

export type CalendarStrings = (typeof STRINGS)["fr"];

export function strings(locale: CalendarLocale): CalendarStrings {
  return STRINGS[locale] as CalendarStrings;
}

type Fmt = Intl.DateTimeFormatOptions;
const cache = new Map<string, Intl.DateTimeFormat>();

/** A cached Intl formatter for a locale, zone and options. */
export function formatter(locale: CalendarLocale, zone: string | undefined, options: Fmt): Intl.DateTimeFormat {
  const key = `${locale}|${zone ?? ""}|${JSON.stringify(options)}`;
  let f = cache.get(key);
  if (!f) {
    f = new Intl.DateTimeFormat(TAG[locale], { ...options, ...(zone ? { timeZone: zone } : {}) });
    cache.set(key, f);
  }
  return f;
}

export const fmt = (date: Date, locale: CalendarLocale, zone: string | undefined, options: Fmt) => formatter(locale, zone, options).format(date);

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** `09:30` (fr) or `9:30 AM` (en); on the hour in English: `9 AM`. */
export function formatTime(date: Date, locale: CalendarLocale, zone?: string): string {
  if (locale === "fr") return fmt(date, locale, zone, { hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  const d = inZone(date, zone);
  return fmt(date, locale, zone, d.getMinutes() ? { hour: "numeric", minute: "2-digit" } : { hour: "numeric" });
}

/** An hour label for the grid gutter: `09:00` / `9 AM`. */
export function formatHour(hour: number, locale: CalendarLocale): string {
  if (locale === "fr") return `${String(hour).padStart(2, "0")}:00`;
  const h = hour % 12 || 12;
  return `${h} ${hour < 12 ? "AM" : "PM"}`;
}

/** `09:00 – 10:30`. */
export function formatTimeRange(start: Date, end: Date, locale: CalendarLocale, zone?: string): string {
  return `${formatTime(start, locale, zone)} – ${formatTime(end, locale, zone)}`;
}

/** `Décembre 2026`. */
export function formatMonth(date: Date, locale: CalendarLocale, zone?: string): string {
  return cap(fmt(date, locale, zone, { month: "long", year: "numeric" }));
}

/** `mardi 8 décembre 2026`. */
export function formatLongDay(date: Date, locale: CalendarLocale, zone?: string): string {
  return fmt(date, locale, zone, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
}

/** `mar. 8 déc.`. */
export function formatShortDay(date: Date, locale: CalendarLocale, zone?: string): string {
  return fmt(date, locale, zone, { weekday: "short", day: "numeric", month: "short" });
}

/** `8 déc. 2026`. */
export function formatDate(date: Date, locale: CalendarLocale, zone?: string): string {
  return fmt(date, locale, zone, { day: "numeric", month: "short", year: "numeric" });
}

/** Short weekday names in order (0 = Sunday): `dim.`, `lun.`… / `Sun`, `Mon`… */
export function weekdayNames(locale: CalendarLocale, style: "short" | "narrow" | "long" = "short"): string[] {
  // 4 January 1970 was a Sunday.
  return Array.from({ length: 7 }, (_, i) => fmt(new Date(Date.UTC(1970, 0, 4 + i, 12)), locale, "UTC", { weekday: style }));
}

/** The title of a week: `30 nov. – 6 déc. 2026`, `7 – 13 déc. 2026`. */
export function formatWeekRange(first: Date, last: Date, locale: CalendarLocale, zone?: string): string {
  const a = inZone(first, zone);
  const b = inZone(last, zone);
  if (a.getFullYear() !== b.getFullYear())
    return `${formatDate(first, locale, zone)} – ${formatDate(last, locale, zone)}`;
  if (a.getMonth() !== b.getMonth())
    return `${fmt(first, locale, zone, { day: "numeric", month: "short" })} – ${formatDate(last, locale, zone)}`;
  return locale === "fr"
    ? `${a.getDate()} – ${formatDate(last, locale, zone)}`
    : `${fmt(first, locale, zone, { month: "short" })} ${a.getDate()} – ${b.getDate()}, ${b.getFullYear()}`;
}

/** How an event's time reads: `Toute la journée`, `09:00 – 10:00`, or across days. */
export function formatEventWhen(
  event: { start: Date; end: Date; allDay?: boolean },
  locale: CalendarLocale,
  zone?: string,
): string {
  const t = strings(locale);
  if (event.allDay) {
    const last = new Date(event.end.getTime() - 1);
    return isSameDay(event.start, last, zone)
      ? `${formatShortDay(event.start, locale, zone)}, ${t.allDayLong.toLowerCase()}`
      : `${formatShortDay(event.start, locale, zone)} – ${formatShortDay(last, locale, zone)}`;
  }
  if (isSameDay(event.start, new Date(event.end.getTime() - 1), zone) || durationMinutes(event) === 0)
    return `${formatShortDay(event.start, locale, zone)}, ${formatTimeRange(event.start, event.end, locale, zone)}`;
  return `${formatShortDay(event.start, locale, zone)} ${formatTime(event.start, locale, zone)} – ${formatShortDay(event.end, locale, zone)} ${formatTime(event.end, locale, zone)}`;
}

/** `1 h 30`, `45 min` / `1 hr 30 min`. */
export function formatDuration(minutes: number, locale: CalendarLocale): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (locale === "fr") return h ? `${h} h${m ? ` ${String(m).padStart(2, "0")}` : ""}` : `${m} min`;
  return h ? `${h} hr${m ? ` ${m} min` : ""}` : `${m} min`;
}

/** A recurrence in words: `Toutes les semaines le mardi`, `Every 2 weeks on Mon, Wed`. */
export function describeRecurrence(rule: Recurrence | undefined, start: Date, locale: CalendarLocale, zone?: string): string {
  const fr = locale === "fr";
  if (!rule) return fr ? "Ne se répète pas" : "Does not repeat";
  const n = Math.max(1, rule.interval ?? 1);
  const d = inZone(start, zone);
  const long = weekdayNames(locale, "long");
  const days = (rule.byWeekday?.length ? rule.byWeekday : [d.getDay() as WeekDay]).slice().sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7));
  const isWorkWeek = days.length === 5 && [1, 2, 3, 4, 5].every((x) => days.includes(x as WeekDay));
  // Monthly / yearly on the nth or last weekday: « le 2e mardi », « on the last Friday ».
  const nth = rule.byNthWeekday;
  const nthLabel = nth
    ? fr
      ? `le ${nth.n === -1 ? "dernier" : nth.n === 1 ? "1er" : `${nth.n}e`} ${long[nth.weekday]}`
      : `on the ${["", "first", "second", "third", "fourth", "fifth"][nth.n] ?? "last"} ${long[nth.weekday]}`
    : "";
  let text: string;
  switch (rule.freq) {
    case "daily":
      text = fr ? (n === 1 ? "Tous les jours" : `Tous les ${n} jours`) : n === 1 ? "Daily" : `Every ${n} days`;
      break;
    case "weekly":
      if (isWorkWeek && n === 1) text = fr ? "Tous les jours ouvrés (lun. – ven.)" : "Every weekday (Mon – Fri)";
      else {
        const list = days.map((x) => long[x]).join(", ");
        text = fr
          ? `${n === 1 ? "Toutes les semaines" : `Toutes les ${n} semaines`} le ${list}`
          : `${n === 1 ? "Weekly" : `Every ${n} weeks`} on ${list}`;
      }
      break;
    case "monthly":
      text = nth
        ? `${fr ? (n === 1 ? "Tous les mois" : `Tous les ${n} mois`) : n === 1 ? "Monthly" : `Every ${n} months`} ${nthLabel}`
        : fr
          ? `${n === 1 ? "Tous les mois" : `Tous les ${n} mois`} le ${d.getDate()}`
          : `${n === 1 ? "Monthly" : `Every ${n} months`} on day ${d.getDate()}`;
      break;
    case "yearly":
      text = nth
        ? fr
          ? `Tous les ans ${nthLabel} de ${fmt(start, locale, zone, { month: "long" })}`
          : `Annually ${nthLabel} of ${fmt(start, locale, zone, { month: "long" })}`
        : fr
          ? `Tous les ans le ${fmt(start, locale, zone, { day: "numeric", month: "long" })}`
          : `Annually on ${fmt(start, locale, zone, { month: "long", day: "numeric" })}`;
      break;
  }
  if (rule.count) text += fr ? `, ${rule.count} fois` : `, ${rule.count} times`;
  else if (rule.until) text += fr ? `, jusqu'au ${formatDate(rule.until, locale, zone)}` : `, until ${formatDate(rule.until, locale, zone)}`;
  return text;
}

/** A short label for an IANA zone: `Paris`, `Porto-Novo`, `New York`. */
export function zoneCity(zone: string): string {
  return (zone.split("/").pop() ?? zone).replace(/_/g, " ");
}
