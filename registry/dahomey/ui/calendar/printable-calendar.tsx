/*
 * PrintableCalendar: a print-ready calendar page. A month (A4 or A3, portrait or landscape)
 * or a full year, with a title, ISO week numbers, holidays written in their day, optional
 * note lines and an optional header art slot. The preview follows the theme; printing and
 * the PNG export put black ink on white paper.
 *
 * « Imprimer » prints only this sheet, with an @page size rule added just for that print.
 * « Télécharger en PNG » draws the same page with the Canvas 2D API (no dependency).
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
import { FOCUS_RING, IconButton, Icons, Segmented, ToolbarButton, useWidth } from "./calendar-ui";

/* ------------------------------------------------------------- holidays */

export type Holiday = { date: string; name: string };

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
  religionsEve: ["Veille de la fête des religions traditionnelles", "Eve of Traditional Religions Day"],
  religions: ["Fête des religions traditionnelles", "Traditional Religions Day"],
  easterMonday: ["Lundi de Pâques", "Easter Monday"],
  labour: ["Fête du Travail", "Labour Day"],
  ascension: ["Ascension", "Ascension Day"],
  whitMonday: ["Lundi de Pentecôte", "Whit Monday"],
  national: ["Fête nationale", "Independence Day"],
  assumption: ["Assomption", "Assumption Day"],
  allSaints: ["Toussaint", "All Saints' Day"],
  christmas: ["Noël", "Christmas Day"],
} as const;

/**
 * Legal holidays of Benin for a year, sorted. Fixed dates and Easter Monday, Ascension and
 * Whit Monday: law 90-019 (1990). Traditional religions day: 10 January from 1998 to 2024
 * (law 97-031), then the second Friday of January and the Thursday before it, from 2025
 * (law 2024-32). Islamic holidays are not computed: add them through `extra`.
 */
export function beninHolidays(year: number, options: { locale?: CalendarLocale; extra?: Holiday[] } = {}): Holiday[] {
  const i = options.locale === "en" ? 1 : 0;
  const n = (k: keyof typeof NAMES) => NAMES[k][i];
  const easter = easterSunday(year);
  const list: Holiday[] = [
    { date: key(year, 0, 1), name: n("newYear") },
    { date: plus(easter, 1), name: n("easterMonday") },
    { date: key(year, 4, 1), name: n("labour") },
    { date: plus(easter, 39), name: n("ascension") },
    { date: plus(easter, 50), name: n("whitMonday") },
    { date: key(year, 7, 1), name: n("national") },
    { date: key(year, 7, 15), name: n("assumption") },
    { date: key(year, 10, 1), name: n("allSaints") },
    { date: key(year, 11, 25), name: n("christmas") },
  ];
  if (year >= 2025) {
    const jan1 = new Date(Date.UTC(year, 0, 1)).getUTCDay();
    const secondFriday = 1 + ((5 - jan1 + 7) % 7) + 7;
    list.push({ date: key(year, 0, secondFriday - 1), name: n("religionsEve") }, { date: key(year, 0, secondFriday), name: n("religions") });
  } else if (year >= 1998) list.push({ date: key(year, 0, 10), name: n("religions") });
  return [...list, ...(options.extra ?? [])].sort((a, b) => a.date.localeCompare(b.date));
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
  for (const h of holidays) byDay.set(h.date, [...(byDay.get(h.date) ?? []), h.name]);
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
  /** Holidays written in their day: a list, or a function of the year (`(y) => beninHolidays(y)`). */
  holidays?: Holiday[] | ((year: number) => Holiday[]);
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

  const yearHolidays = React.useMemo(() => (typeof holidays === "function" ? holidays(cursor.year) : (holidays ?? [])), [holidays, cursor.year]);
  // The month view also shows a few days of the months around it.
  const nearHolidays = React.useMemo(() => {
    if (typeof holidays !== "function") return holidays ?? [];
    return [...holidays(cursor.year - 1), ...yearHolidays, ...holidays(cursor.year + 1)];
  }, [holidays, yearHolidays, cursor.year]);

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

  const step = (n: number) =>
    setCursor((c) => (layout === "year" ? { ...c, year: c.year + n } : { year: c.year + Math.floor((c.month + n) / 12), month: (((c.month + n) % 12) + 12) % 12 }));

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
                  <li key={hd.date + hd.name} className="break-inside-avoid">
                    <span className="inline-block w-[14mm] font-semibold tabular-nums">{new Intl.DateTimeFormat(TAG[locale], { day: "numeric", month: "short", timeZone: "UTC" }).format(utc(hd.date))}</span>
                    {hd.name}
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
      ctx.fillText(hd.name, cx + 14 * k, cy, colW - 14 * k);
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
