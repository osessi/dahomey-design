/*
 * TimeGrid: the hour grid behind the week and day views. Drag on empty time to create,
 * drag an event to move it (across days too), drag its bottom edge to resize. Overlapping
 * events share the width; all-day events sit in a band on top; a line marks the current
 * time. Keyboard: the slots form an ARIA grid (arrows, Enter creates), and a focused event
 * moves with the arrows and changes length with Shift + arrows.
 */
"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import {
  type CalendarEvent,
  type Occurrence,
  MINUTES_PER_DAY,
  atMinutes,
  clamp,
  dayKey,
  dayStart,
  durationMinutes,
  expandEvents,
  floorMinutes,
  formatOffset,
  isAllDayLike,
  isSameDay,
  layoutDay,
  layoutSpans,
  minutesOfDay,
  shiftDays,
  zoneOffset,
} from "./calendar-core";
import { type CalendarStrings, fmt, formatEventWhen, formatHour, formatTime, formatTimeRange, strings } from "./calendar-i18n";
import {
  type CalendarBaseProps,
  EVENT_INK,
  EVENT_SOLID,
  EVENT_TINT,
  FOCUS_RING,
  eventStyle,
  shiftSeries,
  useAnnouncer,
  useCalendarSettings,
  useNow,
} from "./calendar-ui";

export type TimeRangeDraft = { start: Date; end: Date; allDay?: boolean };

export type TimeGridProps = CalendarBaseProps & {
  /** The days shown as columns, in order (1 for a day view, 7 for a week). */
  days: Date[];
  /** Events to show. Recurring events are expanded for the days shown. */
  events: CalendarEvent[];
  /** Pixels per hour. Default 48. */
  hourHeight?: number;
  /** Snap step for drags and keyboard moves, in minutes. Default 15. */
  step?: number;
  /** Fires when time is dragged or picked on empty space. */
  onCreate?: (draft: TimeRangeDraft) => void;
  /** Fires with the updated event (the whole series for a repeat) after a move or resize. */
  onEventChange?: (event: CalendarEvent, occurrence: Occurrence) => void;
  onEventClick?: (occurrence: Occurrence, element: HTMLElement) => void;
  /** Click on a day's header (to open that day). */
  onDayClick?: (day: Date) => void;
  /** A pending new event to draw as a placeholder (while its dialog is open). */
  draft?: TimeRangeDraft | null;
  /** Highlights one occurrence (its key). */
  selectedKey?: string | null;
  /** Initial scroll position in minutes. Default: an hour before now when today is shown, else 08:00. */
  scrollTo?: number;
  /** Hide the all-day band. */
  hideAllDay?: boolean;
  /** No drag, no resize, no create. */
  readOnly?: boolean;
  /** Accessible name of the grid. */
  label?: string;
  className?: string;
};

type Drag =
  | { kind: "create"; pointerId: number; day: number; origin: number; current: number; moved: boolean; x: number; y: number }
  | {
      kind: "move";
      pointerId: number;
      occ: Occurrence;
      day: number;
      startMin: number;
      grab: number;
      duration: number;
      moved: boolean;
      x: number;
      y: number;
      el: HTMLElement;
    }
  | { kind: "resize"; pointerId: number; occ: Occurrence; day: number; startMin: number; endMin: number; moved: boolean; x: number; y: number };

const SLOT = 30;
const SLOTS = MINUTES_PER_DAY / SLOT;
const MIN_DURATION = 15;

export function TimeGrid({
  days,
  events,
  hourHeight = 48,
  step = 15,
  onCreate,
  onEventChange,
  onEventClick,
  onDayClick,
  draft,
  selectedKey,
  scrollTo,
  hideAllDay,
  readOnly,
  label,
  className,
  ...base
}: TimeGridProps) {
  const { locale, zone } = useCalendarSettings(base);
  const t = strings(locale);
  const now = useNow();
  const { announce, region } = useAnnouncer();
  const scroller = React.useRef<HTMLDivElement>(null);
  const columns = React.useRef<HTMLDivElement>(null);
  const [drag, setDrag] = React.useState<Drag | null>(null);
  const dragRef = React.useRef<Drag | null>(null);
  const pointerY = React.useRef<number | null>(null);
  const [focusCell, setFocusCell] = React.useState<{ day: number; slot: number }>({ day: 0, slot: 18 });
  const pendingFocus = React.useRef<number | null>(null);
  const pxPerMin = hourHeight / 60;
  const n = days.length;
  const hintId = React.useId();

  const from = days.length ? dayStart(days[0], zone) : new Date(0);
  const to = days.length ? shiftDays(dayStart(days[n - 1], zone), 1, zone) : new Date(0);
  const fromMs = from.getTime();
  const toMs = to.getTime();
  const occurrences = React.useMemo(() => expandEvents(events, new Date(fromMs), new Date(toMs), zone), [events, fromMs, toMs, zone]);
  const timed = React.useMemo(() => days.map((d) => layoutDay(occurrences, d, zone)), [occurrences, days, zone]);
  const allDay = React.useMemo(() => layoutSpans(occurrences, days, zone), [occurrences, days, zone]);
  const todayIndex = now ? days.findIndex((d) => isSameDay(d, now, zone)) : -1;

  const set = (next: Drag | null) => {
    dragRef.current = next;
    setDrag(next);
  };

  // First scroll: around now when today is shown, else the morning.
  const scrolled = React.useRef(false);
  React.useLayoutEffect(() => {
    if (scrolled.current || !scroller.current || !zone) return;
    // The working day from 08:00, unless the current time would be out of view.
    const visible = scroller.current.clientHeight / pxPerMin;
    const nowMin = todayIndex >= 0 && now ? minutesOfDay(now, zone) : null;
    const target = scrollTo ?? (nowMin !== null && (nowMin < 8 * 60 || nowMin > 8 * 60 + visible - 60) ? nowMin - 90 : 8 * 60);
    scroller.current.scrollTop = Math.max(0, target * pxPerMin);
    if (todayIndex >= 0 || scrollTo !== undefined || !now) scrolled.current = Boolean(now) || scrollTo !== undefined;
  }, [zone, now, todayIndex, scrollTo, pxPerMin]);

  // Keep keyboard focus on an event after it moved (its element is re-created).
  React.useEffect(() => {
    if (pendingFocus.current === null) return;
    const el = columns.current?.parentElement?.querySelector<HTMLElement>(`[data-start="${pendingFocus.current}"]`);
    if (el) {
      el.focus();
      pendingFocus.current = null;
    }
  });

  /* ----------------------------------------------------------- geometry */

  const pointAt = React.useCallback(
    (clientX: number, clientY: number) => {
      const rect = columns.current!.getBoundingClientRect();
      const day = clamp(Math.floor(((clientX - rect.left) / rect.width) * n), 0, n - 1);
      const minutes = clamp((clientY - rect.top) / pxPerMin, 0, MINUTES_PER_DAY);
      return { day, minutes };
    },
    [n, pxPerMin],
  );

  // While dragging near the top or bottom edge, scroll.
  React.useEffect(() => {
    if (!drag) return;
    let raf = 0;
    const tick = () => {
      const el = scroller.current;
      const y = pointerY.current;
      if (el && y !== null) {
        const r = el.getBoundingClientRect();
        const edge = 40;
        if (y < r.top + edge) el.scrollTop -= Math.ceil((r.top + edge - y) / 4);
        else if (y > r.bottom - edge) el.scrollTop += Math.ceil((y - (r.bottom - edge)) / 4);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [drag !== null]); // eslint-disable-line react-hooks/exhaustive-deps

  // Touch: once a drag has begun, the page must not scroll under the finger.
  React.useEffect(() => {
    const el = columns.current;
    if (!el) return;
    const stop = (e: TouchEvent) => {
      if (dragRef.current?.moved) e.preventDefault();
    };
    el.addEventListener("touchmove", stop, { passive: false });
    return () => el.removeEventListener("touchmove", stop);
  }, []);

  /* ------------------------------------------------------------ results */

  const rangeOf = (d: Drag): { day: number; start: number; end: number } => {
    if (d.kind === "create") {
      const a = Math.min(d.origin, d.current);
      const b = Math.max(d.origin, d.current);
      const start = floorMinutes(a, step);
      return { day: d.day, start, end: Math.max(start + MIN_DURATION, Math.ceil(b / step) * step) };
    }
    if (d.kind === "move") return { day: d.day, start: d.startMin, end: d.startMin + d.duration };
    return { day: d.day, start: d.startMin, end: d.endMin };
  };

  const toDates = (day: number, start: number, end: number) => {
    const s = atMinutes(days[day], start, zone);
    const e = end >= MINUTES_PER_DAY ? atMinutes(shiftDays(days[day], 1, zone), end - MINUTES_PER_DAY, zone) : atMinutes(days[day], end, zone);
    return { start: s, end: e };
  };

  const commitMove = (occ: Occurrence, start: Date, end: Date, verb: "moved" | "resized") => {
    const next = shiftSeries(occ, start, end);
    onEventChange?.(next, occ);
    const when = formatEventWhen({ start, end }, locale, zone);
    announce(verb === "moved" ? t.moved(occ.title || t.untitled, when) : t.resized(occ.title || t.untitled, when));
  };

  /* ------------------------------------------------------------ pointer */

  const onGridPointerDown = (e: React.PointerEvent) => {
    if (readOnly || !onCreate || e.button !== 0) return;
    if ((e.target as HTMLElement).closest("[data-event]")) return;
    const { day, minutes } = pointAt(e.clientX, e.clientY);
    columns.current!.setPointerCapture(e.pointerId);
    pointerY.current = e.clientY;
    set({ kind: "create", pointerId: e.pointerId, day, origin: minutes, current: minutes, moved: false, x: e.clientX, y: e.clientY });
  };

  const onEventPointerDown = (e: React.PointerEvent<HTMLElement>, occ: Occurrence, mode: "move" | "resize") => {
    if (readOnly || occ.readOnly || !onEventChange || e.button !== 0) return;
    e.stopPropagation();
    const { day, minutes } = pointAt(e.clientX, e.clientY);
    const startMin = isSameDay(occ.start, days[day], zone) ? minutesOfDay(occ.start, zone) : 0;
    columns.current!.setPointerCapture(e.pointerId);
    pointerY.current = e.clientY;
    if (mode === "resize") {
      const endMin = startMin + durationMinutes(occ);
      set({ kind: "resize", pointerId: e.pointerId, occ, day, startMin, endMin, moved: false, x: e.clientX, y: e.clientY });
    } else {
      set({
        kind: "move",
        pointerId: e.pointerId,
        occ,
        day,
        startMin,
        grab: minutes - startMin,
        duration: durationMinutes(occ),
        moved: false,
        x: e.clientX,
        y: e.clientY,
        el: e.currentTarget,
      });
    }
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const d = dragRef.current;
    if (!d || e.pointerId !== d.pointerId) return;
    pointerY.current = e.clientY;
    const far = Math.hypot(e.clientX - d.x, e.clientY - d.y) > (e.pointerType === "touch" ? 8 : 4);
    if (!d.moved && !far) return;
    const { day, minutes } = pointAt(e.clientX, e.clientY);
    if (d.kind === "create") set({ ...d, moved: true, current: minutes, day: d.day });
    else if (d.kind === "move") {
      const startMin = clamp(Math.round((minutes - d.grab) / step) * step, 0, MINUTES_PER_DAY - MIN_DURATION);
      set({ ...d, moved: true, day, startMin });
    } else {
      const endMin = clamp(Math.round(minutes / step) * step, d.startMin + MIN_DURATION, MINUTES_PER_DAY);
      set({ ...d, moved: true, endMin });
    }
  };

  const onPointerUp = (e: React.PointerEvent) => {
    const d = dragRef.current;
    if (!d || e.pointerId !== d.pointerId) return;
    pointerY.current = null;
    set(null);
    if (columns.current?.hasPointerCapture(e.pointerId)) columns.current.releasePointerCapture(e.pointerId);
    if (d.kind === "create") {
      if (!d.moved) {
        // A click: a one-hour event on the half hour.
        const start = clamp(floorMinutes(d.origin, SLOT), 0, MINUTES_PER_DAY - 60);
        const range = toDates(d.day, start, start + 60);
        onCreate?.(range);
        announce(t.created(formatEventWhen(range, locale, zone)));
        return;
      }
      const r = rangeOf(d);
      const range = toDates(r.day, r.start, r.end);
      onCreate?.(range);
      announce(t.created(formatEventWhen(range, locale, zone)));
      return;
    }
    if (!d.moved) {
      if (d.kind === "move") onEventClick?.(d.occ, d.el);
      return;
    }
    const r = rangeOf(d);
    const { start, end } = toDates(r.day, r.start, r.end);
    if (d.kind === "move") {
      // Keep the event's real length when it crosses a DST change.
      commitMove(d.occ, start, new Date(start.getTime() + (d.occ.end.getTime() - d.occ.start.getTime())), "moved");
    } else commitMove(d.occ, d.occ.start, end, "resized");
  };

  const onPointerCancel = () => {
    pointerY.current = null;
    set(null);
  };

  /* ----------------------------------------------------------- keyboard */

  const onGridKeyDown = (e: React.KeyboardEvent) => {
    let { day, slot } = focusCell;
    switch (e.key) {
      case "ArrowUp":
        slot -= 1;
        break;
      case "ArrowDown":
        slot += 1;
        break;
      case "ArrowLeft":
        day -= 1;
        break;
      case "ArrowRight":
        day += 1;
        break;
      case "PageUp":
        slot -= 4;
        break;
      case "PageDown":
        slot += 4;
        break;
      case "Home":
        if (e.ctrlKey || e.metaKey) slot = 0;
        else day = 0;
        break;
      case "End":
        if (e.ctrlKey || e.metaKey) slot = SLOTS - 1;
        else day = n - 1;
        break;
      case "Enter":
      case " ": {
        e.preventDefault();
        if (readOnly || !onCreate) return;
        const start = Math.min(slot * SLOT, MINUTES_PER_DAY - 60);
        const range = toDates(day, start, start + 60);
        onCreate(range);
        announce(t.created(formatEventWhen(range, locale, zone)));
        return;
      }
      default:
        return;
    }
    e.preventDefault();
    const next = { day: clamp(day, 0, n - 1), slot: clamp(slot, 0, SLOTS - 1) };
    setFocusCell(next);
    const cell = columns.current?.querySelector<HTMLElement>(`[data-cell="${next.day}-${next.slot}"]`);
    cell?.focus();
    // Keep the focused slot in view.
    const sc = scroller.current;
    if (cell && sc) {
      const top = next.slot * SLOT * pxPerMin;
      if (top < sc.scrollTop) sc.scrollTop = top;
      else if (top + SLOT * pxPerMin > sc.scrollTop + sc.clientHeight - 8) sc.scrollTop = top + SLOT * pxPerMin - sc.clientHeight + 8;
    }
  };

  const onEventKeyDown = (e: React.KeyboardEvent<HTMLElement>, occ: Occurrence) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onEventClick?.(occ, e.currentTarget);
      return;
    }
    if (readOnly || occ.readOnly || !onEventChange) return;
    const length = occ.end.getTime() - occ.start.getTime();
    let start = occ.start;
    let end = occ.end;
    const minute = 60_000;
    if (e.shiftKey && (e.key === "ArrowUp" || e.key === "ArrowDown")) {
      const delta = (e.key === "ArrowUp" ? -step : step) * minute;
      if (length + delta < MIN_DURATION * minute) return;
      end = new Date(end.getTime() + delta);
      e.preventDefault();
      pendingFocus.current = start.getTime();
      commitMove(occ, start, end, "resized");
      return;
    }
    if (e.key === "ArrowUp" || e.key === "ArrowDown") start = new Date(start.getTime() + (e.key === "ArrowUp" ? -step : step) * minute);
    else if (e.key === "ArrowLeft" || e.key === "ArrowRight") start = shiftDays(start, e.key === "ArrowLeft" ? -1 : 1, zone);
    else return;
    e.preventDefault();
    end = new Date(start.getTime() + length);
    pendingFocus.current = start.getTime();
    commitMove(occ, start, end, "moved");
  };

  /* ------------------------------------------------------------- render */

  const ghost = drag?.moved || (drag && drag.kind !== "create") ? rangeOf(drag) : null;
  const draftBox =
    draft && !draft.allDay && !isAllDayLike(draft)
      ? (() => {
          const i = days.findIndex((d) => isSameDay(d, draft.start, zone));
          if (i < 0) return null;
          const s = minutesOfDay(draft.start, zone);
          const e2 = isSameDay(draft.end, draft.start, zone) ? minutesOfDay(draft.end, zone) : MINUTES_PER_DAY;
          return { day: i, start: s, end: Math.max(e2, s + MIN_DURATION) };
        })()
      : null;

  const offsetLabel = zone ? formatOffset(zoneOffset(days[0] ?? new Date(), zone)) : "";
  const hours = Array.from({ length: 24 }, (_, h) => h);
  const nowMin = now && todayIndex >= 0 ? minutesOfDay(now, zone) : null;
  const gutter = "w-12 @[30rem]:w-14";
  const gridTemplate = { gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` };
  const maxLanes = 3;
  const [allDayOpen, setAllDayOpen] = React.useState(false);
  const shownLanes = allDayOpen ? allDay.lanes : Math.min(allDay.lanes, maxLanes);
  const hiddenPerDay = days.map((_, i) => allDay.segments.filter((s) => s.lane >= shownLanes && s.startIndex <= i && i < s.startIndex + s.length).length);

  const rootClass = cn("@container flex h-[640px] min-h-0 flex-col overflow-hidden rounded-xl bg-surface-1 text-foreground select-none", className);
  // The zone is known after mount (the browser's), so the server and the first render agree.
  if (!zone || !n) return <div className={rootClass} aria-busy="true" />;

  return (
    <div className={rootClass}>
      {/* Day headers */}
      <div className="flex shrink-0 shadow-[inset_0_-1px_0_var(--border)]">
        <div className={cn(gutter, "flex shrink-0 items-end justify-end pr-2 pb-1.5 font-mono text-[10px] text-muted-foreground")} title={zone}>
          {offsetLabel}
        </div>
        <div className="grid flex-1" style={gridTemplate}>
          {days.map((d, i) => {
            const today = i === todayIndex;
            const name = `${fmt(d, locale, zone, { weekday: "long", day: "numeric", month: "long" })}${today ? `, ${t.today.toLowerCase()}` : ""}`;
            const head = (
              <>
                <span className="sr-only">{name}</span>
                <span aria-hidden="true" className={cn("text-[11px] font-medium tracking-wide uppercase", today ? "text-[color-mix(in_srgb,var(--primary)_65%,var(--foreground))]" : "text-muted-foreground")}>
                  {fmt(d, locale, zone, { weekday: n > 3 ? "short" : "long" }).replace(".", "")}
                </span>
                <span
                  aria-hidden="true"
                  className={cn(
                    "grid size-8 place-items-center rounded-full text-[17px] leading-none font-semibold tabular-nums @[30rem]:size-9 @[30rem]:text-xl",
                    today && "bg-primary text-primary-foreground",
                  )}
                >
                  {fmt(d, locale, zone, { day: "numeric" })}
                </span>
              </>
            );
            return onDayClick ? (
              <button
                key={dayKey(d, zone)}
                type="button"
                onClick={() => onDayClick(d)}
                className={cn("flex min-w-0 cursor-pointer flex-col items-center gap-0.5 rounded-md py-2 transition-colors hover:bg-accent/60", FOCUS_RING)}
              >
                {head}
              </button>
            ) : (
              <div key={dayKey(d, zone)} role="heading" aria-level={3} className="flex min-w-0 flex-col items-center gap-0.5 py-2">
                {head}
              </div>
            );
          })}
        </div>
      </div>

      {/* All-day band */}
      {!hideAllDay && (
        <div className="flex shrink-0 shadow-[inset_0_-1px_0_var(--border)]">
          <div className={cn(gutter, "flex shrink-0 flex-col items-end justify-start gap-1 pt-1.5 pr-2 text-[10px] text-muted-foreground")}>
            <span>{t.allDay}</span>
            {allDay.lanes > maxLanes && (
              <button
                type="button"
                onClick={() => setAllDayOpen((o) => !o)}
                aria-expanded={allDayOpen}
                className={cn("cursor-pointer rounded px-1 text-[10px] font-medium text-foreground hover:bg-accent", FOCUS_RING)}
              >
                {allDayOpen ? "−" : `+${allDay.lanes - maxLanes}`}
              </button>
            )}
          </div>
          <div
            className="relative grid flex-1 py-1"
            style={{ ...gridTemplate, minHeight: Math.max(1, shownLanes) * 24 + 8 }}
            onClick={(e) => {
              if (readOnly || !onCreate || (e.target as HTMLElement).closest("[data-event]")) return;
              const rect = e.currentTarget.getBoundingClientRect();
              const i = clamp(Math.floor(((e.clientX - rect.left) / rect.width) * n), 0, n - 1);
              onCreate({ start: dayStart(days[i], zone), end: shiftDays(dayStart(days[i], zone), 1, zone), allDay: true });
            }}
          >
            {days.map((d, i) => (
              <div key={dayKey(d, zone)} className={cn("h-full", i > 0 && "shadow-[inset_1px_0_0_var(--border)]")} />
            ))}
            {allDay.segments
              .filter((s) => s.lane < shownLanes)
              .map((s) => (
                <AllDayBar
                  key={`${s.event.key}-${s.startIndex}`}
                  hintId={hintId}
                  occ={s.event}
                  t={t}
                  locale={locale}
                  zone={zone}
                  selected={selectedKey === s.event.key}
                  style={{
                    left: `calc(${(s.startIndex / n) * 100}% + 2px)`,
                    width: `calc(${(s.length / n) * 100}% - 4px)`,
                    top: 4 + s.lane * 24,
                  }}
                  startsBefore={s.startsBefore}
                  endsAfter={s.endsAfter}
                  onOpen={(el) => onEventClick?.(s.event, el)}
                  onShift={
                    readOnly || s.event.readOnly || !onEventChange
                      ? undefined
                      : (days2) => {
                          const start = shiftDays(s.event.start, days2, zone);
                          const end = shiftDays(s.event.end, days2, zone);
                          pendingFocus.current = start.getTime();
                          commitMove(s.event, start, end, "moved");
                        }
                  }
                />
              ))}
            {!allDayOpen &&
              hiddenPerDay.map((count, i) =>
                count > 0 ? (
                  <span
                    key={i}
                    className="pointer-events-none absolute bottom-0.5 text-[10px] text-muted-foreground"
                    style={{ left: `calc(${(i / n) * 100}% + 6px)` }}
                  >
                    +{count}
                  </span>
                ) : null,
              )}
          </div>
        </div>
      )}

      {/* Hours */}
      <div ref={scroller} className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain [scrollbar-width:thin]">
        <div className="relative flex" style={{ height: 24 * hourHeight }}>
          <div className={cn(gutter, "relative shrink-0")} aria-hidden="true">
            {hours.slice(1).map((h) => (
              <span
                key={h}
                className="absolute right-2 -translate-y-1/2 font-mono text-[10px] text-muted-foreground tabular-nums"
                style={{ top: h * hourHeight }}
              >
                {formatHour(h, locale)}
              </span>
            ))}
            {nowMin !== null && (
              <span
                className="absolute right-1 z-10 -translate-y-1/2 rounded-sm bg-primary px-1 font-mono text-[10px] font-medium text-primary-foreground tabular-nums"
                style={{ top: nowMin * pxPerMin }}
              >
                {formatTime(now!, locale, zone)}
              </span>
            )}
          </div>

          <div
            ref={columns}
            className={cn("relative flex-1 touch-pan-y", drag && "cursor-grabbing")}
            onPointerDown={onGridPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerCancel}
          >
            {/* Slots: the ARIA grid, and the lines. */}
            <div
              role="grid"
              aria-label={label ?? t.events}
              aria-rowcount={SLOTS}
              aria-colcount={n}
              aria-describedby={`${hintId}-grid`}
              onKeyDown={onGridKeyDown}
              className="absolute inset-0 flex flex-col"
            >
              {Array.from({ length: SLOTS }, (_, slot) => (
                <div
                  key={slot}
                  role="row"
                  aria-rowindex={slot + 1}
                  className={cn(
                    "relative flex shrink-0",
                    slot % 2 === 0 && slot > 0 && "shadow-[inset_0_1px_0_var(--border)]",
                    slot % 2 === 1 && "shadow-[inset_0_1px_0_color-mix(in_srgb,var(--foreground)_3.5%,transparent)]",
                  )}
                  style={{ height: SLOT * pxPerMin }}
                >
                  <span role="rowheader" className="sr-only">
                    {formatTime(atMinutes(days[0] ?? new Date(), slot * SLOT, zone), locale, zone)}
                  </span>
                  {days.map((d, day) => (
                    <div
                      key={day}
                      role="gridcell"
                      data-cell={`${day}-${slot}`}
                      aria-colindex={day + 1}
                      tabIndex={focusCell.day === day && focusCell.slot === slot ? 0 : -1}
                      aria-label={`${fmt(d, locale, zone, { weekday: "long", day: "numeric", month: "long" })}, ${formatTime(atMinutes(d, slot * SLOT, zone), locale, zone)}`}
                      onFocus={() => setFocusCell({ day, slot })}
                      className={cn(
                        "h-full min-w-0 flex-1 outline-none focus-visible:z-10 focus-visible:bg-[color-mix(in_srgb,var(--primary)_12%,transparent)] focus-visible:inset-ring-2 focus-visible:inset-ring-ring",
                        day > 0 && "shadow-[inset_1px_0_0_var(--border)]",
                      )}
                    />
                  ))}
                </div>
              ))}
            </div>

            {/* Events */}
            <div className="pointer-events-none absolute inset-0" role="group" aria-label={t.events}>
              {timed.map((boxes, day) =>
                boxes.map((b) => {
                  const dragging = drag && drag.kind !== "create" && drag.occ.key === b.event.key && drag.moved;
                  const leftPct = ((day + b.column / b.columns) / n) * 100;
                  // Overlapping events cascade (each runs under the next one), so titles stay readable.
                  const share = b.columns > 1 && b.column + b.span < b.columns ? Math.min((b.span / b.columns) * 1.7, (b.columns - b.column) / b.columns) : b.span / b.columns;
                  const widthPct = (share / n) * 100;
                  return (
                    <TimedEvent
                      key={`${b.event.key}-${day}`}
                      hintId={hintId}
                      occ={b.event}
                      t={t}
                      locale={locale}
                      zone={zone}
                      selected={selectedKey === b.event.key}
                      faded={Boolean(dragging)}
                      draggable={!readOnly && !b.event.readOnly && Boolean(onEventChange)}
                      resizable={!b.endsAfter}
                      style={{
                        top: b.top * pxPerMin + 1,
                        height: Math.max(b.height * pxPerMin - 2, 14),
                        left: `calc(${leftPct}% + ${b.column === 0 ? 2 : 1}px)`,
                        zIndex: b.column + 1,
                        width: `calc(${widthPct}% - ${b.column === 0 ? 4 : 3}px)`,
                      }}
                      compact={b.height * pxPerMin < 34}
                      onPointerDown={onEventPointerDown}
                      onKeyDown={onEventKeyDown}
                      onOpen={(el) => onEventClick?.(b.event, el)}
                    />
                  );
                }),
              )}

              {/* Placeholder for a pending new event */}
              {draftBox && !drag && (
                <div
                  aria-hidden="true"
                  className={cn("absolute rounded-md px-2 py-1 text-[12px] font-medium", EVENT_SOLID, EVENT_INK)}
                  style={{
                    ...eventStyle("primary"),
                    top: draftBox.start * pxPerMin + 1,
                    height: Math.max((draftBox.end - draftBox.start) * pxPerMin - 2, 14),
                    left: `calc(${(draftBox.day / n) * 100}% + 2px)`,
                    width: `calc(${100 / n}% - 4px)`,
                  }}
                >
                  <span className="block truncate">{t.newEvent}</span>
                  <span className="block truncate text-[11px] tabular-nums">
                    {formatTimeRange(draft!.start, draft!.end, locale, zone)}
                  </span>
                </div>
              )}

              {/* Drag preview */}
              {ghost && drag && (drag.moved || drag.kind === "create") && (
                <div
                  aria-hidden="true"
                  className={cn(
                    "absolute z-20 overflow-hidden rounded-md px-2 py-1 text-[12px] font-medium ring-2 ring-background",
                    EVENT_SOLID,
                    EVENT_INK,
                  )}
                  style={{
                    ...eventStyle(drag.kind === "create" ? "primary" : drag.occ.color),
                    top: ghost.start * pxPerMin + 1,
                    height: Math.max((ghost.end - ghost.start) * pxPerMin - 2, 14),
                    left: `calc(${(ghost.day / n) * 100}% + 2px)`,
                    width: `calc(${100 / n}% - 4px)`,
                  }}
                >
                  <span className="block truncate">{drag.kind === "create" ? t.newEvent : drag.occ.title || t.untitled}</span>
                  <span className="block truncate text-[11px] tabular-nums">
                    {formatTimeRange(toDates(ghost.day, ghost.start, ghost.end).start, toDates(ghost.day, ghost.start, ghost.end).end, locale, zone)}
                  </span>
                </div>
              )}

              {/* Now line */}
              {nowMin !== null && (
                <>
                  <div
                    aria-hidden="true"
                    className="absolute right-0 left-0 h-px bg-[color-mix(in_srgb,var(--primary)_35%,transparent)]"
                    style={{ top: nowMin * pxPerMin }}
                  />
                  <div
                    role="img"
                    aria-label={`${t.now}, ${formatTime(now!, locale, zone)}`}
                    data-testid="now-line"
                    className="absolute z-10 h-0.5 bg-primary"
                    style={{ top: nowMin * pxPerMin - 1, left: `${(todayIndex / n) * 100}%`, width: `${100 / n}%` }}
                  >
                    <span className="absolute -top-[5px] -left-[6px] size-3 rounded-full bg-primary ring-2 ring-surface-1" />
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
      {region}
      <p id={hintId} hidden>
        {t.eventHint}
      </p>
      <p id={`${hintId}-grid`} hidden>
        {t.eventGridHint}
      </p>
    </div>
  );
}

/* --------------------------------------------------------------- events */

function TimedEvent({
  hintId,
  occ,
  t,
  locale,
  zone,
  selected,
  faded,
  draggable,
  resizable,
  compact,
  style,
  onPointerDown,
  onKeyDown,
  onOpen,
}: {
  onOpen: (el: HTMLElement) => void;
  hintId: string;
  occ: Occurrence;
  t: CalendarStrings;
  locale: "fr" | "en";
  zone?: string;
  selected: boolean;
  faded: boolean;
  draggable: boolean;
  resizable: boolean;
  compact: boolean;
  style: React.CSSProperties;
  onPointerDown: (e: React.PointerEvent<HTMLElement>, occ: Occurrence, mode: "move" | "resize") => void;
  onKeyDown: (e: React.KeyboardEvent<HTMLElement>, occ: Occurrence) => void;
}) {
  const title = occ.title || t.untitled;
  const tall = typeof style.height === "number" && style.height >= 64;
  const time = formatTimeRange(occ.start, occ.end, locale, zone);
  return (
    <div
      role="button"
      tabIndex={0}
      data-event={occ.key}
      data-start={occ.start.getTime()}
      aria-describedby={draggable ? hintId : undefined}
      data-selected={selected || undefined}
      onPointerDown={(e) => onPointerDown(e, occ, "move")}
      onClick={(e) => {
        // A draggable event opens on pointer up (to tell a click from a drag).
        if (!draggable) onOpen(e.currentTarget);
      }}
      onKeyDown={(e) => onKeyDown(e, occ)}
      style={{ ...eventStyle(occ.color), ...style }}
      className={cn(
        "group/event pointer-events-auto absolute flex overflow-hidden rounded-md ring-1 ring-surface-1 pl-2.5 text-left @max-[30rem]:pl-1 @max-[30rem]:before:hidden transition-[opacity,background-color] duration-150 motion-reduce:transition-none",
        "before:absolute before:inset-y-1 before:left-1 before:w-[3px] before:rounded-full before:bg-[var(--ev)]",
        selected ? cn(EVENT_SOLID, EVENT_INK, "before:bg-[color:var(--ev-ink,white)]/60") : EVENT_TINT,
        draggable ? "cursor-grab active:cursor-grabbing" : "cursor-pointer",
        faded && "opacity-40",
        FOCUS_RING,
        compact ? "items-center gap-1 py-0 pr-1.5" : "flex-col py-1 pr-1.5",
      )}
    >
      <span className="sr-only">{`${title}, ${formatEventWhen(occ, locale, zone)}${occ.location ? `, ${occ.location}` : ""}`}</span>
      {compact ? (
        <span aria-hidden="true" className="min-w-0 truncate text-[11px] leading-tight">
          <span className="font-semibold">{title}</span>
          <span className="font-normal">, {formatTime(occ.start, locale, zone)}</span>
        </span>
      ) : (
        <>
          <span aria-hidden="true" className={cn("text-[12px] leading-[1.25] font-semibold", tall ? "line-clamp-2" : "truncate")}>{title}</span>
          <span aria-hidden="true" className="truncate text-[11px] leading-[1.35] tabular-nums">{time}</span>
          {occ.location && <span aria-hidden="true" className="truncate text-[11px] leading-[1.35]">{occ.location}</span>}
        </>
      )}
      {draggable && resizable && (
        <span
          aria-hidden="true"
          data-resize=""
          onPointerDown={(e) => onPointerDown(e, occ, "resize")}
          className="absolute inset-x-0 bottom-0 h-2 cursor-ns-resize after:absolute after:bottom-[3px] after:left-1/2 after:h-[3px] after:w-6 after:-translate-x-1/2 after:rounded-full after:bg-current after:opacity-0 after:transition-opacity group-hover/event:after:opacity-40"
        />
      )}
    </div>
  );
}

function AllDayBar({
  hintId,
  occ,
  t,
  locale,
  zone,
  selected,
  style,
  startsBefore,
  endsAfter,
  onOpen,
  onShift,
}: {
  hintId: string;
  occ: Occurrence;
  t: CalendarStrings;
  locale: "fr" | "en";
  zone?: string;
  selected: boolean;
  style: React.CSSProperties;
  startsBefore: boolean;
  endsAfter: boolean;
  onOpen: (el: HTMLElement) => void;
  onShift?: (days: number) => void;
}) {
  return (
    <button
      type="button"
      data-event={occ.key}
      data-start={occ.start.getTime()}
      aria-describedby={onShift ? hintId : undefined}
      data-selected={selected || undefined}
      onClick={(e) => onOpen(e.currentTarget)}
      onKeyDown={(e) => {
        if (!onShift) return;
        if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
          e.preventDefault();
          onShift(e.key === "ArrowLeft" ? -1 : 1);
        }
      }}
      style={{ ...eventStyle(occ.color), ...style }}
      className={cn(
        "absolute flex h-[22px] cursor-pointer items-center truncate rounded-md px-2 text-left text-[12px] font-semibold",
        selected ? cn(EVENT_SOLID, EVENT_INK) : EVENT_TINT,
        startsBefore && "rounded-l-sm",
        endsAfter && "rounded-r-sm",
        FOCUS_RING,
      )}
    >
      <span className="sr-only">{`${occ.title || t.untitled}, ${formatEventWhen(occ, locale, zone)}`}</span>
      {startsBefore && <span aria-hidden="true" className="mr-1 opacity-60">‹</span>}
      <span aria-hidden="true" className="truncate">{occ.title || t.untitled}</span>
      {endsAfter && <span aria-hidden="true" className="ml-auto pl-1 opacity-60">›</span>}
    </button>
  );
}
