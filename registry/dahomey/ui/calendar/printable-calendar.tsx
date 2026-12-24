/*
 * PrintableCalendar: a print-ready calendar page. A month (A4 or A3, portrait or landscape)
 * or a full year, with a title, ISO week numbers, holidays written in their day, optional
 * note lines and an optional header art slot. The preview follows the theme; printing and
 * the PNG export put black ink on white paper.
 *
 * « Imprimer » prints only this sheet, with an @page size rule added just for that print.
 * « Télécharger en PNG » draws the same page with the Canvas 2D API (no dependency).
 *
 * Holidays come from a country preset (HOLIDAY_PRESETS: Benin, France) or from a list of
 * your own; the optional panel lets people pick their country, rename, delete and add dates
 * (local feasts, closures, birthdays). Other countries start empty: write the list, or plug
 * a lookup in `onSuggestHolidays`.
 *
 * `beninHolidays(year)` lists the legal holidays of Benin that can be computed: fixed dates
 * and the Christian movable feasts (law 90-019 of 27 July 1990), and the annual traditional
 * religions day (law 97-031 of 20 August 1997, then law 2024-32 of 2 September 2024). The
 * Islamic holidays (Ramadan, Tabaski, Maouloud) depend on the sighting of the moon: pass
 * their announced dates in `extra`.
 */
"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { type CalendarLocale, type WeekDay, weekStartFor, weekdayOrder } from "./calendar-core";
import { weekdayNames } from "./calendar-i18n";
import { FIELD, FOCUS_RING, IconButton, Icons, Segmented, ToolbarButton, useAnnouncer, useControllableState, useWidth } from "./calendar-ui";

/* ------------------------------------------------------------- holidays */

/** A day written in the calendar. `public`: a legal holiday; `custom`: a local feast, a closure, a birthday. */
export type Holiday = { date: string /* yyyy-MM-dd */; label: string; kind?: "public" | "custom" };

const key = (y: number, m: number, d: number) => {
  const dt = new Date(Date.UTC(y, m, d));
  return dt.toISOString().slice(0, 10);
};
const utc = (k: string) => {
  const [y, m, d] = k.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
};

/** Easter Sunday (Gregorian) as `yyyy-MM-dd`: the anonymous Gregorian algorithm (Meeus, Jones, Butcher). */
export function easterSunday(year: number): string {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return key(year, month - 1, day);
}

const plus = (k: string, days: number) => {
  const d = utc(k);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};

const NAMES = {
  newYear: ["Fête du Nouvel An", "New Year's Day"],
  newYearFr: ["Jour de l'an", "New Year's Day"],
  religionsEve: ["Veille de la fête des religions traditionnelles", "Eve of Traditional Religions Day"],
  religions: ["Fête des religions traditionnelles", "Traditional Religions Day"],
  easterMonday: ["Lundi de Pâques", "Easter Monday"],
  labour: ["Fête du Travail", "Labour Day"],
  victory: ["Victoire 1945", "Victory in Europe Day"],
  ascension: ["Ascension", "Ascension Day"],
  whitMonday: ["Lundi de Pentecôte", "Whit Monday"],
  national: ["Fête nationale", "Independence Day"],
  nationalFr: ["Fête nationale", "National Day"],
  assumption: ["Assomption", "Assumption Day"],
  allSaints: ["Toussaint", "All Saints' Day"],
  armistice: ["Armistice 1918", "Armistice Day"],
  christmas: ["Noël", "Christmas Day"],
} as const;

const namer = (locale?: CalendarLocale) => (k: keyof typeof NAMES) => NAMES[k][locale === "en" ? 1 : 0];
const byDate = (a: Holiday, b: Holiday) => a.date.localeCompare(b.date) || a.label.localeCompare(b.label);

/**
 * Legal holidays of Benin for a year, sorted. Fixed dates and Easter Monday, Ascension and
 * Whit Monday: law 90-019 (1990). Traditional religions day: 10 January from 1998 to 2024
 * (law 97-031), then the second Friday of January and the Thursday before it, from 2025
 * (law 2024-32). Islamic holidays are not computed: add them through `extra`.
 */
export function beninHolidays(year: number, options: { locale?: CalendarLocale; extra?: Holiday[] } = {}): Holiday[] {
  const n = namer(options.locale);
  const easter = easterSunday(year);
  const list: Holiday[] = [
    { date: key(year, 0, 1), label: n("newYear") },
    { date: plus(easter, 1), label: n("easterMonday") },
    { date: key(year, 4, 1), label: n("labour") },
    { date: plus(easter, 39), label: n("ascension") },
    { date: plus(easter, 50), label: n("whitMonday") },
    { date: key(year, 7, 1), label: n("national") },
    { date: key(year, 7, 15), label: n("assumption") },
    { date: key(year, 10, 1), label: n("allSaints") },
    { date: key(year, 11, 25), label: n("christmas") },
  ];
  if (year >= 2025) {
    const jan1 = new Date(Date.UTC(year, 0, 1)).getUTCDay();
    const secondFriday = 1 + ((5 - jan1 + 7) % 7) + 7;
    list.push({ date: key(year, 0, secondFriday - 1), label: n("religionsEve") }, { date: key(year, 0, secondFriday), label: n("religions") });
  } else if (year >= 1998) list.push({ date: key(year, 0, 10), label: n("religions") });
  return [...list.map((h) => ({ ...h, kind: "public" as const })), ...(options.extra ?? [])].sort(byDate);
}

/**
 * Legal holidays of France for a year, sorted: the eleven « fêtes légales » of the Code du
 * travail, article L3133-1 (1 January, Easter Monday, 1 May, 8 May, Ascension, Whit Monday,
 * 14 July, Assumption, All Saints, 11 November, Christmas). Local days (Alsace-Moselle,
 * overseas) are not included.
 */
export function franceHolidays(year: number, options: { locale?: CalendarLocale } = {}): Holiday[] {
  const n = namer(options.locale);
  const easter = easterSunday(year);
  const list: Holiday[] = [
    { date: key(year, 0, 1), label: n("newYearFr") },
    { date: plus(easter, 1), label: n("easterMonday") },
    { date: key(year, 4, 1), label: n("labour") },
    { date: key(year, 4, 8), label: n("victory") },
    { date: plus(easter, 39), label: n("ascension") },
    { date: plus(easter, 50), label: n("whitMonday") },
    { date: key(year, 6, 14), label: n("nationalFr") },
    { date: key(year, 7, 15), label: n("assumption") },
    { date: key(year, 10, 1), label: n("allSaints") },
    { date: key(year, 10, 11), label: n("armistice") },
    { date: key(year, 11, 25), label: n("christmas") },
  ];
  return list.map((h) => ({ ...h, kind: "public" as const })).sort(byDate);
}

export type HolidayPreset = {
  name: Record<CalendarLocale, string>;
  holidays: (year: number, locale: CalendarLocale) => Holiday[];
};

/**
 * A few countries ready to use. Anything else: pick « Autre pays » and write the list, or
 * fill it through `onSuggestHolidays`.
 */
export const HOLIDAY_PRESETS = {
  bj: { name: { fr: "Bénin", en: "Benin" }, holidays: (year, locale) => beninHolidays(year, { locale }) },
  fr: { name: { fr: "France", en: "France" }, holidays: (year, locale) => franceHolidays(year, { locale }) },
} satisfies Record<string, HolidayPreset>;

/** A key of HOLIDAY_PRESETS, `"none"`, or `"other"` (a country without a preset: the list starts empty). */
export type HolidayCountry = keyof typeof HOLIDAY_PRESETS | "none" | "other";

const presetOf = (country: string): HolidayPreset | undefined => (HOLIDAY_PRESETS as Record<string, HolidayPreset>)[country];
const yearOf = (h: Holiday) => Number(h.date.slice(0, 4));
const sameHoliday = (a: Holiday, b: Holiday) => a.date === b.date && a.label.trim().toLowerCase() === b.label.trim().toLowerCase();

/** Adds `incoming` to `list`, skipping any day already there with the same label. Sorted. */
export function mergeHolidays(list: Holiday[], incoming: Holiday[]): Holiday[] {
  const out = [...list];
  for (const h of incoming) if (/^\d{4}-\d{2}-\d{2}$/.test(h.date) && h.label.trim() && !out.some((o) => sameHoliday(o, h))) out.push({ ...h, label: h.label.trim() });
  return out.sort(byDate);
}

/** ISO 8601 week number (weeks start on Monday; week 1 holds the year's first Thursday). */
export function isoWeek(date: string | Date): number {
  const d = typeof date === "string" ? utc(date) : new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const day = (d.getUTCDay() + 6) % 7;
  d.setUTCDate(d.getUTCDate() - day + 3);
  const firstThursday = new Date(Date.UTC(d.getUTCFullYear(), 0, 4));
  firstThursday.setUTCDate(firstThursday.getUTCDate() - ((firstThursday.getUTCDay() + 6) % 7) + 3);
  return 1 + Math.round((d.getTime() - firstThursday.getTime()) / (7 * 86_400_000));
}

/* ---------------------------------------------------------------- model */

export type PrintLayout = "month" | "year";
export type PaperSize = "A4" | "A3";
export type Orientation = "portrait" | "landscape";

const PAPER: Record<PaperSize, [number, number]> = { A4: [210, 297], A3: [297, 420] };
const TAG: Record<CalendarLocale, string> = { fr: "fr-FR", en: "en-GB" };

type DayCell = { key: string; day: number; inMonth: boolean; weekday: number; holidays: string[] };
type MonthModel = { year: number; month: number; label: string; weeks: { week: number; days: DayCell[] }[] };

const monthLabel = (y: number, m: number, locale: CalendarLocale) => {
  const s = new Intl.DateTimeFormat(TAG[locale], { month: "long", timeZone: "UTC" }).format(new Date(Date.UTC(y, m, 1)));
  return s.charAt(0).toUpperCase() + s.slice(1);
};

/** The weeks of a month (always whole weeks), with holidays and ISO week numbers. */
export function monthModel(year: number, month: number, weekStartsOn: WeekDay, holidays: Holiday[], locale: CalendarLocale): MonthModel {
  const first = new Date(Date.UTC(year, month, 1));
  const lead = (first.getUTCDay() - weekStartsOn + 7) % 7;
  const start = new Date(Date.UTC(year, month, 1 - lead));
  const byDay = new Map<string, string[]>();
  for (const h of holidays) byDay.set(h.date, [...(byDay.get(h.date) ?? []), h.label]);
  const weeks: MonthModel["weeks"] = [];
  const cursor = new Date(start);
  while (weeks.length < 6) {
    const days: DayCell[] = [];
    for (let i = 0; i < 7; i++) {
      const k = cursor.toISOString().slice(0, 10);
      days.push({ key: k, day: cursor.getUTCDate(), inMonth: cursor.getUTCMonth() === month, weekday: cursor.getUTCDay(), holidays: byDay.get(k) ?? [] });
      cursor.setUTCDate(cursor.getUTCDate() + 1);
    }
    const monday = days.find((d) => d.weekday === 1)!;
    weeks.push({ week: isoWeek(monday.key), days });
    if (cursor.getUTCMonth() !== month && cursor > first) break;
  }
  return { year, month, label: monthLabel(year, month, locale), weeks };
}

/* ------------------------------------------------------------ component */

export type PrintableCalendarProps = {
  /** "month" or "year". Default "month". */
  defaultLayout?: PrintLayout;
  defaultYear?: number;
  /** 0 – 11. Default: the current month. */
  defaultMonth?: number;
  defaultPaper?: PaperSize;
  /** Default: portrait for a month, landscape for a year. */
  defaultOrientation?: Orientation;
  /** Shown above the month (a business name, a family…). */
  title?: string;
  /** A line under the title: an address, a phone number. */
  subtitle?: string;
  /** Lines for notes under a month. Default 4; 0 for none. */
  defaultNotesLines?: number;
  /** ISO week numbers in a column. Default true. */
  defaultWeekNumbers?: boolean;
  /** Days written in the calendar (any years). Controlled. */
  holidays?: Holiday[];
  /** Initial days when uncontrolled. Default: the preset of the country, around the year shown. */
  defaultHolidays?: Holiday[];
  /** Every change to the list: country, rename, delete, add, suggestions, a newly shown year. */
  onHolidaysChange?: (holidays: Holiday[]) => void;
  /** Country of the holidays: a key of HOLIDAY_PRESETS, "none" or "other". Controlled. */
  country?: HolidayCountry;
  /** Default "none", or "other" when a list is given. */
  defaultCountry?: HolidayCountry;
  onCountryChange?: (country: HolidayCountry) => void;
  /** Show the holiday panel: country, the year's list with rename and delete, add a date. Default false. */
  editableHolidays?: boolean;
  /**
   * Fills the year for the country (a paid lookup, a server call). Only when given, the panel
   * shows « Compléter avec l'IA »; the answer is merged into the list, without duplicates.
   */
  onSuggestHolidays?: (ctx: { country: string; code?: string; year: number; locale: CalendarLocale }) => Promise<Holiday[]>;
  /** Optional art in the header corner (a sector figure, a logo). Printed and exported too. */
  illustration?: React.ReactNode;
  /** Show the toolbar (layout, paper, print, PNG). Default true. */
  controls?: boolean;
  /** PNG resolution, dots per inch. Default 150. */
  dpi?: number;
  locale?: CalendarLocale;
  weekStartsOn?: WeekDay;
  className?: string;
};

export function PrintableCalendar({
  defaultLayout = "month",
  defaultYear,
  defaultMonth,
  defaultPaper = "A4",
  defaultOrientation,
  title,
  subtitle,
  defaultNotesLines = 4,
  defaultWeekNumbers = true,
  holidays,
  defaultHolidays,
  onHolidaysChange,
  country,
  defaultCountry,
  onCountryChange,
  editableHolidays = false,
  onSuggestHolidays,
  illustration,
  controls = true,
  dpi = 150,
  locale = "fr",
  weekStartsOn,
  className,
}: PrintableCalendarProps) {
  const fr = locale === "fr";
  const [layout, setLayout] = React.useState<PrintLayout>(defaultLayout);
  const [cursor, setCursor] = React.useState(() => {
    const now = new Date();
    return { year: defaultYear ?? now.getFullYear(), month: defaultMonth ?? (defaultYear ? 0 : now.getMonth()) };
  });
  const [paper, setPaper] = React.useState<PaperSize>(defaultPaper);
  const [orientation, setOrientation] = React.useState<Orientation>(defaultOrientation ?? (defaultLayout === "year" ? "landscape" : "portrait"));
  const [notes, setNotes] = React.useState(defaultNotesLines);
  const [weekNumbers, setWeekNumbers] = React.useState(defaultWeekNumbers);
  const [status, setStatus] = React.useState<"idle" | "busy" | "error">("idle");
  const sheetRef = React.useRef<HTMLDivElement>(null);
  const [frameRef, frameWidth] = useWidth<HTMLDivElement>();
  const ws = weekStartsOn ?? weekStartFor(locale);
  const id = React.useId().replace(/:/g, "");

  const startCountry: HolidayCountry = defaultCountry ?? (holidays || defaultHolidays ? "other" : "none");
  const [currentCountry, setCountry] = useControllableState<HolidayCountry>(country, startCountry, onCountryChange);
  const [list, setList] = useControllableState<Holiday[]>(holidays, () => {
    if (defaultHolidays) return [...defaultHolidays].sort(byDate);
    const preset = presetOf(startCountry);
    return preset ? [-1, 0, 1].flatMap((d) => preset.holidays(cursor.year + d, locale)) : [];
  }, onHolidaysChange);
  // Years whose preset is already in the list: a year emptied by hand is not filled again.
  const [filled] = React.useState(() => new Set([cursor.year - 1, cursor.year, cursor.year + 1, ...list.map(yearOf)]));

  /** The preset of the years around `year`, added once when they first come into view. */
  const fillAround = (year: number) => {
    const preset = presetOf(currentCountry);
    const seen = filled;
    const missing = [year - 1, year, year + 1].filter((y) => !seen.has(y));
    missing.forEach((y) => seen.add(y));
    if (!preset || !missing.length) return;
    setList((l) => mergeHolidays(l, missing.flatMap((y) => preset.holidays(y, locale))));
  };

  const yearHolidays = React.useMemo(() => list.filter((h) => yearOf(h) === cursor.year).sort((a, b) => a.date.localeCompare(b.date)), [list, cursor.year]);
  // The month view also shows a few days of the months around it.
  const nearHolidays = list;

  const [pw, ph] = PAPER[paper];
  const [w, h] = orientation === "portrait" ? [pw, ph] : [ph, pw];
  const sheetPx = (w * 96) / 25.4;
  const scale = frameWidth ? Math.min(1, frameWidth / sheetPx) : 0;
  const order = weekdayOrder(ws);
  const names = weekdayNames(locale, "short").map((s) => s.replace(".", ""));
  const narrow = weekdayNames(locale, "narrow");
  const months = React.useMemo(() => Array.from({ length: 12 }, (_, m) => monthModel(cursor.year, m, ws, yearHolidays, locale)), [cursor.year, ws, yearHolidays, locale]);
  const month = React.useMemo(() => monthModel(cursor.year, cursor.month, ws, nearHolidays, locale), [cursor, ws, nearHolidays, locale]);
  const big = paper === "A3";

  const step = (n: number) => {
    const next = layout === "year" ? { ...cursor, year: cursor.year + n } : { year: cursor.year + Math.floor((cursor.month + n) / 12), month: (((cursor.month + n) % 12) + 12) % 12 };
    setCursor(next);
    if (next.year !== cursor.year) fillAround(next.year);
  };

  const chooseCountry = (next: HolidayCountry) => {
    if (next === currentCountry) return;
    setCountry(next);
    const preset = presetOf(next);
    const years = [...filled];
    // Custom days stay; the legal holidays of the previous country go.
    const custom = list.filter((h) => h.kind === "custom");
    setList(preset ? mergeHolidays(custom, years.flatMap((y) => preset.holidays(y, locale))) : custom);
  };

  const print = () => {
    const sheet = sheetRef.current;
    if (!sheet) return;
    const root = document.createElement("div");
    root.id = `dh-print-${id}`;
    const clone = sheet.cloneNode(true) as HTMLElement;
    clone.style.transform = "none";
    root.appendChild(clone);
    const style = document.createElement("style");
    style.textContent = `@page{size:${paper} ${orientation};margin:0}@media print{html,body{background:#fff!important;margin:0!important;padding:0!important}body>*:not(#dh-print-${id}){display:none!important}#dh-print-${id}{display:block!important}#dh-print-${id} *{color:#000!important;border-color:#000!important;-webkit-print-color-adjust:exact;print-color-adjust:exact}#dh-print-${id} [data-sheet]{background:#fff!important;box-shadow:none!important}#dh-print-${id} [data-tint]{background:#ededed!important}#dh-print-${id} [data-muted]{color:#8a8a8a!important}#dh-print-${id} [data-rule]{border-color:#b4b4b4!important}}@media screen{#dh-print-${id}{display:none}}`;
    document.head.appendChild(style);
    document.body.appendChild(root);
    const cleanup = () => {
      style.remove();
      root.remove();
      window.removeEventListener("afterprint", cleanup);
    };
    window.addEventListener("afterprint", cleanup);
    window.print();
    // Some browsers do not fire afterprint; print() blocks until the dialog closes in most.
    setTimeout(cleanup, 1000);
  };

  const download = async () => {
    setStatus("busy");
    try {
      const pxPerMm = dpi / 25.4;
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(w * pxPerMm);
      canvas.height = Math.round(h * pxPerMm);
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("no canvas");
      const art = await artImage(sheetRef.current?.querySelector<SVGSVGElement>("[data-art] svg") ?? null);
      ctx.scale(pxPerMm, pxPerMm);
      drawSheet(ctx, {
        layout,
        width: w,
        height: h,
        big,
        title,
        subtitle,
        year: cursor.year,
        month,
        months,
        weekdays: order.map((d) => names[d]),
        narrow: order.map((d) => narrow[d]),
        weekNumbers,
        notes: layout === "month" ? notes : 0,
        holidays: yearHolidays,
        locale,
        art,
      });
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
      if (!blob) throw new Error("no blob");
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${layout === "year" ? cursor.year : `${cursor.year}-${String(cursor.month + 1).padStart(2, "0")}`}-${fr ? "calendrier" : "calendar"}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
      setStatus("idle");
    } catch {
      setStatus("error");
    }
  };

  const period = layout === "year" ? String(cursor.year) : `${month.label} ${cursor.year}`;

  return (
    <section aria-label={fr ? `Calendrier imprimable, ${period}` : `Printable calendar, ${period}`} className={cn("@container grid gap-3", className)}>
      {controls && (
        <div role="toolbar" aria-label={fr ? "Mise en page" : "Layout"} className="flex flex-wrap items-center gap-2 rounded-xl bg-surface-1 p-2">
          <Segmented
            label={fr ? "Format" : "Layout"}
            value={layout}
            onChange={(v) => {
              setLayout(v);
              setOrientation(v === "year" ? "landscape" : "portrait");
            }}
            options={[
              { value: "month", label: fr ? "Mois" : "Month" },
              { value: "year", label: fr ? "Année" : "Year" },
            ]}
          />
          <div className="flex items-center">
            <IconButton label={layout === "year" ? (fr ? "Année précédente" : "Previous year") : fr ? "Mois précédent" : "Previous month"} onClick={() => step(-1)}>
              {Icons.left()}
            </IconButton>
            <span aria-live="polite" className="min-w-28 text-center text-[13px] font-semibold tabular-nums">
              {period}
            </span>
            <IconButton label={layout === "year" ? (fr ? "Année suivante" : "Next year") : fr ? "Mois suivant" : "Next month"} onClick={() => step(1)}>
              {Icons.right()}
            </IconButton>
          </div>
          <Segmented
            label={fr ? "Papier" : "Paper"}
            value={paper}
            onChange={setPaper}
            options={[
              { value: "A4", label: "A4" },
              { value: "A3", label: "A3" },
            ]}
          />
          <Segmented
            label={fr ? "Orientation" : "Orientation"}
            value={orientation}
            onChange={setOrientation}
            options={[
              { value: "portrait", label: fr ? "Portrait" : "Portrait" },
              { value: "landscape", label: fr ? "Paysage" : "Landscape" },
            ]}
          />
          <label className="flex h-8 cursor-pointer items-center gap-2 rounded-md px-2 text-[13px] hover:bg-accent">
            <input type="checkbox" checked={weekNumbers} onChange={(e) => setWeekNumbers(e.target.checked)} className="size-4 cursor-pointer accent-[var(--primary)]" />
            {fr ? "Semaines" : "Week numbers"}
          </label>
          {layout === "month" && (
            <label className="flex h-8 items-center gap-2 px-1 text-[13px]">
              {fr ? "Notes" : "Notes"}
              <select value={notes} onChange={(e) => setNotes(Number(e.target.value))} className={cn("h-8 cursor-pointer rounded-md bg-input/70 px-2 text-[13px] [color-scheme:light] dark:[color-scheme:dark]", FOCUS_RING)}>
                {[0, 2, 4, 6, 8].map((n) => (
                  <option key={n} value={n}>
                    {n === 0 ? (fr ? "Aucune" : "None") : fr ? `${n} lignes` : `${n} lines`}
                  </option>
                ))}
              </select>
            </label>
          )}
          <div className="ml-auto flex flex-wrap gap-1.5">
            <ToolbarButton onClick={print} className="bg-surface-2 hover:bg-surface-3">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M7 9V3.5h10V9M7 17.5H5a1.5 1.5 0 0 1-1.5-1.5v-5A2 2 0 0 1 5.5 9h13a2 2 0 0 1 2 2v5a1.5 1.5 0 0 1-1.5 1.5h-2" />
                <rect x="7" y="14" width="10" height="6.5" rx="1" />
              </svg>
              {fr ? "Imprimer" : "Print"}
            </ToolbarButton>
            <ToolbarButton onClick={download} disabled={status === "busy"} aria-busy={status === "busy" || undefined} className="bg-primary text-primary-foreground hover:bg-[color-mix(in_oklab,var(--primary),black_12%)]">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 4v11m-4.5-4.5L12 15l4.5-4.5M5 19.5h14" />
              </svg>
              {status === "busy" ? (fr ? "Préparation…" : "Preparing…") : fr ? "Télécharger en PNG" : "Download PNG"}
            </ToolbarButton>
          </div>
          {status === "error" && (
            <p role="alert" className="basis-full px-2 text-[13px] text-destructive">
              {fr ? "Ce navigateur n'a pas pu dessiner l'image. Utilise Imprimer, puis « Enregistrer en PDF »." : "This browser could not draw the image. Use Print, then « Save as PDF »."}
            </p>
          )}
        </div>
      )}

      {editableHolidays && (
        <HolidayPanel
          year={cursor.year}
          locale={locale}
          country={currentCountry}
          onCountryChange={chooseCountry}
          list={list}
          yearList={yearHolidays}
          onChange={setList}
          onSuggest={onSuggestHolidays}
        />
      )}

      <div ref={frameRef} className="w-full overflow-hidden rounded-xl bg-surface-2 p-0" style={{ height: scale ? ((h * 96) / 25.4) * scale : undefined }}>
        {!scale && <div aria-hidden="true" className="aspect-[210/297]" />}
        <div
          ref={sheetRef}
          data-sheet=""
          style={{ width: `${w}mm`, height: `${h}mm`, padding: big ? "16mm" : "11mm", transform: `scale(${scale || 1})`, visibility: scale ? undefined : "hidden" }}
          className="flex origin-top-left flex-col bg-background text-foreground [font-feature-settings:'tnum']"
        >
          <header className="mb-[5mm] flex items-end justify-between gap-[6mm]">
            <div className="min-w-0">
              {title && (
                <p className="text-[3.6mm] font-semibold tracking-[0.08em] uppercase" style={{ fontSize: big ? "4.6mm" : undefined }}>
                  {title}
                </p>
              )}
              {subtitle && (
                <p data-muted="" className="text-[3mm] text-muted-foreground" style={{ fontSize: big ? "3.8mm" : undefined }}>
                  {subtitle}
                </p>
              )}
              <h3 className="mt-[2mm] leading-none font-semibold tracking-[-0.03em]" style={{ fontSize: big ? "22mm" : "15mm" }}>
                {layout === "year" ? cursor.year : month.label}
                {layout === "month" && (
                  <span data-muted="" className="ml-[3mm] font-normal text-muted-foreground" style={{ fontSize: big ? "11mm" : "7.5mm" }}>
                    {cursor.year}
                  </span>
                )}
              </h3>
            </div>
            {illustration && (
              <div data-art="" aria-hidden="true" className="shrink-0 [&_svg]:size-full" style={{ width: big ? "48mm" : "34mm", height: big ? "38mm" : "27mm" }}>
                {illustration}
              </div>
            )}
          </header>

          {layout === "month" ? (
            <MonthSheet model={month} weekdays={order.map((d) => names[d])} weekNumbers={weekNumbers} big={big} fr={fr} />
          ) : (
            <YearSheet months={months} narrow={order.map((d) => narrow[d])} weekNumbers={weekNumbers} big={big} landscape={orientation === "landscape"} />
          )}

          {layout === "month" && notes > 0 && (
            <div className="mt-[5mm]">
              <p className="text-[2.8mm] font-semibold tracking-[0.08em] uppercase">{fr ? "Notes" : "Notes"}</p>
              {Array.from({ length: notes }, (_, i) => (
                <div key={i} data-rule="" className="h-[8mm] border-b border-border" />
              ))}
            </div>
          )}
          {layout === "year" && yearHolidays.length > 0 && (
            <div className="mt-[4mm]">
              <p className="mb-[1.5mm] text-[2.6mm] font-semibold tracking-[0.08em] uppercase">{fr ? "Jours fériés" : "Holidays"}</p>
              <ul className="columns-3 gap-[6mm] text-[2.5mm] leading-[1.45]" style={{ fontSize: big ? "3.2mm" : undefined }}>
                {yearHolidays.map((hd) => (
                  <li key={hd.date + hd.label} className="break-inside-avoid">
                    <span className="inline-block w-[14mm] font-semibold tabular-nums">{new Intl.DateTimeFormat(TAG[locale], { day: "numeric", month: "short", timeZone: "UTC" }).format(utc(hd.date))}</span>
                    {hd.label}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

const PANEL = {
  fr: {
    title: (y: number) => `Jours fériés ${y}`,
    count: (n: number) => (n === 0 ? "aucune date" : n === 1 ? "1 date" : `${n} dates`),
    country: "Pays",
    none: "Aucun",
    other: "Autre pays",
    otherName: "Nom du pays",
    empty: (y: number) => `Aucune date pour ${y}. Ajoute les jours fériés de ton pays ou tes propres dates : fête locale, fermeture, anniversaire.`,
    rename: (d: string) => `Nom du ${d}`,
    remove: (l: string, d: string) => `Supprimer ${l || "la date"} (${d})`,
    custom: "Perso",
    add: "Ajouter une date",
    date: "Date",
    label: "Nom",
    labelHint: "Fête du quartier, inventaire…",
    added: (l: string, d: string) => `${l} ajouté le ${d}.`,
    duplicate: "Cette date est déjà dans la liste.",
    removed: (l: string) => `${l} supprimé.`,
    suggest: "Compléter avec l'IA",
    suggesting: "Recherche…",
    suggestNeedsCountry: "Choisis un pays d'abord.",
    suggested: (n: number) => (n === 0 ? "Rien de nouveau à ajouter." : n === 1 ? "1 date ajoutée." : `${n} dates ajoutées.`),
    suggestError: "La recherche n'a pas abouti. Réessaie dans un instant.",
  },
  en: {
    title: (y: number) => `Holidays ${y}`,
    count: (n: number) => (n === 0 ? "no dates" : n === 1 ? "1 date" : `${n} dates`),
    country: "Country",
    none: "None",
    other: "Other country",
    otherName: "Country name",
    empty: (y: number) => `No dates for ${y}. Add your country's holidays or your own dates: a local feast, a closure, a birthday.`,
    rename: (d: string) => `Name of ${d}`,
    remove: (l: string, d: string) => `Delete ${l || "the date"} (${d})`,
    custom: "Custom",
    add: "Add a date",
    date: "Date",
    label: "Name",
    labelHint: "Street festival, stocktaking…",
    added: (l: string, d: string) => `${l} added on ${d}.`,
    duplicate: "This date is already in the list.",
    removed: (l: string) => `${l} deleted.`,
    suggest: "Fill in with AI",
    suggesting: "Searching…",
    suggestNeedsCountry: "Pick a country first.",
    suggested: (n: number) => (n === 0 ? "Nothing new to add." : n === 1 ? "1 date added." : `${n} dates added.`),
    suggestError: "The search did not go through. Try again in a moment.",
  },
} as const;

function HolidayPanel({
  year,
  locale,
  country,
  onCountryChange,
  list,
  yearList,
  onChange,
  onSuggest,
}: {
  year: number;
  locale: CalendarLocale;
  country: HolidayCountry;
  onCountryChange: (c: HolidayCountry) => void;
  list: Holiday[];
  yearList: Holiday[];
  onChange: (list: Holiday[]) => void;
  onSuggest?: PrintableCalendarProps["onSuggestHolidays"];
}) {
  const t = PANEL[locale];
  const id = React.useId();
  const { announce, region } = useAnnouncer();
  // The latest list, for a suggestion that resolves after edits.
  const listRef = React.useRef(list);
  React.useEffect(() => {
    listRef.current = list;
  }, [list]);
  const rows = React.useRef<HTMLUListElement>(null);
  const dateField = React.useRef<HTMLInputElement>(null);
  const before = React.useRef("");
  const [otherName, setOtherName] = React.useState("");
  const [draft, setDraft] = React.useState({ date: "", label: "" });
  const [status, setStatus] = React.useState<"idle" | "pending" | "error">("idle");
  const fmt = (k: string) => new Intl.DateTimeFormat(TAG[locale], { weekday: "short", day: "numeric", month: "long", timeZone: "UTC" }).format(utc(k));

  const preset = presetOf(country);
  const countryName = preset ? preset.name[locale] : country === "other" ? otherName.trim() : "";

  const rename = (h: Holiday, label: string) => onChange(listRef.current.map((x) => (x === h ? { ...h, label } : x)));
  const remove = (h: Holiday, index: number) => {
    onChange(listRef.current.filter((x) => x !== h));
    announce(t.removed(h.label));
    // Keep the focus in the list: the next row, or the add form when the list is empty.
    window.setTimeout(() => {
      const buttons = rows.current?.querySelectorAll<HTMLButtonElement>("[data-remove]");
      const next = buttons?.[Math.min(index, buttons.length - 1)];
      (next ?? dateField.current)?.focus();
    }, 0);
  };
  const add = (e: React.FormEvent) => {
    e.preventDefault();
    const entry: Holiday = { date: draft.date, label: draft.label.trim(), kind: "custom" };
    if (!entry.date || !entry.label) return;
    const merged = mergeHolidays(listRef.current, [entry]);
    if (merged.length === listRef.current.length) return announce(t.duplicate);
    onChange(merged);
    announce(t.added(entry.label, fmt(entry.date)));
    setDraft({ date: draft.date, label: "" });
  };
  const suggest = async () => {
    if (!onSuggest || !countryName) return;
    setStatus("pending");
    try {
      const found = await onSuggest({ country: countryName, code: preset ? country : undefined, year, locale });
      const merged = mergeHolidays(listRef.current, found.map((h) => ({ kind: "public" as const, ...h })));
      const added = merged.length - listRef.current.length;
      if (added) onChange(merged);
      setStatus("idle");
      announce(t.suggested(added));
    } catch {
      setStatus("error");
    }
  };

  // Same-day entries keep their order while one is renamed: key by day and rank in the day.
  const keys = yearList.map((h, i) => `${h.date}-${yearList.slice(0, i).filter((x) => x.date === h.date).length}`);

  return (
    <section aria-labelledby={`${id}-h`} className="@container grid gap-3 rounded-xl bg-surface-1 p-3">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <h3 id={`${id}-h`} className="text-[13px] font-semibold">
          {t.title(year)}
          <span className="ml-2 font-normal text-muted-foreground">{t.count(yearList.length)}</span>
        </h3>
        <label className="flex items-center gap-2 text-[13px]">
          {t.country}
          <select
            value={country}
            onChange={(e) => onCountryChange(e.target.value as HolidayCountry)}
            className={cn("h-8 cursor-pointer rounded-md bg-input/70 px-2 text-[13px] [color-scheme:light] dark:[color-scheme:dark]", FOCUS_RING)}
          >
            {Object.entries(HOLIDAY_PRESETS).map(([code, p]) => (
              <option key={code} value={code}>
                {p.name[locale]}
              </option>
            ))}
            <option value="other">{t.other}</option>
            <option value="none">{t.none}</option>
          </select>
        </label>
        {country === "other" && (
          <input value={otherName} onChange={(e) => setOtherName(e.target.value)} aria-label={t.otherName} placeholder={t.otherName} className={cn(FIELD, "h-8 w-44 px-2 text-[13px]")} />
        )}
        {onSuggest && (
          <ToolbarButton
            onClick={suggest}
            disabled={status === "pending" || !countryName}
            aria-busy={status === "pending" || undefined}
            title={countryName ? undefined : t.suggestNeedsCountry}
            className="ml-auto bg-surface-2 hover:bg-surface-3"
          >
            {status === "pending" ? t.suggesting : t.suggest}
          </ToolbarButton>
        )}
        {status === "error" && (
          <p role="alert" className="basis-full text-[13px] text-destructive">
            {t.suggestError}
          </p>
        )}
      </div>

      {yearList.length ? (
        <ul ref={rows} className="grid max-h-72 gap-1 overflow-y-auto @[44rem]:grid-cols-2 @[44rem]:gap-x-4">
          {yearList.map((h, i) => {
            const day = fmt(h.date);
            return (
              <li key={keys[i]} className="flex items-center gap-2">
                <span className="w-28 shrink-0 text-[12px] text-muted-foreground tabular-nums first-letter:uppercase">{day}</span>
                <input
                  value={h.label}
                  aria-label={t.rename(day)}
                  onFocus={() => (before.current = h.label)}
                  onChange={(e) => {
                    // An emptied name falls back to the last one written.
                    if (e.target.value.trim()) before.current = e.target.value.trim();
                    rename(h, e.target.value);
                  }}
                  onBlur={(e) => {
                    if (!e.target.value.trim()) rename(h, before.current);
                    else if (e.target.value !== e.target.value.trim()) rename(h, e.target.value.trim());
                  }}
                  className={cn(FIELD, "h-8 bg-transparent px-2 text-[13px] hover:bg-input/70")}
                />
                {h.kind === "custom" && <span className="shrink-0 rounded-[5px] bg-surface-2 px-1.5 py-0.5 text-[11px] text-muted-foreground">{t.custom}</span>}
                <IconButton data-remove="" label={t.remove(h.label, day)} onClick={() => remove(h, i)} className="shrink-0">
                  {Icons.close()}
                </IconButton>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="text-[13px] text-muted-foreground">{t.empty(year)}</p>
      )}

      <form onSubmit={add} aria-label={t.add} className="flex flex-wrap items-end gap-2">
        <label className="grid gap-1 text-[12px] text-muted-foreground">
          {t.date}
          <input
            ref={dateField}
            type="date"
            required
            value={draft.date}
            onChange={(e) => setDraft((d) => ({ ...d, date: e.target.value }))}
            className={cn(FIELD, "h-8 w-40 px-2 text-[13px] [color-scheme:light] dark:[color-scheme:dark]")}
          />
        </label>
        <label className="grid min-w-40 flex-1 gap-1 text-[12px] text-muted-foreground">
          {t.label}
          <input
            required
            value={draft.label}
            placeholder={t.labelHint}
            onChange={(e) => setDraft((d) => ({ ...d, label: e.target.value }))}
            className={cn(FIELD, "h-8 px-2 text-[13px]")}
          />
        </label>
        <ToolbarButton type="submit" disabled={!draft.date || !draft.label.trim()} className="bg-surface-2 hover:bg-surface-3">
          {Icons.plus()}
          {t.add}
        </ToolbarButton>
      </form>
      {region}
    </section>
  );
}

function MonthSheet({ model, weekdays, weekNumbers, big, fr }: { model: MonthModel; weekdays: string[]; weekNumbers: boolean; big: boolean; fr: boolean }) {
  return (
    <table className="w-full flex-1 table-fixed border-collapse" aria-label={`${model.label} ${model.year}`}>
      <colgroup>
        {weekNumbers && <col style={{ width: "8mm" }} />}
        {weekdays.map((d) => (
          <col key={d} />
        ))}
      </colgroup>
      <thead>
        <tr>
          {weekNumbers && (
            <th scope="col" data-muted="" className="pb-[1.5mm] text-left text-[2.4mm] font-medium text-muted-foreground">
              <abbr title={fr ? "Semaine" : "Week"} className="no-underline">
                {fr ? "S." : "W."}
              </abbr>
            </th>
          )}
          {weekdays.map((d) => (
            <th key={d} scope="col" className="pb-[1.5mm] pl-[1.5mm] text-left font-semibold tracking-[0.06em] uppercase" style={{ fontSize: big ? "3.4mm" : "2.6mm" }}>
              {d}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {model.weeks.map((w) => (
          <tr key={w.days[0].key}>
            {weekNumbers && (
              <th scope="row" data-muted="" className="pt-[1.2mm] text-left align-top text-[2.4mm] font-medium text-muted-foreground">
                {w.week}
              </th>
            )}
            {w.days.map((d) => (
              <td
                key={d.key}
                data-rule=""
                {...(d.holidays.length && d.inMonth ? { "data-tint": "" } : {})}
                className={cn("border border-border p-[1.5mm] align-top", d.holidays.length && d.inMonth && "bg-surface-2")}
              >
                <span {...(!d.inMonth ? { "data-muted": "" } : {})} className={cn("block leading-none font-semibold", !d.inMonth && "text-muted-foreground/60")} style={{ fontSize: big ? "5.2mm" : "3.8mm" }}>
                  {d.day}
                </span>
                {d.inMonth &&
                  d.holidays.map((hd) => (
                    <span key={hd} className="mt-[1mm] block leading-tight font-medium" style={{ fontSize: big ? "2.8mm" : "2.15mm" }}>
                      {hd}
                    </span>
                  ))}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function YearSheet({ months, narrow, weekNumbers, big, landscape }: { months: MonthModel[]; narrow: string[]; weekNumbers: boolean; big: boolean; landscape: boolean }) {
  const fs = big ? 1.35 : 1;
  return (
    <div className={cn("grid flex-1 gap-x-[6mm] gap-y-[4mm]", landscape ? "grid-cols-4 grid-rows-3" : "grid-cols-3 grid-rows-4")}>
      {months.map((m) => (
        <table key={m.month} className="w-full table-fixed border-collapse self-start" aria-label={`${m.label} ${m.year}`}>
          <caption className="mb-[1.2mm] text-left font-semibold" style={{ fontSize: `${3.4 * fs}mm` }}>
            {m.label}
          </caption>
          <thead>
            <tr>
              {weekNumbers && <td style={{ width: `${4.5 * fs}mm` }} />}
              {narrow.map((d, i) => (
                <th key={i} scope="col" data-muted="" className="pb-[0.6mm] text-center font-medium text-muted-foreground" style={{ fontSize: `${2.1 * fs}mm` }}>
                  {d}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {m.weeks.map((w) => (
              <tr key={w.days[0].key}>
                {weekNumbers && (
                  <th scope="row" data-muted="" className="text-left font-normal text-muted-foreground/80" style={{ fontSize: `${1.8 * fs}mm` }}>
                    {w.week}
                  </th>
                )}
                {w.days.map((d) => (
                  <td key={d.key} className="text-center leading-[1.7]" style={{ fontSize: `${2.4 * fs}mm` }}>
                    {d.inMonth ? (
                      d.holidays.length ? (
                        <span title={d.holidays.join(", ")} className="inline-grid size-[1.6em] place-items-center rounded-full font-bold ring-[0.25mm] ring-current">
                          {d.day}
                        </span>
                      ) : (
                        d.day
                      )
                    ) : null}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      ))}
    </div>
  );
}

/* --------------------------------------------------------------- canvas */

export type SheetDrawing = {
  layout: PrintLayout;
  /** Millimetres; the context is already scaled to millimetres. */
  width: number;
  height: number;
  big: boolean;
  title?: string;
  subtitle?: string;
  year: number;
  month: MonthModel;
  months: MonthModel[];
  weekdays: string[];
  narrow: string[];
  weekNumbers: boolean;
  notes: number;
  holidays: Holiday[];
  locale: CalendarLocale;
  art?: { image: CanvasImageSource; ratio: number } | null;
};

const FONT = "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
const INK = "#111111";
const SOFT = "#8a8a8a";
const RULE = "#b4b4b4";

/** Draws the sheet in black on white with the Canvas 2D API, in millimetres. Exported for tests. */
export function drawSheet(ctx: CanvasRenderingContext2D, d: SheetDrawing) {
  const k = d.big ? 1.35 : 1;
  const pad = d.big ? 16 : 11;
  const font = (size: number, weight = 400) => (ctx.font = `${weight} ${size}px ${FONT}`);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, d.width, d.height);
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = INK;

  // Header.
  let y = pad;
  if (d.title) {
    font(3.6 * k, 600);
    y += 3.6 * k;
    ctx.fillText(d.title.toUpperCase(), pad, y);
  }
  if (d.subtitle) {
    font(3 * k);
    ctx.fillStyle = SOFT;
    y += 4 * k;
    ctx.fillText(d.subtitle, pad, y);
    ctx.fillStyle = INK;
  }
  const head = d.big ? 22 : 15;
  y += 2 + head * 0.85;
  font(head, 600);
  const big = d.layout === "year" ? String(d.year) : d.month.label;
  ctx.fillText(big, pad, y);
  if (d.layout === "month") {
    const wBig = ctx.measureText(big).width;
    font(head / 2, 400);
    ctx.fillStyle = SOFT;
    ctx.fillText(String(d.year), pad + wBig + 3, y);
    ctx.fillStyle = INK;
  }
  if (d.art) {
    const aw = d.big ? 48 : 34;
    const ah = d.big ? 38 : 27;
    const fit = Math.min(aw / d.art.ratio, ah);
    ctx.drawImage(d.art.image, d.width - pad - fit * d.art.ratio, y - fit, fit * d.art.ratio, fit);
  }
  y += 5;

  const notesH = d.notes > 0 ? 5 + 4 + d.notes * 8 : 0;
  const holidayH = d.layout === "year" && d.holidays.length ? 4 + 4 + Math.ceil(d.holidays.length / 3) * 2.5 * 1.45 * k : 0;
  const bottom = d.height - pad - notesH - holidayH;
  const left = pad;
  const right = d.width - pad;

  if (d.layout === "month") {
    const wn = d.weekNumbers ? 8 : 0;
    const colW = (right - left - wn) / 7;
    font(2.6 * k, 600);
    y += 3;
    d.weekdays.forEach((name, i) => ctx.fillText(name.toUpperCase(), left + wn + i * colW + 1.5, y));
    if (d.weekNumbers) {
      ctx.fillStyle = SOFT;
      font(2.4, 500);
      ctx.fillText(d.locale === "fr" ? "S." : "W.", left, y);
      ctx.fillStyle = INK;
    }
    y += 1.5;
    const rowH = (bottom - y) / d.month.weeks.length;
    ctx.lineWidth = 0.25;
    d.month.weeks.forEach((w, r) => {
      const top = y + r * rowH;
      if (d.weekNumbers) {
        ctx.fillStyle = SOFT;
        font(2.4, 500);
        ctx.fillText(String(w.week), left, top + 3.6);
      }
      w.days.forEach((day, c) => {
        const x = left + wn + c * colW;
        if (day.inMonth && day.holidays.length) {
          ctx.fillStyle = "#ededed";
          ctx.fillRect(x, top, colW, rowH);
        }
        ctx.strokeStyle = RULE;
        ctx.strokeRect(x, top, colW, rowH);
        ctx.fillStyle = day.inMonth ? INK : "#c4c4c4";
        font(3.8 * k, 600);
        ctx.fillText(String(day.day), x + 1.5, top + 1.5 + 3.8 * k * 0.8);
        if (day.inMonth) {
          ctx.fillStyle = INK;
          font(2.15 * k, 500);
          let ty = top + 1.5 + 3.8 * k + 2.2 * k;
          for (const name of day.holidays) for (const line of wrap(ctx, name, colW - 3)) {
            if (ty > top + rowH - 1) break;
            ctx.fillText(line, x + 1.5, ty);
            ty += 2.6 * k;
          }
        }
      });
    });
    if (d.notes > 0) {
      let ny = bottom + 5 + 2.8;
      ctx.fillStyle = INK;
      font(2.8, 600);
      ctx.fillText(d.locale === "fr" ? "NOTES" : "NOTES", left, ny);
      ny += 1.2;
      ctx.strokeStyle = RULE;
      for (let i = 1; i <= d.notes; i++) {
        ctx.beginPath();
        ctx.moveTo(left, ny + i * 8);
        ctx.lineTo(right, ny + i * 8);
        ctx.stroke();
      }
    }
    return;
  }

  // Year.
  const landscape = d.width > d.height;
  const cols = landscape ? 4 : 3;
  const rows = 12 / cols;
  const gx = 6;
  const gy = 4;
  const cellW = (right - left - gx * (cols - 1)) / cols;
  const cellH = (bottom - y - gy * (rows - 1)) / rows;
  d.months.forEach((m, i) => {
    const x0 = left + (i % cols) * (cellW + gx);
    const y0 = y + Math.floor(i / cols) * (cellH + gy);
    ctx.fillStyle = INK;
    font(3.4 * k, 600);
    ctx.fillText(m.label, x0, y0 + 3.4 * k);
    const wn = d.weekNumbers ? 4.5 * k : 0;
    const cw = (cellW - wn) / 7;
    const lh = 2.4 * k * 1.7;
    let yy = y0 + 3.4 * k + 1.2 + 2.1 * k + 0.6;
    ctx.textAlign = "center";
    ctx.fillStyle = SOFT;
    font(2.1 * k, 500);
    d.narrow.forEach((n, c) => ctx.fillText(n, x0 + wn + c * cw + cw / 2, yy));
    m.weeks.forEach((w) => {
      yy += lh;
      if (d.weekNumbers) {
        ctx.textAlign = "left";
        ctx.fillStyle = SOFT;
        font(1.8 * k);
        ctx.fillText(String(w.week), x0, yy - 0.3);
        ctx.textAlign = "center";
      }
      w.days.forEach((day, c) => {
        if (!day.inMonth) return;
        const cx = x0 + wn + c * cw + cw / 2;
        ctx.fillStyle = INK;
        if (day.holidays.length) {
          font(2.4 * k, 700);
          ctx.lineWidth = 0.25;
          ctx.strokeStyle = INK;
          ctx.beginPath();
          ctx.arc(cx, yy - 0.8 * k, 1.9 * k, 0, Math.PI * 2);
          ctx.stroke();
        } else font(2.4 * k);
        ctx.fillText(String(day.day), cx, yy);
      });
    });
    ctx.textAlign = "left";
  });
  if (d.holidays.length) {
    let hy = bottom + 4 + 2.6;
    ctx.fillStyle = INK;
    font(2.6, 600);
    ctx.fillText(d.locale === "fr" ? "JOURS FÉRIÉS" : "HOLIDAYS", left, hy);
    hy += 1.5;
    const per = Math.ceil(d.holidays.length / 3);
    const colW = (right - left - 12) / 3;
    const fmtDay = new Intl.DateTimeFormat(TAG[d.locale], { day: "numeric", month: "short", timeZone: "UTC" });
    d.holidays.forEach((hd, i) => {
      const cx = left + Math.floor(i / per) * (colW + 6);
      const cy = hy + ((i % per) + 1) * 2.5 * 1.45 * k;
      font(2.5 * k, 600);
      ctx.fillText(fmtDay.format(utc(hd.date)), cx, cy);
      font(2.5 * k);
      ctx.fillText(hd.label, cx + 14 * k, cy, colW - 14 * k);
    });
  }
}

function wrap(ctx: CanvasRenderingContext2D, text: string, max: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > max && line) {
      lines.push(line);
      line = w;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

/** The header art as an image, with its theme colours resolved and turned to ink. */
async function artImage(svg: SVGSVGElement | null): Promise<{ image: HTMLImageElement; ratio: number } | null> {
  if (!svg || typeof Image === "undefined" || typeof XMLSerializer === "undefined") return null;
  try {
    const clone = svg.cloneNode(true) as SVGSVGElement;
    const src = [svg, ...svg.querySelectorAll("*")];
    const dst = [clone, ...clone.querySelectorAll("*")];
    src.forEach((el, i) => {
      const cs = getComputedStyle(el);
      const target = dst[i] as SVGElement;
      // Ink on white: any visible stroke or fill becomes black (white fills stay white).
      const ink = (v: string) => (!v || v === "none" || /rgba?\([^)]*,\s*0\)$/.test(v) ? "none" : isLight(v) ? "#ffffff" : INK);
      target.setAttribute("stroke", ink(cs.stroke));
      target.setAttribute("fill", ink(cs.fill));
      if (cs.strokeWidth) target.setAttribute("stroke-width", cs.strokeWidth);
      target.removeAttribute("class");
      target.removeAttribute("style");
    });
    const box = svg.viewBox.baseVal;
    const ratio = box && box.width ? box.width / box.height : 1.25;
    clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    clone.setAttribute("width", String((box?.width || 400) * 2));
    clone.setAttribute("height", String((box?.height || 320) * 2));
    const url = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(clone))}`;
    const image = new Image();
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () => reject(new Error("art"));
      image.src = url;
    });
    return { image, ratio };
  } catch {
    return null;
  }
}

function isLight(color: string): boolean {
  const m = color.match(/rgba?\(([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/);
  if (!m) return false;
  const [r, g, b] = [Number(m[1]), Number(m[2]), Number(m[3])];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 200;
}
