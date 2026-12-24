/*
 * DutyRoster: a rotating on-duty calendar, as pharmacies de garde work in many West African
 * cities. Pharmacies are grouped; the groups take turns by week or by day, handing over at a
 * set time. Shows who is on duty now (from the clock and the time zone), a month grid of the
 * rota (days, and nights when another group covers them), a search by district with the next
 * duty there, and a printable roster.
 */
"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Isometric } from "../isometric/isometric";
import pharmacyFigure from "../isometric/figures/sante-pharmacy";
import { type WeekDay, atMinutes, dayKey, dayStart, daysBetween, inZone, isSameMonth, minutesOfDay, monthGrid, shiftDays, stepDate, wallTime, weekdayOrder } from "./calendar-core";
import { type SectorColor, sectorColorValue } from "./calendar-sectors";
import { fmt, formatMonth, formatShortDay, formatTime, strings, weekdayNames } from "./calendar-i18n";
import { type CalendarBaseProps, FIELD, FOCUS_RING, IconButton, Icons, ToolbarButton, useAnnouncer, useCalendarSettings, useControllableState, useNow } from "./calendar-ui";

export type DutyPharmacy = {
  id: string;
  name: string;
  /** District or neighbourhood (Akpakpa, Cadjèhoun…): what the search matches. */
  district: string;
  phone: string;
  address?: string;
  /** The duty group it belongs to. Pharmacies without a group form a group of their own. */
  group?: string;
};

export type DutyShift = "day" | "night";

export type DutyRosterProps = CalendarBaseProps & {
  pharmacies: DutyPharmacy[];
  /** Groups take turns every week (default) or every day. */
  rotation?: "week" | "day";
  /** A day on which the first group starts a turn. Weekly turns start on this weekday. Default: Saturday 3 January 2026. */
  anchor?: Date;
  /** Hand-over time, in minutes from midnight. Default 08:00 (480). */
  changeAt?: number;
  /** Group order. Default: groups in order of first appearance in `pharmacies`. */
  groups?: string[];
  /**
   * Leave out: the group on duty covers day and night. Set it: nights (from `nightFrom` to
   * the hand-over) are covered by the group this many turns ahead.
   */
  nightOffset?: number;
  /** Start of the night, in minutes. Default 20:00 (1200). Only with `nightOffset`. */
  nightFrom?: number;
  /** The month shown. Controlled. */
  month?: Date;
  defaultMonth?: Date;
  onMonthChange?: (month: Date) => void;
  /** Heading. Default « Pharmacies de garde » / "On-duty pharmacies". */
  title?: string;
  /** Header art. Default: the pharmacy figure. Pass null for none. */
  illustration?: React.ReactNode;
  className?: string;
};

const COPY = {
  fr: {
    title: "Pharmacies de garde",
    now: "De garde maintenant",
    nightNow: "De garde cette nuit",
    until: (when: string) => `Jusqu'au ${when}`,
    day: "Jour",
    night: "Nuit",
    search: "Rechercher un quartier",
    searchPlaceholder: "Akpakpa, Cadjèhoun…",
    nextIn: (d: string) => `Prochaine garde à ${d}`,
    noMatch: (q: string) => `Aucune pharmacie à « ${q} ».`,
    onDutyNowIn: (d: string) => `De garde en ce moment à ${d}`,
    from: (a: string, b: string) => `du ${a} au ${b}`,
    print: "Imprimer",
    roster: "Groupes de garde",
    month: "Mois",
    selectedDay: "Jour choisi",
    call: (name: string) => `Appeler ${name}`,
    handover: (t: string) => `Relève à ${t}`,
    group: "Groupe",
    rota: (r: "week" | "day") => (r === "week" ? "Garde d'une semaine" : "Garde d'un jour"),
    empty: "Aucune pharmacie dans la liste.",
    matches: (n: number) => (n <= 1 ? `${n} jour avec une garde dans ce quartier` : `${n} jours avec une garde dans ce quartier`),
  },
  en: {
    title: "On-duty pharmacies",
    now: "On duty now",
    nightNow: "On duty tonight",
    until: (when: string) => `Until ${when}`,
    day: "Day",
    night: "Night",
    search: "Search a district",
    searchPlaceholder: "Akpakpa, Cadjèhoun…",
    nextIn: (d: string) => `Next duty in ${d}`,
    noMatch: (q: string) => `No pharmacy in “${q}”.`,
    onDutyNowIn: (d: string) => `On duty right now in ${d}`,
    from: (a: string, b: string) => `${a} to ${b}`,
    print: "Print",
    roster: "Duty groups",
    month: "Month",
    selectedDay: "Selected day",
    call: (name: string) => `Call ${name}`,
    handover: (t: string) => `Hand-over at ${t}`,
    group: "Group",
    rota: (r: "week" | "day") => (r === "week" ? "One-week turns" : "One-day turns"),
    empty: "No pharmacy in the list.",
    matches: (n: number) => (n === 1 ? "1 day with a duty in this district" : `${n} days with a duty in this district`),
  },
};

const COLORS: SectorColor[] = ["chart-1", "chart-2", "chart-3", "chart-4", "chart-5"];
const mod = (a: number, n: number) => ((a % n) + n) % n;
/** Lowercase, no accents: « Cadjèhoun » matches "cadjehoun". */
const fold = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

/** The rota as a pure function: who is on duty at an instant, and the turn's bounds. */
export function dutyRota({
  groups,
  rotation = "week",
  anchor,
  changeAt = 480,
  nightOffset,
  nightFrom = 1200,
  zone,
}: {
  groups: string[];
  rotation?: "week" | "day";
  anchor: Date;
  changeAt?: number;
  nightOffset?: number;
  nightFrom?: number;
  zone?: string;
}) {
  const len = rotation === "week" ? 7 : 1;
  const anchorDay = dayStart(anchor, zone);
  const n = Math.max(1, groups.length);
  /** The duty day of an instant: before the hand-over, the previous day's turn still runs. */
  const dutyDay = (at: Date) => (minutesOfDay(at, zone) < changeAt ? shiftDays(dayStart(at, zone), -1, zone) : dayStart(at, zone));
  const turnIndex = (day: Date) => Math.floor(daysBetween(anchorDay, day, zone) / len);
  const isNight = (at: Date) => nightOffset !== undefined && (minutesOfDay(at, zone) >= nightFrom || minutesOfDay(at, zone) < changeAt);
  /** The group of a duty day's day shift or night shift. */
  const groupOf = (day: Date, shift: DutyShift = "day") => groups[mod(turnIndex(day) + (shift === "night" && nightOffset !== undefined ? nightOffset : 0), n)];
  const turnBounds = (day: Date) => {
    const start = atMinutes(shiftDays(anchorDay, turnIndex(day) * len, zone), changeAt, zone);
    return { start, end: atMinutes(shiftDays(start, len, zone), changeAt, zone) };
  };
  /** Who is on duty at an instant, and until when. */
  const at = (instant: Date) => {
    const day = dutyDay(instant);
    const shift: DutyShift = isNight(instant) ? "night" : "day";
    const group = groupOf(day, shift);
    let until: Date;
    if (nightOffset === undefined) until = turnBounds(day).end;
    else if (shift === "night") until = atMinutes(shiftDays(day, 1, zone), changeAt, zone);
    else until = atMinutes(day, nightFrom, zone);
    return { day, shift, group, until };
  };
  return { at, groupOf, turnBounds, dutyDay, hasNights: nightOffset !== undefined };
}

export function DutyRoster({
  pharmacies,
  rotation = "week",
  anchor,
  changeAt = 480,
  groups: groupsProp,
  nightOffset,
  nightFrom = 1200,
  month,
  defaultMonth,
  onMonthChange,
  title,
  illustration,
  className,
  ...base
}: DutyRosterProps) {
  const { locale, zone, weekStartsOn } = useCalendarSettings(base);
  const t = strings(locale);
  const c = COPY[locale];
  const now = useNow();
  const { announce, region } = useAnnouncer();
  const titleId = React.useId();
  const searchId = React.useId();
  const [shown, setShown] = useControllableState<Date>(month, () => defaultMonth ?? new Date(), onMonthChange);
  const [selected, setSelected] = React.useState<Date | null>(null);
  const [focusKey, setFocusKey] = React.useState<string | null>(null);
  const [query, setQuery] = React.useState("");
  const cells = React.useRef(new Map<string, HTMLButtonElement>());

  const groups = React.useMemo(() => {
    if (groupsProp?.length) return groupsProp;
    const out: string[] = [];
    for (const p of pharmacies) {
      const g = p.group ?? p.id;
      if (!out.includes(g)) out.push(g);
    }
    return out;
  }, [groupsProp, pharmacies]);
  const members = React.useMemo(() => {
    const map = new Map<string, DutyPharmacy[]>();
    for (const p of pharmacies) {
      const g = p.group ?? p.id;
      map.set(g, [...(map.get(g) ?? []), p]);
    }
    return map;
  }, [pharmacies]);
  const groupLabel = (g: string) => {
    const list = members.get(g) ?? [];
    return list.length === 1 && !list[0].group ? list[0].name : g;
  };
  const colorOf = (g: string) => sectorColorValue(COLORS[mod(groups.indexOf(g), COLORS.length)]);

  const anchorMs = anchor?.getTime() ?? (zone ? wallTime(2026, 0, 3, 0, zone) : new Date(Date.UTC(2026, 0, 3))).getTime();
  const rota = React.useMemo(
    () => dutyRota({ groups, rotation, anchor: new Date(anchorMs), changeAt, nightOffset, nightFrom, zone }),
    [groups, rotation, anchorMs, changeAt, nightOffset, nightFrom, zone],
  );

  const q = fold(query);
  const matches = (p: DutyPharmacy) => q.length > 0 && fold(p.district).includes(q);
  const groupMatches = (g: string) => (members.get(g) ?? []).some(matches);
  const anyMatch = q.length > 0 && pharmacies.some(matches);

  const current = now && zone && groups.length ? rota.at(now) : null;
  const weeks = zone ? monthGrid(shown, weekStartsOn, zone) : [];
  const order = weekdayOrder(weekStartsOn);
  const names = weekdayNames(locale, "short");
  const longNames = weekdayNames(locale, "long");
  const todayKey = now && zone ? dayKey(rota.dutyDay(now), zone) : null;
  const selectedDay = selected ?? (now && zone ? rota.dutyDay(now) : null);
  const selectedKey = selectedDay && zone ? dayKey(selectedDay, zone) : null;
  // The one day cell in the tab order: the focused one, else the selected one, else today, else the 1st.
  const visibleKeys = new Set(weeks.flat().filter((d) => isSameMonth(d, shown, zone)).map((d) => dayKey(d, zone)));
  const activeKey = [focusKey, selectedKey, todayKey].find((k) => k && visibleKeys.has(k)) ?? [...visibleKeys][0] ?? null;

  // The next turn, from now, where a pharmacy of the searched district is on duty.
  const nextInDistrict = React.useMemo(() => {
    if (!anyMatch || !now || !zone) return null;
    for (let i = 0; i < 400; i++) {
      const day = shiftDays(rota.dutyDay(now), i, zone);
      for (const shift of rota.hasNights ? (["day", "night"] as const) : (["day"] as const)) {
        const g = rota.groupOf(day, shift);
        const hits = (members.get(g) ?? []).filter(matches);
        if (!hits.length) continue;
        const bounds = rota.hasNights
          ? shift === "day"
            ? { start: atMinutes(day, changeAt, zone), end: atMinutes(day, nightFrom, zone) }
            : { start: atMinutes(day, nightFrom, zone), end: atMinutes(shiftDays(day, 1, zone), changeAt, zone) }
          : rota.turnBounds(day);
        if (bounds.end.getTime() <= now.getTime()) continue;
        return { pharmacies: hits, shift, ...bounds, now: bounds.start.getTime() <= now.getTime() };
      }
    }
    return null;
  }, [anyMatch, q, now, zone, rota, members, changeAt, nightFrom]); // eslint-disable-line react-hooks/exhaustive-deps

  const matchDays = anyMatch && zone ? weeks.flat().filter((d) => isSameMonth(d, shown, zone) && (groupMatches(rota.groupOf(d, "day")) || (rota.hasNights && groupMatches(rota.groupOf(d, "night"))))).length : 0;

  const when = (d: Date) => `${formatShortDay(d, locale, zone)} ${locale === "fr" ? "à" : "at"} ${formatTime(d, locale, zone)}`;

  const focusDay = (d: Date) => {
    if (!zone) return;
    const key = dayKey(d, zone);
    if (!isSameMonth(d, shown, zone)) setShown(d);
    setFocusKey(key);
    requestAnimationFrame(() => cells.current.get(key)?.focus());
  };
  const pick = (d: Date) => {
    setSelected(d);
    setFocusKey(dayKey(d, zone));
    const g = rota.groupOf(d, "day");
    announce(`${fmt(d, locale, zone, { weekday: "long", day: "numeric", month: "long" })} : ${(members.get(g) ?? []).map((p) => p.name).join(", ")}`);
  };
  const onGridKey = (e: React.KeyboardEvent, d: Date) => {
    const moves: Record<string, () => Date> = {
      ArrowLeft: () => shiftDays(d, -1, zone),
      ArrowRight: () => shiftDays(d, 1, zone),
      ArrowUp: () => shiftDays(d, -7, zone),
      ArrowDown: () => shiftDays(d, 7, zone),
      Home: () => shiftDays(d, -order.indexOf(inZone(d, zone).getDay() as WeekDay), zone),
      End: () => shiftDays(d, 6 - order.indexOf(inZone(d, zone).getDay() as WeekDay), zone),
      PageUp: () => stepDate(d, "month", -1, zone),
      PageDown: () => stepDate(d, "month", 1, zone),
    };
    const move = moves[e.key];
    if (move) {
      e.preventDefault();
      focusDay(move());
    }
  };

  const art = illustration === undefined ? <Isometric figure={pharmacyFigure} aria-hidden="true" className="h-[64px] w-[80px]" /> : illustration;

  const pharmacyRow = (p: DutyPharmacy, compact?: boolean) => (
    <li key={p.id} className={cn("flex items-center gap-3 rounded-lg px-2 py-1.5", matches(p) && "bg-surface-2")}>
      <span className="grid min-w-0 flex-1 gap-0.5">
        <span className="truncate text-[13px] font-medium">{p.name}</span>
        <span className="flex min-w-0 items-center gap-1 text-[12px] text-muted-foreground">
          {Icons.pin("size-3.5")}
          <span className="truncate">
            {p.district}
            {p.address && !compact ? ` · ${p.address}` : ""}
          </span>
        </span>
      </span>
      <a
        href={`tel:${p.phone.replace(/[^\d+]/g, "")}`}
        className={cn("shrink-0 rounded-md bg-surface-2 px-2 py-1 text-[12px] font-medium tabular-nums transition-colors hover:bg-surface-3 print:bg-transparent print:p-0", FOCUS_RING)}
      >
        <span className="sr-only">{`${c.call(p.name)}, `}</span>
        {p.phone}
      </a>
    </li>
  );

  const groupBlock = (g: string, shift?: DutyShift) => (
    <div className="grid gap-1" style={{ "--ev": colorOf(g) } as React.CSSProperties}>
      <p className="flex items-center gap-2 px-2 text-[12px] font-medium text-muted-foreground">
        <span aria-hidden="true" className="size-2 rounded-full bg-[var(--ev)]" />
        {shift && <span>{shift === "night" ? c.night : c.day} ·</span>}
        <span className="text-foreground">{groupLabel(g)}</span>
      </p>
      <ul className="grid gap-0.5">
        {(members.get(g) ?? []).map((p) => pharmacyRow(p))}
      </ul>
    </div>
  );

  return (
    <section aria-labelledby={titleId} className={cn("@container grid min-w-0 gap-3 text-foreground print:gap-2", className)}>
      {region}
      <header className="flex flex-wrap items-center gap-4 rounded-xl bg-surface-1 p-4 print:p-0">
        {art && <div className="grid h-[72px] w-[88px] shrink-0 place-items-center rounded-lg bg-surface-2 print:hidden">{art}</div>}
        <div className="grid min-w-0 flex-1 gap-0.5">
          <h2 id={titleId} className="text-lg font-semibold tracking-[-0.02em] @[36rem]:text-xl">
            {title ?? c.title}
          </h2>
          <p className="text-[13px] text-muted-foreground">
            {c.rota(rotation)} · {c.handover(formatTime(atMinutes(new Date(0), changeAt, "UTC"), locale, "UTC"))}
          </p>
        </div>
        <ToolbarButton onClick={() => window.print()} className="bg-surface-2 hover:bg-surface-3 print:hidden">
          {c.print}
        </ToolbarButton>
      </header>

      {groups.length === 0 ? (
        <p className="rounded-xl bg-surface-1 p-6 text-center text-[13px] text-muted-foreground">{c.empty}</p>
      ) : (
        <div className="grid min-w-0 items-start gap-3 @[56rem]:grid-cols-[minmax(0,1fr)_320px]">
          <div className="grid min-w-0 gap-3 rounded-xl bg-surface-1 p-3 @[36rem]:p-4 print:p-0">
            <div className="flex items-center gap-1">
              <h3 aria-live="polite" className="min-w-0 flex-1 truncate text-base font-semibold">
                {zone ? formatMonth(shown, locale, zone) : "\u00a0"}
              </h3>
              <ToolbarButton onClick={() => setShown(now ?? new Date())} className="bg-surface-2 hover:bg-surface-3 print:hidden">
                {t.today}
              </ToolbarButton>
              <IconButton label={t.previous} onClick={() => setShown(stepDate(shown, "month", -1, zone))} className="print:hidden">
                {Icons.left()}
              </IconButton>
              <IconButton label={t.next} onClick={() => setShown(stepDate(shown, "month", 1, zone))} className="print:hidden">
                {Icons.right()}
              </IconButton>
            </div>
            {!zone ? (
              <div aria-busy="true" className="h-[420px]" />
            ) : (
              <div role="grid" aria-label={`${c.title}, ${formatMonth(shown, locale, zone)}`} className="grid gap-1">
                <div role="row" className="grid grid-cols-7 gap-1">
                  {order.map((d) => (
                    <div key={d} role="columnheader" aria-label={longNames[d]} className="pb-1 text-center text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
                      {names[d].replace(".", "")}
                    </div>
                  ))}
                </div>
                {weeks.map((week) => (
                  <div key={dayKey(week[0], zone)} role="row" className="grid grid-cols-7 gap-1">
                    {week.map((d) => {
                      const key = dayKey(d, zone);
                      const inMonth = isSameMonth(d, shown, zone);
                      const dayGroup = rota.groupOf(d, "day");
                      const nightGroup = rota.hasNights ? rota.groupOf(d, "night") : null;
                      const hit = anyMatch && (groupMatches(dayGroup) || (nightGroup !== null && groupMatches(nightGroup)));
                      const isSel = key === selectedKey;
                      const isToday = key === todayKey;
                      const label = `${fmt(d, locale, zone, { weekday: "long", day: "numeric", month: "long" })}${isToday ? `, ${t.today.toLowerCase()}` : ""} : ${groupLabel(dayGroup)}${nightGroup ? `, ${c.night.toLowerCase()} ${groupLabel(nightGroup)}` : ""}`;
                      return (
                        <div key={key} role="gridcell" aria-selected={isSel}>
                          <button
                            ref={(el) => {
                              if (el) cells.current.set(key, el);
                              else cells.current.delete(key);
                            }}
                            type="button"
                            tabIndex={key === activeKey ? 0 : -1}
                            onClick={() => pick(d)}
                            onKeyDown={(e) => onGridKey(e, d)}
                            onFocus={() => setFocusKey(key)}
                            className={cn(
                              "grid h-[68px] w-full min-w-0 cursor-pointer content-start gap-1 rounded-lg bg-surface-2/60 p-1.5 text-left transition-[background-color,opacity] duration-150 hover:bg-surface-3 motion-reduce:transition-none @[36rem]:h-[76px] print:h-auto print:bg-transparent print:shadow-[inset_0_0_0_1px_var(--border)]",
                              !inMonth && "opacity-45",
                              anyMatch && !hit && "opacity-35",
                              hit && "bg-[color-mix(in_srgb,var(--primary)_16%,var(--surface-2))]",
                              isSel && "bg-surface-3 shadow-[inset_0_0_0_1.5px_var(--foreground)]",
                              FOCUS_RING,
                            )}
                          >
                            <span className="sr-only">{label}</span>
                            <span
                              aria-hidden="true"
                              className={cn(
                                "grid size-6 place-items-center rounded-full text-[12px] font-semibold tabular-nums",
                                isToday && "bg-primary text-primary-foreground",
                              )}
                            >
                              {fmt(d, locale, zone, { day: "numeric" })}
                            </span>
                            <Chip label={groupLabel(dayGroup)} color={colorOf(dayGroup)} night={false} />
                            {nightGroup && <Chip label={groupLabel(nightGroup)} color={colorOf(nightGroup)} night />}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            )}
            <section aria-label={c.roster} className="grid gap-2 pt-1">
              <h3 className="text-[13px] font-semibold">{c.roster}</h3>
              <ul className="grid gap-x-4 gap-y-3 @[36rem]:grid-cols-2">
                {groups.map((g) => (
                  <li key={g}>
                    {groupBlock(g)}
                  </li>
                ))}
              </ul>
            </section>
          </div>

          <aside className="grid min-w-0 content-start gap-3 print:hidden">
            <div role="region" aria-label={current?.shift === "night" ? c.nightNow : c.now} className="grid gap-3 rounded-xl bg-surface-1 p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="grid gap-0.5">
                  <p className="flex items-center gap-2 text-[13px] font-semibold">
                    <span aria-hidden="true" className="size-2 rounded-full bg-primary" />
                    {current?.shift === "night" ? c.nightNow : c.now}
                  </p>
                  <p className="text-[12px] text-muted-foreground">{current ? c.until(when(current.until)) : "\u00a0"}</p>
                </div>
              </div>
              {current ? groupBlock(current.group) : <div aria-busy="true" className="h-24" />}
            </div>

            <div className="grid gap-2 rounded-xl bg-surface-1 p-4">
              <label htmlFor={searchId} className="text-[13px] font-semibold">
                {c.search}
              </label>
              <input
                id={searchId}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={c.searchPlaceholder}
                autoComplete="off"
                className={cn(FIELD, "h-10 px-3")}
              />
              <div aria-live="polite" className="grid gap-2">
                {q.length > 0 && !anyMatch && <p className="text-[13px] text-muted-foreground">{c.noMatch(query.trim())}</p>}
                {nextInDistrict && (
                  <div className="grid gap-1 pt-1">
                    <p className="px-2 text-[12px] font-medium text-muted-foreground">
                      {nextInDistrict.now ? c.onDutyNowIn(nextInDistrict.pharmacies[0].district) : c.nextIn(nextInDistrict.pharmacies[0].district)}
                    </p>
                    <p className="px-2 text-[13px] font-medium first-letter:uppercase">{c.from(when(nextInDistrict.start), when(nextInDistrict.end))}</p>
                    <ul className="grid gap-0.5">
                      {nextInDistrict.pharmacies.map((p) => pharmacyRow(p, true))}
                    </ul>
                    <p className="px-2 text-[12px] text-muted-foreground">{c.matches(matchDays)}</p>
                  </div>
                )}
              </div>
            </div>

            {selectedDay && zone && (
              <div role="region" aria-label={c.selectedDay} className="grid gap-3 rounded-xl bg-surface-1 p-4">
                <p className="text-[13px] font-semibold first-letter:uppercase">{fmt(selectedDay, locale, zone, { weekday: "long", day: "numeric", month: "long" })}</p>
                {groupBlock(rota.groupOf(selectedDay, "day"), rota.hasNights ? "day" : undefined)}
                {rota.hasNights && groupBlock(rota.groupOf(selectedDay, "night"), "night")}
              </div>
            )}
          </aside>
        </div>
      )}
    </section>
  );
}

function Chip({ label, color, night }: { label: string; color: string; night: boolean }) {
  return (
    <span aria-hidden="true" style={{ "--ev": color } as React.CSSProperties} className="flex min-w-0 items-center gap-1 rounded-[5px] bg-[color-mix(in_srgb,var(--ev)_16%,var(--surface-1))] px-1 py-0.5 text-[11px] leading-none font-medium text-[color-mix(in_srgb,var(--ev)_55%,var(--foreground))]">
      {night ? (
        <svg viewBox="0 0 24 24" className="size-3 shrink-0" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
          <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />
        </svg>
      ) : (
        <span className="size-1.5 shrink-0 rounded-full bg-[var(--ev)]" />
      )}
      <span className="truncate">{label}</span>
    </span>
  );
}
