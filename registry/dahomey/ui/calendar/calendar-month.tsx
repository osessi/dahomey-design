/*
 * CalendarMonth: the month as an ARIA grid of days. Multi-day events are bars across the
 * week, timed events are lines with their time. Drag an event to another day; drag across
 * empty days to create an all-day event; « n de plus » opens the whole day. On a narrow
 * screen the days show dots and the picked day's events are listed under the grid.
 */
"use client";

import * as React from "react";
import { Popover } from "@base-ui/react/popover";
import { cn } from "@/lib/utils";
import {
  type CalendarEvent,
  type Occurrence,
  type SpanSegment,
  dayKey,
  dayStart,
  expandEvents,
  fromDayKey,
  isAllDayLike,
  isSameMonth,
  layoutSpans,
  monthGrid,
  overlapsRange,
  shiftDays,
  stepDate,
  weekdayOrder,
} from "./calendar-core";
import { CalendarHeader } from "./calendar-header";
import { fmt, formatEventWhen, formatMonth, formatTime, strings, weekdayNames } from "./calendar-i18n";
import {
  type CalendarBaseProps,
  EVENT_INK,
  EVENT_SOLID,
  EVENT_TINT,
  FOCUS_RING,
  type EventsStateProps,
  draftEvent,
  eventStyle,
  shiftSeries,
  useAnnouncer,
  useCalendarSettings,
  useControllableState,
  useEventsState,
  useNow,
  useWidth,
} from "./calendar-ui";
import type { TimeRangeDraft } from "./time-grid";

export type CalendarMonthProps = CalendarBaseProps &
  EventsStateProps & {
    date?: Date;
    defaultDate?: Date;
    onDateChange?: (date: Date) => void;
    /** Fires when days are picked or dragged. Leave it out and the view adds an untitled all-day event. */
    onEventCreate?: (draft: TimeRangeDraft) => void;
    onEventChange?: (event: CalendarEvent) => void;
    onEventClick?: (occurrence: Occurrence, element: HTMLElement) => void;
    /** Click on a day number (to open that day). Enter on a day does the same. */
    onDayClick?: (day: Date) => void;
    /** Always six weeks, so the height never jumps. */
    fixedWeeks?: boolean;
    header?: boolean;
    headerActions?: React.ReactNode;
    readOnly?: boolean;
    selectedKey?: string | null;
    className?: string;
    /** Classes of the month body (its height: `h-[640px]` by default). */
    gridClassName?: string;
  };

type MonthDrag =
  | { kind: "move"; pointerId: number; occ: Occurrence; origin: string; target: string; moved: boolean; x: number; y: number; el: HTMLElement }
  | { kind: "create"; pointerId: number; origin: string; target: string; moved: boolean; x: number; y: number };

const LANE = 22;
const HEAD = 30;

export function CalendarMonth({
  date,
  defaultDate,
  onDateChange,
  events,
  defaultEvents,
  onEventsChange,
  onEventCreate,
  onEventChange,
  onEventClick,
  onDayClick,
  fixedWeeks,
  header = true,
  headerActions,
  readOnly,
  selectedKey,
  className,
  gridClassName,
  ...base
}: CalendarMonthProps) {
  const { locale, zone, weekStartsOn } = useCalendarSettings(base);
  const t = strings(locale);
  const now = useNow(60_000);
  const { announce, region } = useAnnouncer();
  const [current, setCurrent] = useControllableState<Date>(date, () => defaultDate ?? new Date(), onDateChange);
  const state = useEventsState({ events, defaultEvents, onEventsChange });
  const [bodyRef, width] = useWidth<HTMLDivElement>();
  const compact = width > 0 && width < 560;
  const [rowHeight, setRowHeight] = React.useState(110);
  const firstRow = React.useRef<HTMLDivElement>(null);
  const [focusKey, setFocusKey] = React.useState<string | null>(null);
  const [drag, setDrag] = React.useState<MonthDrag | null>(null);
  const dragRef = React.useRef<MonthDrag | null>(null);
  const grid = React.useRef<HTMLDivElement>(null);
  const pendingFocus = React.useRef<string | null>(null);
  const canCreate = !readOnly;

  const weeks = React.useMemo(() => monthGrid(current, weekStartsOn, zone, fixedWeeks), [current, weekStartsOn, zone, fixedWeeks]);
  const from = weeks.length ? weeks[0][0] : new Date(0);
  const to = weeks.length ? shiftDays(weeks[weeks.length - 1][6], 1, zone) : new Date(0);
  const fromMs = from.getTime();
  const toMs = to.getTime();
  const occurrences = React.useMemo(() => expandEvents(state.events, new Date(fromMs), new Date(toMs), zone), [state.events, fromMs, toMs, zone]);
  const layouts = React.useMemo(() => weeks.map((w) => layoutSpans(occurrences, w, zone, true)), [weeks, occurrences, zone]);
  const todayKey = now ? dayKey(now, zone) : "";
  const activeKey = focusKey && weeks.some((w) => w.some((d) => dayKey(d, zone) === focusKey)) ? focusKey : null;
  const tabKey =
    activeKey ?? (weeks.flat().find((d) => dayKey(d, zone) === todayKey && isSameMonth(d, current, zone)) ? todayKey : weeks.length ? dayKey(stepDateToFirst(current, zone), zone) : "");

  React.useLayoutEffect(() => {
    const el = firstRow.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setRowHeight(e.contentRect.height));
    ro.observe(el);
    return () => ro.disconnect();
  });

  React.useEffect(() => {
    if (!pendingFocus.current) return;
    const el = grid.current?.querySelector<HTMLElement>(pendingFocus.current);
    if (el) {
      el.focus();
      pendingFocus.current = null;
    }
  });

  const set = (d: MonthDrag | null) => {
    dragRef.current = d;
    setDrag(d);
  };

  const create = (fromKey: string, toKey: string) => {
    const [a, b] = fromKey <= toKey ? [fromKey, toKey] : [toKey, fromKey];
    const start = dayStart(keyToDate(a, zone), zone);
    const end = shiftDays(dayStart(keyToDate(b, zone), zone), 1, zone);
    const draft = { start, end, allDay: true };
    if (onEventCreate) onEventCreate(draft);
    else state.upsert(draftEvent(draft, t.newEvent));
    announce(t.created(formatEventWhen(draft, locale, zone)));
  };

  const moveBy = (occ: Occurrence, days: number) => {
    if (!days) return;
    const start = shiftDays(occ.start, days, zone);
    const end = shiftDays(occ.end, days, zone);
    const next = shiftSeries(occ, start, end);
    state.upsert(next);
    onEventChange?.(next);
    announce(t.moved(occ.title || t.untitled, formatEventWhen({ ...occ, start, end }, locale, zone)));
    return start;
  };

  /* -------------------------------------------------------------- pointer */

  const dayAt = (x: number, y: number) => (document.elementFromPoint(x, y)?.closest("[data-day]") as HTMLElement | null)?.dataset.day ?? null;

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0 || readOnly || compact) return;
    const target = e.target as HTMLElement;
    if (target.closest("[data-more], [data-daynum]")) return;
    const chip = target.closest<HTMLElement>("[data-event]");
    const day = target.closest<HTMLElement>("[data-day]")?.dataset.day;
    if (!day) return;
    if (chip) {
      const occ = occurrences.find((o) => o.key === chip.dataset.event);
      if (!occ || occ.readOnly) return;
      grid.current!.setPointerCapture(e.pointerId);
      set({ kind: "move", pointerId: e.pointerId, occ, origin: dayKey(occ.start, zone), target: dayKey(occ.start, zone), moved: false, x: e.clientX, y: e.clientY, el: chip });
      return;
    }
    if (!canCreate) return;
    grid.current!.setPointerCapture(e.pointerId);
    set({ kind: "create", pointerId: e.pointerId, origin: day, target: day, moved: false, x: e.clientX, y: e.clientY });
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const d = dragRef.current;
    if (!d || d.pointerId !== e.pointerId) return;
    if (!d.moved && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 5) return;
    const key = dayAt(e.clientX, e.clientY) ?? d.target;
    set({ ...d, moved: true, target: key });
  };

  const onPointerUp = (e: React.PointerEvent) => {
    const d = dragRef.current;
    if (!d || d.pointerId !== e.pointerId) return;
    set(null);
    if (grid.current?.hasPointerCapture(e.pointerId)) grid.current.releasePointerCapture(e.pointerId);
    if (d.kind === "move") {
      if (!d.moved) return onEventClick?.(d.occ, d.el);
      moveBy(d.occ, daysFromKeys(d.origin, d.target, zone));
      return;
    }
    create(d.origin, d.target);
  };

  /* ------------------------------------------------------------- keyboard */

  const focusDay = (key: string) => {
    setFocusKey(key);
    pendingFocus.current = `[data-day="${key}"]`;
  };

  const onCellKeyDown = (e: React.KeyboardEvent, day: Date) => {
    if ((e.target as HTMLElement).closest("[data-event], [data-more]")) return;
    const key = dayKey(day, zone);
    const go = (n: number) => {
      const next = shiftDays(day, n, zone);
      if (!isSameMonth(next, current, zone)) setCurrent(next);
      focusDay(dayKey(next, zone));
    };
    switch (e.key) {
      case "ArrowLeft":
        return (e.preventDefault(), go(-1));
      case "ArrowRight":
        return (e.preventDefault(), go(1));
      case "ArrowUp":
        return (e.preventDefault(), go(-7));
      case "ArrowDown":
        return (e.preventDefault(), go(7));
      case "Home": {
        e.preventDefault();
        const i = weekdayOrder(weekStartsOn).indexOf(keyToDate(key, zone).getDay() as never);
        return go(-i);
      }
      case "End": {
        e.preventDefault();
        const i = weekdayOrder(weekStartsOn).indexOf(keyToDate(key, zone).getDay() as never);
        return go(6 - i);
      }
      case "PageUp":
      case "PageDown": {
        e.preventDefault();
        const next = stepDate(day, e.shiftKey ? "year" : "month", e.key === "PageUp" ? -1 : 1, zone);
        setCurrent(next);
        return focusDay(dayKey(next, zone));
      }
      case "Enter":
      case " ":
        e.preventDefault();
        if (onDayClick) onDayClick(day);
        else if (canCreate) create(key, key);
    }
  };

  /* --------------------------------------------------------------- render */

  const order = weekdayOrder(weekStartsOn);
  const names = weekdayNames(locale, "short");
  const longNames = weekdayNames(locale, "long");
  const visibleLanes = compact ? 0 : Math.max(1, Math.floor((rowHeight - HEAD - LANE) / LANE));
  const dragRange =
    drag?.moved && drag.kind === "create"
      ? sortKeys(drag.origin, drag.target)
      : drag?.moved && drag.kind === "move"
        ? (() => {
            const delta = daysFromKeys(drag.origin, drag.target, zone);
            const first = shiftDays(drag.occ.start, delta, zone);
            const last = shiftDays(new Date(Math.max(drag.occ.start.getTime(), drag.occ.end.getTime() - 1)), delta, zone);
            return [dayKey(first, zone), dayKey(last, zone)] as const;
          })()
        : null;
  const selectedDayKey = compact ? (activeKey ?? tabKey) : null;
  const selectedDayEvents = selectedDayKey
    ? occurrences.filter((o) => overlapsRange(o, keyToDate(selectedDayKey, zone), shiftDays(keyToDate(selectedDayKey, zone), 1, zone)))
    : [];

  const bodyClass = cn("@container flex min-h-0 flex-col overflow-hidden rounded-xl bg-surface-1 select-none", compact ? "h-auto" : "h-[640px]", gridClassName);

  return (
    <div className={cn("grid min-w-0 gap-3", className)}>
      {header && (
        <CalendarHeader
          title={zone ? formatMonth(current, locale, zone) : ""}
          locale={locale}
          onToday={() => setCurrent(new Date())}
          onPrevious={() => setCurrent(stepDate(current, "month", -1, zone))}
          onNext={() => setCurrent(stepDate(current, "month", 1, zone))}
          todayDisabled={now ? isSameMonth(now, current, zone) : false}
        >
          {headerActions}
        </CalendarHeader>
      )}
      <div ref={bodyRef} className={bodyClass}>
        {zone && (
          <div
            ref={grid}
            role="grid"
            aria-label={formatMonth(current, locale, zone)}
            aria-readonly={readOnly || undefined}
            className={cn("flex min-h-0 flex-1 flex-col", drag?.moved && "cursor-grabbing")}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={() => set(null)}
          >
            <div role="row" className="grid shrink-0 grid-cols-7 shadow-[inset_0_-1px_0_var(--border)]">
              {order.map((wd) => (
                <div
                  key={wd}
                  role="columnheader"
                  aria-label={longNames[wd]}
                  className="py-2 text-center text-[11px] font-medium tracking-wide text-muted-foreground uppercase"
                >
                  {compact ? names[wd].charAt(0).toUpperCase() : names[wd].replace(".", "")}
                </div>
              ))}
            </div>
            {weeks.map((week, w) => {
              const { segments } = layouts[w];
              return (
                <div
                  key={dayKey(week[0], zone)}
                  ref={w === 0 ? firstRow : undefined}
                  role="row"
                  className={cn("relative grid grid-cols-7", compact ? "h-14" : "min-h-0 flex-1", w > 0 && "shadow-[inset_0_1px_0_var(--border)]")}
                >
                  {week.map((day, i) => {
                    const key = dayKey(day, zone);
                    const outside = !isSameMonth(day, current, zone);
                    const today = key === todayKey;
                    const daySegments = segments.filter((s) => s.startIndex <= i && i < s.startIndex + s.length);
                    // The « n de plus » line shows the event itself when it would hide only that one.
                    const fits = (s: SpanSegment<Occurrence>) =>
                      s.lane < visibleLanes ||
                      (s.lane === visibleLanes &&
                        segments.every((o) => o.lane <= visibleLanes || o.startIndex + o.length <= s.startIndex || o.startIndex >= s.startIndex + s.length));
                    const starting = segments.filter((s) => s.startIndex === i && fits(s));
                    const hidden = daySegments.filter((s) => !fits(s));
                    const inDrag = dragRange ? key >= dragRange[0] && key <= dragRange[1] : false;
                    const count = daySegments.length;
                    const first = fmt(day, locale, zone, { day: "numeric" }) === "1";
                    return (
                      <div
                        key={key}
                        role="gridcell"
                        data-day={key}
                        tabIndex={key === tabKey ? 0 : -1}
                        aria-selected={compact ? key === selectedDayKey : undefined}
                        aria-current={today ? "date" : undefined}
                        onFocus={() => setFocusKey(key)}
                        onClick={() => compact && setFocusKey(key)}
                        onKeyDown={(e) => onCellKeyDown(e, day)}
                        className={cn(
                          "min-w-0 outline-none focus-visible:z-10 focus-visible:inset-ring-2 focus-visible:inset-ring-ring",
                          i > 0 && "shadow-[inset_1px_0_0_var(--border)]",
                          outside && "bg-[color-mix(in_srgb,var(--foreground)_2%,transparent)]",
                          inDrag && "bg-[color-mix(in_srgb,var(--primary)_12%,transparent)]",
                          compact && "flex cursor-pointer flex-col items-center pt-1.5",
                          compact && key === selectedDayKey && "bg-[color-mix(in_srgb,var(--primary)_10%,transparent)]",
                        )}
                      >
                        <span className="sr-only">{`${fmt(day, locale, zone, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}${count ? `, ${t.eventsCount(count)}` : ""}${compact ? "" : ", "}`}</span>
                        <div className={cn("flex h-[30px] items-center px-1.5", compact && "h-auto px-0")}>
                          <button
                            type="button"
                            tabIndex={-1}
                            data-daynum=""
                            aria-hidden="true"
                            onClick={(e) => {
                              if (compact) return;
                              e.stopPropagation();
                              onDayClick?.(day);
                            }}
                            className={cn(
                              "grid h-6 min-w-6 place-items-center rounded-full px-1.5 text-[12px] font-medium tabular-nums transition-colors",
                              onDayClick && !compact && "cursor-pointer hover:bg-accent",
                              outside && !today && "text-muted-foreground",
                              today && "bg-primary font-semibold text-primary-foreground hover:bg-primary",
                            )}
                          >
                            {first && !compact ? fmt(day, locale, zone, { day: "numeric", month: "short" }) : fmt(day, locale, zone, { day: "numeric" })}
                          </button>
                        </div>
                        {compact ? (
                          <div className="mt-1 flex h-1.5 items-center gap-0.5" aria-hidden="true">
                            {daySegments.slice(0, 3).map((s) => (
                              <span key={s.event.key} className="size-1.5 rounded-full bg-[var(--ev)]" style={eventStyle(s.event.color)} />
                            ))}
                          </div>
                        ) : (
                          <>
                            {starting.map((s) => (
                              <MonthChip
                                key={s.event.key}
                                segment={s}
                                t={t}
                                locale={locale}
                                zone={zone}
                                selected={selectedKey === s.event.key}
                                faded={Boolean(drag?.moved && drag.kind === "move" && drag.occ.key === s.event.key)}
                                onOpen={(el) => onEventClick?.(s.event, el)}
                                onKeyMove={
                                  readOnly || s.event.readOnly
                                    ? undefined
                                    : (days) => {
                                        const start = moveBy(s.event, days);
                                        if (start) {
                                          if (!isSameMonth(start, current, zone)) setCurrent(start);
                                          pendingFocus.current = `[data-start="${start.getTime()}"]`;
                                        }
                                      }
                                }
                              />
                            ))}
                            {hidden.length > 0 && (
                              <MorePopover
                                count={hidden.length}
                                day={day}
                                lane={visibleLanes}
                                index={i}
                                events={daySegments.map((s) => s.event)}
                                t={t}
                                locale={locale}
                                zone={zone}
                                onOpen={(occ, el) => onEventClick?.(occ, el)}
                              />
                            )}
                          </>
                        )}
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        )}
      </div>
      {compact && zone && selectedDayKey && (
        <section aria-label={fmt(keyToDate(selectedDayKey, zone), locale, zone, { weekday: "long", day: "numeric", month: "long" })} className="grid gap-1.5">
          <h3 className="px-1 text-[13px] font-semibold first-letter:uppercase">
            {fmt(keyToDate(selectedDayKey, zone), locale, zone, { weekday: "long", day: "numeric", month: "long" })}
          </h3>
          {selectedDayEvents.length === 0 ? (
            <p className="px-1 text-[13px] text-muted-foreground">{t.noEvents}</p>
          ) : (
            <ul className="grid gap-1">
              {selectedDayEvents.map((o) => (
                <li key={o.key}>
                  <button
                    type="button"
                    onClick={(e) => onEventClick?.(o, e.currentTarget)}
                    style={eventStyle(o.color)}
                    className={cn("flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-left", EVENT_TINT, FOCUS_RING)}
                  >
                    <span className="w-12 shrink-0 text-[12px] tabular-nums">{isAllDayLike(o) ? t.allDay : formatTime(o.start, locale, zone)}</span>
                    <span className="min-w-0 truncate text-[13px] font-semibold">{o.title || t.untitled}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
      {region}
    </div>
  );
}

/* ----------------------------------------------------------------- chips */

function MonthChip({
  segment: s,
  t,
  locale,
  zone,
  selected,
  faded,
  onOpen,
  onKeyMove,
}: {
  segment: SpanSegment<Occurrence>;
  t: ReturnType<typeof strings>;
  locale: "fr" | "en";
  zone?: string;
  selected: boolean;
  faded: boolean;
  onOpen: (el: HTMLElement) => void;
  onKeyMove?: (days: number) => void;
}) {
  const occ = s.event;
  const bar = isAllDayLike(occ) || s.length > 1;
  const label = `${occ.title || t.untitled}, ${formatEventWhen(occ, locale, zone)}`;
  return (
    <button
      type="button"
      data-event={occ.key}
      data-start={occ.start.getTime()}
      data-selected={selected || undefined}
      onClick={(e) => {
        // Pointer clicks on a draggable chip are handled by the grid (to tell a click from a drag).
        if (e.detail === 0 || !onKeyMove) onOpen(e.currentTarget);
      }}
      onKeyDown={(e) => {
        if (!onKeyMove) return;
        const map: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
        if (e.key in map) {
          e.preventDefault();
          onKeyMove(map[e.key]);
        }
      }}
      style={{
        ...eventStyle(occ.color),
        left: `calc(${(s.startIndex / 7) * 100}% + 3px)`,
        width: `calc(${(s.length / 7) * 100}% - 6px)`,
        top: HEAD + s.lane * LANE,
      }}
      className={cn(
        "absolute flex h-5 cursor-pointer items-center gap-1.5 overflow-hidden rounded-[5px] px-1.5 text-left text-[12px] leading-none transition-opacity",
        bar ? (selected ? cn(EVENT_SOLID, EVENT_INK, "font-semibold") : cn(EVENT_TINT, "font-semibold")) : "text-foreground hover:bg-accent",
        !bar && selected && "bg-accent",
        s.startsBefore && "rounded-l-none",
        s.endsAfter && "rounded-r-none",
        faded && "opacity-40",
        FOCUS_RING,
      )}
    >
      <span className="sr-only">{label}</span>
      {!bar && <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-[var(--ev)]" />}
      {!bar && (
        <span aria-hidden="true" className="shrink-0 text-[11px] text-muted-foreground tabular-nums">
          {formatTime(occ.start, locale, zone)}
        </span>
      )}
      <span aria-hidden="true" className="min-w-0 truncate">
        {occ.title || t.untitled}
      </span>
    </button>
  );
}

function MorePopover({
  count,
  day,
  lane,
  index,
  events,
  t,
  locale,
  zone,
  onOpen,
}: {
  count: number;
  day: Date;
  lane: number;
  index: number;
  events: Occurrence[];
  t: ReturnType<typeof strings>;
  locale: "fr" | "en";
  zone?: string;
  onOpen: (occ: Occurrence, el: HTMLElement) => void;
}) {
  return (
    <Popover.Root>
      <Popover.Trigger
        data-more=""
        style={{ left: `calc(${(index / 7) * 100}% + 3px)`, top: HEAD + lane * LANE, width: `calc(${100 / 7}% - 6px)` }}
        className={cn(
          "absolute h-5 cursor-pointer truncate rounded-[5px] px-1.5 text-left text-[12px] font-medium text-muted-foreground hover:bg-accent hover:text-foreground",
          FOCUS_RING,
        )}
      >
        {t.more(count)}
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner side="bottom" align="start" sideOffset={4} className="z-50">
          <Popover.Popup
            className={cn(
              "w-64 origin-(--transform-origin) rounded-xl bg-popover p-2 text-popover-foreground ring-1 ring-border outline-none",
              "transition-[opacity,scale] duration-150 data-ending-style:scale-[0.97] data-ending-style:opacity-0 data-starting-style:scale-[0.97] data-starting-style:opacity-0 motion-reduce:transition-none",
            )}
          >
            <Popover.Title className="px-2 pt-1 pb-2 text-[13px] font-semibold first-letter:uppercase">
              {fmt(day, locale, zone, { weekday: "long", day: "numeric", month: "long" })}
            </Popover.Title>
            <ul className="grid gap-1">
              {events.map((o) => (
                <li key={o.key}>
                  <button
                    type="button"
                    onClick={(e) => onOpen(o, e.currentTarget)}
                    style={eventStyle(o.color)}
                    className={cn("flex h-7 w-full cursor-pointer items-center gap-2 rounded-md px-2 text-left text-[12px]", EVENT_TINT, FOCUS_RING)}
                  >
                    <span className="shrink-0 tabular-nums">{isAllDayLike(o) ? t.allDay : formatTime(o.start, locale, zone)}</span>
                    <span className="min-w-0 truncate font-semibold">{o.title || t.untitled}</span>
                  </button>
                </li>
              ))}
            </ul>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}

/* --------------------------------------------------------------- helpers */

const keyToDate = (key: string, zone?: string) => fromDayKey(key, zone);

function daysFromKeys(a: string, b: string, zone?: string): number {
  return Math.round((keyToDate(b, zone).getTime() - keyToDate(a, zone).getTime()) / 86_400_000);
}

function sortKeys(a: string, b: string): readonly [string, string] {
  return a <= b ? [a, b] : [b, a];
}

function stepDateToFirst(date: Date, zone?: string): Date {
  return dayStart(shiftDays(date, 1 - Number(dayKey(date, zone).slice(8)), zone), zone);
}

export type { CalendarEvent, Occurrence } from "./calendar-core";
