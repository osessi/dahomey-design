/*
 * SectorAgenda: a day or week agenda dressed for a trade. The header carries the sector's
 * figure and the day's figures (counted from the events shown), the legend filters the
 * categories, the grid is the calendar's own CalendarDay / CalendarWeek, and a side panel
 * lists what comes next and the details of the selected booking.
 */
"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Isometric } from "../isometric/isometric";
import { type Occurrence, dayStart, expandEvents, isSameDay, newEventId, shiftDays } from "./calendar-core";
import { CalendarDay } from "./calendar-day";
import {
  type CalendarSector,
  type SectorCategory,
  type SectorEvent,
  type SectorId,
  agree,
  resolveSector,
  sectorColorValue,
  sectorWord,
} from "./calendar-sectors";
import { formatDuration, formatEventWhen, formatLongDay, formatShortDay, formatTime, strings } from "./calendar-i18n";
import {
  type CalendarBaseProps,
  FOCUS_RING,
  IconButton,
  Icons,
  Segmented,
  ToolbarButton,
  useAnnouncer,
  useCalendarSettings,
  useControllableState,
  useNow,
} from "./calendar-ui";
import { CalendarWeek } from "./calendar-week";
import { SECTOR_FIGURES } from "./sector-figures";
import type { TimeRangeDraft } from "./time-grid";

export type SectorAgendaView = "day" | "week";

export type SectorAgendaProps = CalendarBaseProps & {
  /** A sector pack, or the id of a built-in one (`"dental"`, `"salon"`…). */
  sector: CalendarSector | SectorId;
  /** Controlled events. `category` picks the colour and the figure. */
  events?: SectorEvent[];
  /** Initial events when uncontrolled. */
  defaultEvents?: SectorEvent[];
  /** Fires with the whole new list after a create, move, resize or status change. */
  onEventsChange?: (events: SectorEvent[]) => void;
  /** The day shown (any instant). Controlled. */
  date?: Date;
  /** Initial day when uncontrolled. Default: today. */
  defaultDate?: Date;
  onDateChange?: (date: Date) => void;
  view?: SectorAgendaView;
  /** Initial view when uncontrolled. Default `"day"`. */
  defaultView?: SectorAgendaView;
  onViewChange?: (view: SectorAgendaView) => void;
  /** Fires when time is dragged on empty space. Leave it out and a booking of the first shown category is added. */
  onEventCreate?: (draft: TimeRangeDraft & { category: string }) => void;
  onEventClick?: (occurrence: Occurrence & SectorEvent) => void;
  /** How many upcoming bookings the side panel lists. Default 6. */
  upcomingLimit?: number;
  /** No drag, no resize, no create, no status change. */
  readOnly?: boolean;
  /** Draws a figure from its slug. Default: the isometric figures of the sector packs. */
  renderFigure?: (slug: string, props: { className?: string; color?: string; interactive?: boolean }) => React.ReactNode;
  className?: string;
  /** Classes of the grid (its height: `h-[600px]` by default). */
  gridClassName?: string;
};

type Occ = Occurrence & SectorEvent;

const COPY = {
  fr: {
    upcoming: "À venir",
    done: (w: CalendarSector["vocabulary"]["booking"]) => agree(w, "Terminés", "Terminées"),
    ongoing: "En cours",
    next: (w: CalendarSector["vocabulary"]["booking"]) => `${agree(w, "Prochains", "Prochaines")} ${w.fr.many}`,
    nextOne: (w: CalendarSector["vocabulary"]["booking"]) => `${agree(w, "Prochain", "Prochaine")} ${w.fr.one}`,
    none: (w: CalendarSector["vocabulary"]["booking"]) => `${agree(w, "Aucun", "Aucune")} ${w.fr.one} à venir`,
    categories: "Catégories",
    in: (d: string) => `dans ${d}`,
    until: (t: string) => `jusqu'à ${t}`,
    cancelled: (w: CalendarSector["vocabulary"]["booking"]) => agree(w, "annulé", "annulée"),
    pending: "à confirmer",
    cancel: (w: CalendarSector["vocabulary"]["booking"]) => `Annuler ${agree(w, "le", "la")} ${w.fr.one}`,
    restore: "Rétablir",
    restored: (w: CalendarSector["vocabulary"]["booking"]) => agree(w, "rétabli", "rétablie"),
    close: "Fermer",
    shown: (label: string) => `${label} affiché`,
    hidden: (label: string) => `${label} masqué`,
    view: "Vue",
    allDone: (w: CalendarSector["vocabulary"]["booking"]) => `${agree(w, "Tous les", "Toutes les")} ${w.fr.many} du jour sont ${agree(w, "passés", "passées")}.`,
    nextAt: (w: CalendarSector["vocabulary"]["booking"], t: string) => `${agree(w, "Prochain", "Prochaine")} à ${t}`,
  },
  en: {
    upcoming: "Upcoming",
    done: () => "Done",
    ongoing: "Now",
    next: (w: CalendarSector["vocabulary"]["booking"]) => `Next ${w.en.many}`,
    nextOne: (w: CalendarSector["vocabulary"]["booking"]) => `Next ${w.en.one}`,
    none: (w: CalendarSector["vocabulary"]["booking"]) => `No upcoming ${w.en.many}`,
    categories: "Categories",
    in: (d: string) => `in ${d}`,
    until: (t: string) => `until ${t}`,
    cancelled: () => "cancelled",
    pending: "to confirm",
    cancel: (w: CalendarSector["vocabulary"]["booking"]) => `Cancel ${w.en.one}`,
    restore: "Restore",
    restored: () => "restored",
    close: "Close",
    shown: (label: string) => `${label} shown`,
    hidden: (label: string) => `${label} hidden`,
    view: "View",
    allDone: (w: CalendarSector["vocabulary"]["booking"]) => `All of today's ${w.en.many} are over.`,
    nextAt: (_w: CalendarSector["vocabulary"]["booking"], t: string) => `Next at ${t}`,
  },
};

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function defaultFigure(slug: string, { className, color, interactive = false }: { className?: string; color?: string; interactive?: boolean }) {
  const figure = SECTOR_FIGURES[slug];
  if (!figure) return null;
  return <Isometric figure={figure} interactive={interactive} color={color} aria-hidden="true" className={className} />;
}

export function SectorAgenda({
  sector: sectorProp,
  events,
  defaultEvents,
  onEventsChange,
  date,
  defaultDate,
  onDateChange,
  view,
  defaultView = "day",
  onViewChange,
  onEventCreate,
  onEventClick,
  upcomingLimit = 6,
  readOnly,
  renderFigure = defaultFigure,
  className,
  gridClassName,
  ...base
}: SectorAgendaProps) {
  const sector = resolveSector(sectorProp);
  const { locale, zone, weekStartsOn } = useCalendarSettings(base);
  const t = strings(locale);
  const c = COPY[locale];
  const booking = sector.vocabulary.booking;
  const now = useNow();
  const { announce, region } = useAnnouncer();
  const [list, setList] = useControllableState<SectorEvent[]>(events, defaultEvents ?? [], onEventsChange);
  const [current, setCurrent] = useControllableState<Date>(date, () => defaultDate ?? new Date(), onDateChange);
  const [mode, setMode] = useControllableState<SectorAgendaView>(view, defaultView, onViewChange);
  const [hidden, setHidden] = React.useState<Set<string>>(() => new Set());
  const [selectedKey, setSelectedKey] = React.useState<string | null>(null);
  const titleId = React.useId();
  const nextId = React.useId();

  const categoryById = React.useMemo(() => new Map(sector.categories.map((cat) => [cat.id, cat])), [sector]);
  const catOf = React.useCallback((e: Pick<SectorEvent, "category">) => categoryById.get(e.category ?? "") ?? sector.categories[0], [categoryById, sector]);

  // What the grid draws: visible categories only, coloured by category, cancelled ones greyed.
  const shown = React.useMemo(
    () =>
      list
        .filter((e) => !hidden.has(catOf(e).id))
        .map((e) => ({
          ...e,
          color: e.status === "cancelled" ? "neutral" : (e.color ?? sectorColorValue(catOf(e).color)),
          title: e.status === "cancelled" ? `${e.title} (${c.cancelled(booking)})` : e.title,
        })),
    [list, hidden, catOf, c, booking],
  );

  // The focus day's bookings, counted from the events themselves.
  const day = zone ? dayStart(current, zone) : null;
  const dayMs = day?.getTime() ?? 0;
  const today = React.useMemo(() => {
    if (!day || !zone) return [] as Occ[];
    return (expandEvents(list, day, shiftDays(day, 1, zone), zone) as Occ[]).sort((a, b) => a.start.getTime() - b.start.getTime());
  }, [list, dayMs, zone]); // eslint-disable-line react-hooks/exhaustive-deps
  const active = today.filter((o) => o.status !== "cancelled");
  const nowMs = now?.getTime() ?? null;
  const counts = {
    total: active.length,
    done: nowMs === null ? 0 : active.filter((o) => o.end.getTime() <= nowMs).length,
    ongoing: nowMs === null ? [] : active.filter((o) => o.start.getTime() <= nowMs && o.end.getTime() > nowMs),
    upcoming: nowMs === null ? active.length : active.filter((o) => o.start.getTime() > nowMs).length,
    cancelled: today.length - active.length,
    pending: active.filter((o) => o.status === "pending").length,
  };
  const perCategory = (cat: SectorCategory) => active.filter((o) => catOf(o).id === cat.id).length;

  // What comes next, from now, over the next four weeks.
  const upcoming = React.useMemo(() => {
    if (!now || !zone) return [] as Occ[];
    const from = dayStart(now, zone);
    return (expandEvents(list, from, shiftDays(from, 28, zone), zone) as Occ[])
      .filter((o) => o.end.getTime() > now.getTime() && o.status !== "cancelled" && !hidden.has(catOf(o).id))
      .sort((a, b) => a.start.getTime() - b.start.getTime())
      .slice(0, upcomingLimit);
  }, [list, now, zone, hidden, catOf, upcomingLimit]);

  const selected = React.useMemo(() => {
    if (!selectedKey || !zone) return null;
    const id = selectedKey.split("@")[0];
    const source = list.find((e) => e.id === id);
    if (!source) return null;
    if (selectedKey === id) return { ...source, key: id, source } as Occ;
    const from = shiftDays(dayStart(source.start, zone), -1, zone);
    const until = source.recurrence?.until ?? shiftDays(from, 800, zone);
    return (expandEvents([source], from, shiftDays(until, 2, zone), zone) as Occ[]).find((o) => o.key === selectedKey) ?? null;
  }, [selectedKey, list, zone]);

  const isToday = now && day ? isSameDay(now, day, zone) : false;
  const dayTitle = day ? (isToday ? t.today : cap(formatLongDay(day, locale, zone))) : "";

  const summary = (() => {
    if (!day || !now) return "";
    if (counts.total === 0) return sector.empty.title[locale];
    if (counts.ongoing.length) {
      const o = counts.ongoing[0];
      return `${c.ongoing}${locale === "fr" ? " : " : ": "}${o.client ?? o.title}, ${c.until(formatTime(o.end, locale, zone))}`;
    }
    const next = active.find((o) => o.start.getTime() > now.getTime());
    if (next) return `${c.nextAt(booking, formatTime(next.start, locale, zone))}${next.client ? ` · ${next.client}` : ""}`;
    return c.allDone(booking);
  })();

  const update = (next: SectorEvent) => setList((prev) => (prev.some((e) => e.id === next.id) ? prev.map((e) => (e.id === next.id ? next : e)) : [...prev, next]));

  const toggleCategory = (cat: SectorCategory) => {
    const label = cat.label[locale];
    const hide = !hidden.has(cat.id);
    const next = new Set(hidden);
    if (hide) next.add(cat.id);
    else next.delete(cat.id);
    setHidden(next);
    announce(hide ? c.hidden(label) : c.shown(label));
  };

  const create = (draft: TimeRangeDraft) => {
    const cat = sector.categories.find((x) => !hidden.has(x.id)) ?? sector.categories[0];
    if (onEventCreate) return onEventCreate({ ...draft, category: cat.id });
    const event: SectorEvent = { id: newEventId(), title: cat.label[locale], start: draft.start, end: draft.end, allDay: draft.allDay, category: cat.id, status: "pending" };
    update(event);
    setSelectedKey(event.id);
  };

  const viewProps = {
    locale,
    timeZone: zone,
    weekStartsOn,
    date: current,
    onDateChange: setCurrent,
    events: shown,
    readOnly,
    selectedKey,
    scrollTo: isToday ? undefined : Math.max(0, sector.hours[0] - 30),
    onEventCreate: readOnly ? undefined : create,
    onEventChange: (moved: SectorEvent) => {
      const original = list.find((e) => e.id === moved.id);
      if (original) update({ ...original, start: moved.start, end: moved.end, allDay: moved.allDay });
    },
    onEventClick: (occ: Occurrence) => {
      setSelectedKey(occ.key);
      const source = list.find((e) => e.id === occ.source.id);
      onEventClick?.({ ...(source ?? occ.source), ...occ, title: source?.title ?? occ.title } as Occ);
    },
    gridClassName: cn("h-[600px]", gridClassName),
    headerActions: (
      <Segmented
        label={c.view}
        value={mode}
        onChange={setMode}
        options={[
          { value: "day", label: t.day },
          { value: "week", label: t.week },
        ]}
      />
    ),
  };

  const relative = (o: Occ) => {
    if (!now) return "";
    if (o.start.getTime() <= now.getTime()) return c.ongoing;
    const minutes = Math.round((o.start.getTime() - now.getTime()) / 60_000);
    if (isSameDay(o.start, now, zone) && minutes < 12 * 60) return c.in(formatDuration(Math.max(1, minutes), locale));
    return "";
  };

  const setStatus = (o: Occ, status: SectorEvent["status"]) => {
    const source = list.find((e) => e.id === o.source.id);
    if (!source) return;
    update({ ...source, status });
    const sep = locale === "fr" ? " : " : ": ";
    announce(status === "cancelled" ? `${o.client ?? o.title}${sep}${c.cancelled(booking)}` : `${o.client ?? o.title}${sep}${c.restored(booking)}`);
  };

  return (
    <section aria-labelledby={titleId} className={cn("@container grid min-w-0 gap-3 text-foreground", className)}>
      {region}
      <header className="grid gap-4 rounded-xl bg-surface-1 p-4 @[44rem]:grid-cols-[minmax(0,1fr)_auto] @[44rem]:items-center">
        <div className="flex min-w-0 items-center gap-4">
          <div className="grid h-[72px] w-[88px] shrink-0 place-items-center rounded-lg bg-surface-2">
            {renderFigure(sector.figure, { className: "h-[64px] w-[80px]", interactive: true })}
          </div>
          <div className="grid min-w-0 gap-0.5">
            <p className="truncate text-[12px] font-medium text-muted-foreground">{sector.name[locale]}</p>
            <h2 id={titleId} className="truncate text-lg font-semibold tracking-[-0.02em] @[36rem]:text-xl">
              {dayTitle || "\u00a0"}
            </h2>
            <p className="truncate text-[13px] text-muted-foreground" aria-live="polite">
              {summary || "\u00a0"}
            </p>
          </div>
        </div>
        <dl className="grid grid-cols-3 gap-2 @[44rem]:w-[360px]">
          {[
            { label: cap(sectorWord(booking, locale, 2)), value: counts.total, hint: counts.cancelled ? `${counts.cancelled} ${c.cancelled(booking)}${counts.cancelled > 1 && locale === "fr" ? "s" : ""}` : counts.pending ? `${counts.pending} ${c.pending}` : null },
            { label: c.done(booking), value: counts.done, hint: null },
            { label: c.upcoming, value: counts.upcoming, hint: counts.ongoing.length ? `${counts.ongoing.length} ${c.ongoing.toLowerCase()}` : null },
          ].map((s) => (
            <div key={s.label} className="grid min-w-0 gap-0.5 rounded-lg bg-surface-2 px-3 py-2">
              <dt className="truncate text-[11px] font-medium text-muted-foreground">{s.label}</dt>
              <dd className="flex items-baseline gap-1.5">
                <span className="text-xl font-semibold tabular-nums tracking-[-0.02em]">{now ? s.value : "–"}</span>
                {s.hint && now && <span className="truncate text-[11px] text-muted-foreground">{s.hint}</span>}
              </dd>
            </div>
          ))}
        </dl>
      </header>

      <div role="group" aria-label={c.categories} className="flex flex-wrap items-center gap-1.5">
        {sector.categories.map((cat) => {
          const on = !hidden.has(cat.id);
          const color = sectorColorValue(cat.color);
          return (
            <button
              key={cat.id}
              type="button"
              aria-pressed={on}
              onClick={() => toggleCategory(cat)}
              style={{ "--ev": color } as React.CSSProperties}
              className={cn(
                "group/cat inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg bg-surface-1 pr-3 pl-1 text-[13px] font-medium transition-[background-color,opacity] duration-150 hover:bg-surface-2 aria-[pressed=false]:opacity-55 motion-reduce:transition-none",
                FOCUS_RING,
              )}
            >
              <span aria-hidden="true" className="grid h-7 w-8 place-items-center rounded-md bg-[color-mix(in_srgb,var(--ev)_14%,var(--surface-2))]">
                {renderFigure(cat.figure, { className: "h-6 w-7", color })}
              </span>
              <span className={cn(!on && "line-through decoration-muted-foreground/60")}>{cat.label[locale]}</span>
              <span className="text-[12px] text-muted-foreground tabular-nums">{now ? perCategory(cat) : ""}</span>
            </button>
          );
        })}
      </div>

      <div className="grid min-w-0 items-start gap-3 @[60rem]:grid-cols-[minmax(0,1fr)_300px]">
        <div className="min-w-0">{mode === "week" ? <CalendarWeek {...viewProps} /> : <CalendarDay {...viewProps} />}</div>

        <aside aria-labelledby={nextId} className="grid min-w-0 content-start gap-3">
          {selected && (
            <Details
              occ={selected}
              category={catOf(selected)}
              sector={sector}
              locale={locale}
              zone={zone}
              readOnly={readOnly}
              renderFigure={renderFigure}
              onClose={() => setSelectedKey(null)}
              onStatus={(status) => setStatus(selected, status)}
              labels={c}
            />
          )}
          <div className="grid gap-1 rounded-xl bg-surface-1 p-2">
            <h3 id={nextId} className="px-2 pt-1.5 pb-1 text-[13px] font-semibold">
              {c.next(booking)}
            </h3>
            {!now || !zone ? (
              <div aria-busy="true" className="h-40" />
            ) : upcoming.length === 0 ? (
              <div className="grid justify-items-center gap-1 px-4 pt-2 pb-6 text-center">
                {renderFigure(sector.figure, { className: "h-[120px] w-[150px]", interactive: true })}
                <p className="text-sm font-semibold">{c.none(booking)}</p>
                <p className="text-[13px] text-pretty text-muted-foreground">{sector.empty.hint[locale]}</p>
              </div>
            ) : (
              <ol className="grid gap-0.5">
                {upcoming.map((o) => {
                  const cat = catOf(o);
                  const color = sectorColorValue(cat.color);
                  const rel = relative(o);
                  const sameDay = isSameDay(o.start, now, zone);
                  return (
                    <li key={o.key}>
                      <button
                        type="button"
                        aria-current={selectedKey === o.key || undefined}
                        onClick={() => {
                          setSelectedKey(o.key);
                          setCurrent(o.start);
                        }}
                        style={{ "--ev": color } as React.CSSProperties}
                        className={cn(
                          "flex w-full cursor-pointer items-center gap-3 rounded-lg px-2 py-2 text-left transition-colors hover:bg-surface-2 aria-[current=true]:bg-surface-2 motion-reduce:transition-none",
                          FOCUS_RING,
                        )}
                      >
                        <span className="grid w-12 shrink-0 text-right leading-tight">
                          <span className="text-[13px] font-semibold tabular-nums">{formatTime(o.start, locale, zone)}</span>
                          <span className="truncate text-[11px] text-muted-foreground">{sameDay ? formatTime(o.end, locale, zone) : formatShortDay(o.start, locale, zone).split(" ").slice(0, 2).join(" ")}</span>
                        </span>
                        <span aria-hidden="true" className="grid h-9 w-10 shrink-0 place-items-center rounded-md bg-[color-mix(in_srgb,var(--ev)_14%,var(--surface-2))]">
                          {renderFigure(cat.figure, { className: "h-8 w-9", color })}
                        </span>
                        <span className="grid min-w-0 flex-1 gap-0.5">
                          <span className="truncate text-[13px] font-medium">{o.client ?? o.title}</span>
                          <span className="truncate text-[12px] text-muted-foreground">
                            {cat.label[locale]}
                            {o.staff ? ` · ${o.staff}` : ""}
                          </span>
                        </span>
                        {rel && (
                          <span
                            className={cn(
                              "shrink-0 rounded-md px-1.5 py-0.5 text-[11px] font-medium tabular-nums",
                              rel === c.ongoing ? "bg-primary text-primary-foreground" : "bg-surface-2 text-muted-foreground",
                            )}
                          >
                            {rel}
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ol>
            )}
          </div>
        </aside>
      </div>
    </section>
  );
}

function Details({
  occ,
  category,
  sector,
  locale,
  zone,
  readOnly,
  renderFigure,
  onClose,
  onStatus,
  labels,
}: {
  occ: Occ;
  category: SectorCategory;
  sector: CalendarSector;
  locale: "fr" | "en";
  zone?: string;
  readOnly?: boolean;
  renderFigure: NonNullable<SectorAgendaProps["renderFigure"]>;
  onClose: () => void;
  onStatus: (status: SectorEvent["status"]) => void;
  labels: (typeof COPY)["fr"] | (typeof COPY)["en"];
}) {
  const color = sectorColorValue(category.color);
  const booking = sector.vocabulary.booking;
  const cancelled = occ.status === "cancelled";
  const headingId = React.useId();
  const rows: [string, string][] = [];
  if (occ.client) rows.push([cap(sector.vocabulary.client[locale].one), occ.client]);
  if (occ.staff) rows.push([cap(sector.vocabulary.staff[locale].one), occ.staff]);
  if (occ.location) rows.push([locale === "fr" ? "Lieu" : "Where", occ.location]);
  return (
    <div role="region" aria-labelledby={headingId} style={{ "--ev": color } as React.CSSProperties} className="grid gap-3 rounded-xl bg-surface-1 p-4">
      <div className="flex items-start gap-3">
        <span aria-hidden="true" className="grid h-14 w-16 shrink-0 place-items-center rounded-lg bg-[color-mix(in_srgb,var(--ev)_14%,var(--surface-2))]">
          {renderFigure(category.figure, { className: "h-12 w-14", color, interactive: true })}
        </span>
        <div className="grid min-w-0 flex-1 gap-0.5">
          <p className="text-[12px] font-medium text-[color-mix(in_srgb,var(--ev)_60%,var(--foreground))]">{category.label[locale]}</p>
          <h3 id={headingId} className={cn("text-[15px] leading-snug font-semibold", cancelled && "text-muted-foreground line-through")}>
            {occ.client ?? occ.title}
          </h3>
          <p className="text-[12px] text-muted-foreground first-letter:uppercase">{formatEventWhen(occ, locale, zone)}</p>
        </div>
        <IconButton label={labels.close} onClick={onClose} className="-mt-1 -mr-1">
          {Icons.close()}
        </IconButton>
      </div>
      {(rows.length > 0 || occ.status) && (
        <dl className="grid gap-1.5 text-[13px]">
          {rows.map(([k, v]) => (
            <div key={k} className="grid grid-cols-[96px_minmax(0,1fr)] gap-2">
              <dt className="text-muted-foreground">{k}</dt>
              <dd className="truncate font-medium">{v}</dd>
            </div>
          ))}
          {(occ.status === "pending" || cancelled) && (
            <div className="grid grid-cols-[96px_minmax(0,1fr)] gap-2">
              <dt className="text-muted-foreground">{locale === "fr" ? "Statut" : "Status"}</dt>
              <dd className="font-medium first-letter:uppercase">{cancelled ? labels.cancelled(booking) : labels.pending}</dd>
            </div>
          )}
        </dl>
      )}
      {occ.description && <p className="text-[13px] leading-relaxed text-pretty text-muted-foreground">{occ.description}</p>}
      {!readOnly && (
        <div className="flex justify-end">
          <ToolbarButton onClick={() => onStatus(cancelled ? "confirmed" : "cancelled")} className="bg-surface-2 hover:bg-surface-3">
            {cancelled ? labels.restore : labels.cancel(booking)}
          </ToolbarButton>
        </div>
      )}
    </div>
  );
}

export type { CalendarSector, SectorEvent, SectorId };
