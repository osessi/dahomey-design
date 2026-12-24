/*
 * ResourceTimeline: a scheduler with people, rooms or vehicles as rows and time running left
 * to right, over a day (hours) or a week (days). Drag on empty time to book, drag a bar to
 * move it (to another row too), drag either edge to change its length. Bars that overlap in a
 * row stack in lanes. The resource column and the time header stay in place while the
 * timeline scrolls. Keyboard: the time slots form an ARIA grid (Enter books), a focused bar
 * moves with the arrows (up and down change its row) and Shift + left/right changes its end.
 */
"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import {
  type CalendarEvent,
  type EventColor,
  type Occurrence,
  atMinutes,
  clamp,
  dayKey,
  dayStart,
  daysBetween,
  expandEvents,
  formatOffset,
  isSameDay,
  minutesOfDay,
  newEventId,
  shiftDays,
  stepDate,
  weekDays,
  zoneOffset,
} from "./calendar-core";
import { CalendarHeader } from "./calendar-header";
import { fmt, formatEventWhen, formatHour, formatLongDay, formatTime, formatTimeRange, formatWeekRange, strings } from "./calendar-i18n";
import {
  type CalendarBaseProps,
  EVENT_INK,
  EVENT_SOLID,
  EVENT_TINT,
  FOCUS_RING,
  Segmented,
  eventStyle,
  shiftSeries,
  useAnnouncer,
  useCalendarSettings,
  useControllableState,
  useNow,
  useWidth,
} from "./calendar-ui";

export type TimelineResource = {
  id: string;
  title: string;
  /** A second line: a role, a capacity, a plate number. */
  subtitle?: string;
  /** Resources with the same group sit under one collapsible header. */
  group?: string;
  /** Picture URL. Without it, the initials show. */
  avatar?: string;
  /** Default: the first letters of the title. */
  initials?: string;
  /** Colour of the bars booked from this row (an event's own colour wins). */
  color?: EventColor;
};

/** An event booked on one resource. */
export type ResourceEvent = CalendarEvent & { resourceId: string };
export type ResourceOccurrence = Occurrence & { resourceId: string };
export type ResourceDraft = { start: Date; end: Date; resourceId: string };
export type TimelineView = "day" | "week";

export type ResourceTimelineProps = CalendarBaseProps & {
  resources: TimelineResource[];
  /** Controlled events. */
  events?: ResourceEvent[];
  /** Initial events when uncontrolled. */
  defaultEvents?: ResourceEvent[];
  /** Fires with the whole new list after a create, move or resize. */
  onEventsChange?: (events: ResourceEvent[]) => void;
  view?: TimelineView;
  defaultView?: TimelineView;
  onViewChange?: (view: TimelineView) => void;
  /** Any instant of the day or week shown. Controlled. */
  date?: Date;
  defaultDate?: Date;
  onDateChange?: (date: Date) => void;
  /** First hour shown each day. Default 7. */
  startHour?: number;
  /** Hour the day view ends (exclusive). Default 20. */
  endHour?: number;
  /** Snap step of the day view, in minutes. Default 15 (the week view snaps to the hour). */
  step?: number;
  /** Pixels per hour in the day view. Default 72. */
  hourWidth?: number;
  /** Pixels per day in the week view. Default 168. */
  dayWidth?: number;
  /** Fires when time is dragged or picked on an empty row. Leave it out and the view adds an event itself. */
  onEventCreate?: (draft: ResourceDraft) => void;
  /** Fires after a move or resize (the whole series for a repeat). */
  onEventChange?: (event: ResourceEvent) => void;
  onEventClick?: (occurrence: ResourceOccurrence, element: HTMLElement) => void;
  /** No drag, no resize, no create. */
  readOnly?: boolean;
  /** Title of the resource column (« Salles », « Équipe »). */
  resourceLabel?: string;
  header?: boolean;
  /**
   * Art for a sector (an Isometric figure, a logo): shown beside the title and in the empty
   * state. Decorative, hidden from assistive technology.
   */
  illustration?: React.ReactNode;
  headerActions?: React.ReactNode;
  className?: string;
  /** Classes of the timeline body (its height: `h-[560px]` by default). */
  bodyClassName?: string;
};

const COPY = {
  fr: {
    resources: "Ressources",
    view: "Vue",
    timeline: "Planning des ressources",
    empty: "Aucune ressource",
    emptyHint: "Ajoutez des personnes, des salles ou des véhicules pour planifier.",
    gridHint: "Flèches pour choisir un créneau, Entrée pour réserver.",
    eventHint: "Entrée pour ouvrir. Gauche et droite pour déplacer, haut et bas pour changer de ligne, Maj + gauche et droite pour changer la fin.",
    group: (name: string, n: number) => `${name}, ${n <= 1 ? `${n} ressource` : `${n} ressources`}`,
    on: (when: string, who: string) => `${when}, ${who}`,
  },
  en: {
    resources: "Resources",
    view: "View",
    timeline: "Resource schedule",
    empty: "No resources",
    emptyHint: "Add people, rooms or vehicles to start planning.",
    gridHint: "Arrow keys pick a time slot, Enter books it.",
    eventHint: "Enter opens it. Left and right move it, up and down change its row, Shift + left and right change its end.",
    group: (name: string, n: number) => `${name}, ${n === 1 ? "1 resource" : `${n} resources`}`,
    on: (when: string, who: string) => `${when}, ${who}`,
  },
} as const;

type Row =
  | { type: "group"; key: string; name: string; count: number; top: number; height: number }
  | { type: "resource"; key: string; resource: TimelineResource; top: number; height: number; lanes: number; index: number };

type Bar = { occ: ResourceOccurrence; x1: number; x2: number; lane: number; startsBefore: boolean; endsAfter: boolean };

type Drag =
  | { kind: "create"; pointerId: number; rid: string; origin: number; current: number; moved: boolean; x: number; y: number }
  | { kind: "move"; pointerId: number; occ: ResourceOccurrence; rid: string; grab: number; v: number; moved: boolean; x: number; y: number; el: HTMLElement }
  | { kind: "start" | "end"; pointerId: number; occ: ResourceOccurrence; rid: string; v: number; moved: boolean; x: number; y: number };

const HEAD = 44;
const LANE = 34;
const GROUP = 32;
const MIN_ROW = 52;

const initialsOf = (r: TimelineResource) =>
  r.initials ??
  r.title
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w.charAt(0).toUpperCase())
    .join("");

export function ResourceTimeline({
  resources,
  events,
  defaultEvents,
  onEventsChange,
  view: viewProp,
  defaultView = "day",
  onViewChange,
  date,
  defaultDate,
  onDateChange,
  startHour = 7,
  endHour = 20,
  step = 15,
  hourWidth = 72,
  dayWidth = 168,
  onEventCreate,
  onEventChange,
  onEventClick,
  readOnly,
  resourceLabel,
  header = true,
  illustration,
  headerActions,
  className,
  bodyClassName,
  ...base
}: ResourceTimelineProps) {
  const { locale, zone, weekStartsOn } = useCalendarSettings(base);
  const t = strings(locale);
  const c = COPY[locale];
  const now = useNow();
  const { announce, region } = useAnnouncer();
  const [view, setView] = useControllableState<TimelineView>(viewProp, defaultView, onViewChange);
  const [current, setCurrent] = useControllableState<Date>(date, () => defaultDate ?? new Date(), onDateChange);
  const [list, setList] = useControllableState<ResourceEvent[]>(events, defaultEvents ?? [], onEventsChange);
  const [collapsed, setCollapsed] = React.useState<Set<string>>(() => new Set());
  const [drag, setDrag] = React.useState<Drag | null>(null);
  const dragRef = React.useRef<Drag | null>(null);
  const pointer = React.useRef<{ x: number; y: number } | null>(null);
  const [focusCell, setFocusCell] = React.useState<{ row: number; col: number }>({ row: 0, col: 2 });
  const pendingFocus = React.useRef<string | null>(null);
  const scroller = React.useRef<HTMLDivElement>(null);
  const track = React.useRef<HTMLDivElement>(null);
  const [bodyRef, bodyWidth] = useWidth<HTMLDivElement>();
  const hintId = React.useId();

  const h0 = clamp(Math.floor(startHour), 0, 23) * 60;
  const h1 = clamp(Math.ceil(endHour), Math.floor(startHour) + 1, 24) * 60;
  const W = h1 - h0;
  const days = React.useMemo(
    () => (view === "day" ? [dayStart(current, zone)] : weekDays(current, weekStartsOn, zone)),
    [view, current, weekStartsOn, zone],
  );
  const n = days.length;
  const pxPerMin = view === "day" ? hourWidth / 60 : dayWidth / W;
  const snap = view === "day" ? Math.max(5, step) : 60;
  const cellMinutes = view === "day" ? 60 : W;
  const cols = Math.ceil((n * W) / cellMinutes);
  const trackWidth = n * W * pxPerMin;
  const left = bodyWidth > 0 && bodyWidth < 560 ? 128 : 216;

  /* ------------------------------------------------------------ the axis */

  // Virtual minutes along the axis: each day shows [startHour, endHour), days follow each other.
  const axis = React.useCallback(
    (time: Date) => {
      if (!n) return 0;
      const i = daysBetween(days[0], time, zone);
      if (i < 0) return 0;
      if (i >= n) return n * W;
      return i * W + clamp(minutesOfDay(time, zone) - h0, 0, W);
    },
    [days, n, W, h0, zone],
  );
  const fromAxis = React.useCallback(
    (v: number) => {
      const x = clamp(v, 0, n * W);
      const i = Math.min(Math.floor(x / W), n - 1);
      return atMinutes(days[i], h0 + (x - i * W), zone);
    },
    [days, n, W, h0, zone],
  );

  /* ----------------------------------------------------------- the rows */

  const firstMs = n ? days[0].getTime() : 0;
  const lastMs = n ? shiftDays(days[n - 1], 1, zone).getTime() : 0;
  const occurrences = React.useMemo(
    () => (zone ? (expandEvents(list, new Date(firstMs), new Date(lastMs), zone) as ResourceOccurrence[]) : []),
    [list, firstMs, lastMs, zone],
  );

  const barsByResource = React.useMemo(() => {
    const map = new Map<string, { bars: Bar[]; lanes: number }>();
    for (const r of resources) map.set(r.id, { bars: [], lanes: 0 });
    const sorted = occurrences
      .map((occ) => ({ occ, x1: axis(occ.start), x2: axis(occ.end) }))
      .filter((b) => b.x2 > b.x1 && map.has(b.occ.resourceId))
      .sort((a, b) => a.x1 - b.x1 || b.x2 - a.x2);
    const ends = new Map<string, number[]>();
    for (const b of sorted) {
      const laneEnds = ends.get(b.occ.resourceId) ?? [];
      let lane = laneEnds.findIndex((end) => end <= b.x1);
      if (lane === -1) {
        lane = laneEnds.length;
        laneEnds.push(b.x2);
      } else laneEnds[lane] = b.x2;
      ends.set(b.occ.resourceId, laneEnds);
      const entry = map.get(b.occ.resourceId)!;
      entry.bars.push({ ...b, lane, startsBefore: b.x1 === 0 && b.occ.start < fromAxis(0), endsAfter: b.x2 === n * W && b.occ.end > fromAxis(n * W) });
      entry.lanes = laneEnds.length;
    }
    return map;
  }, [occurrences, resources, axis, fromAxis, n, W]);

  const rows = React.useMemo(() => {
    const out: Row[] = [];
    const order: (string | undefined)[] = [];
    for (const r of resources) if (!order.includes(r.group)) order.push(r.group);
    let top = 0;
    let index = 0;
    for (const g of order) {
      const members = resources.filter((r) => r.group === g);
      if (g !== undefined) {
        out.push({ type: "group", key: `g:${g}`, name: g, count: members.length, top, height: GROUP });
        top += GROUP;
        if (collapsed.has(g)) continue;
      }
      for (const r of members) {
        const lanes = barsByResource.get(r.id)?.lanes ?? 0;
        const height = Math.max(MIN_ROW, Math.max(1, lanes) * LANE + 12);
        out.push({ type: "resource", key: r.id, resource: r, top, height, lanes, index: index++ });
        top += height;
      }
    }
    return { rows: out, height: top };
  }, [resources, collapsed, barsByResource]);
  const resourceRows = rows.rows.filter((r): r is Extract<Row, { type: "resource" }> => r.type === "resource");
  const rowOf = (rid: string) => resourceRows.find((r) => r.resource.id === rid);

  /* -------------------------------------------------------------- effects */

  // Open on the current time (day view showing today), else on the start.
  const viewKey = `${view}|${n ? dayKey(days[0], zone) : ""}`;
  const nowVisible = now && n && zone ? days.some((d) => isSameDay(d, now, zone)) : false;
  React.useLayoutEffect(() => {
    const el = scroller.current;
    if (!el || !zone) return;
    const target = nowVisible && now ? axis(now) * pxPerMin - (el.clientWidth - left) / 3 : 0;
    el.scrollLeft = Math.max(0, target);
    // Only when the period or the view changes, not every clock tick.
  }, [viewKey, zone, nowVisible]); // eslint-disable-line react-hooks/exhaustive-deps

  React.useEffect(() => {
    if (!pendingFocus.current) return;
    const el = track.current?.querySelector<HTMLElement>(pendingFocus.current);
    if (el) {
      el.focus();
      pendingFocus.current = null;
    }
  });

  // While dragging near an edge, scroll.
  React.useEffect(() => {
    if (!drag) return;
    let raf = 0;
    const tick = () => {
      const el = scroller.current;
      const p = pointer.current;
      if (el && p) {
        const r = el.getBoundingClientRect();
        const edge = 40;
        if (p.x < r.left + left + edge) el.scrollLeft -= Math.ceil((r.left + left + edge - p.x) / 4);
        else if (p.x > r.right - edge) el.scrollLeft += Math.ceil((p.x - (r.right - edge)) / 4);
        if (p.y < r.top + HEAD + edge) el.scrollTop -= Math.ceil((r.top + HEAD + edge - p.y) / 4);
        else if (p.y > r.bottom - edge) el.scrollTop += Math.ceil((p.y - (r.bottom - edge)) / 4);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [drag !== null]); // eslint-disable-line react-hooks/exhaustive-deps

  /* -------------------------------------------------------------- results */

  const set = (next: Drag | null) => {
    dragRef.current = next;
    setDrag(next);
  };

  const pointAt = (clientX: number, clientY: number) => {
    const rect = track.current!.getBoundingClientRect();
    const v = clamp((clientX - rect.left) / pxPerMin, 0, n * W);
    const y = clientY - rect.top;
    const row = resourceRows.find((r) => y >= r.top && y < r.top + r.height) ?? (y < 0 ? resourceRows[0] : resourceRows[resourceRows.length - 1]);
    return { v, rid: row?.resource.id };
  };

  const resultOf = (d: Drag): { start: Date; end: Date; rid: string } => {
    if (d.kind === "create") {
      const a = Math.min(d.origin, d.current);
      const b = Math.max(d.origin, d.current);
      const s = Math.floor(a / snap) * snap;
      const e = clamp(Math.max(s + snap, Math.ceil(b / snap) * snap), s + 1, n * W);
      return { start: fromAxis(s), end: fromAxis(e), rid: d.rid };
    }
    const x1 = axis(d.occ.start);
    const x2 = axis(d.occ.end);
    if (d.kind === "move") {
      const s = clamp(Math.round((d.v - d.grab) / snap) * snap, 0, n * W - snap);
      const start = fromAxis(s);
      return { start, end: new Date(start.getTime() + (d.occ.end.getTime() - d.occ.start.getTime())), rid: d.rid };
    }
    if (d.kind === "end") {
      const e = clamp(Math.round(d.v / snap) * snap, x1 + snap, n * W);
      return { start: d.occ.start, end: fromAxis(e), rid: d.occ.resourceId };
    }
    const s = clamp(Math.round(d.v / snap) * snap, 0, x2 - snap);
    return { start: fromAxis(s), end: d.occ.end, rid: d.occ.resourceId };
  };

  const titleOf = (rid: string) => resources.find((r) => r.id === rid)?.title ?? "";

  const create = (start: Date, end: Date, rid: string) => {
    if (onEventCreate) onEventCreate({ start, end, resourceId: rid });
    else {
      const color = resources.find((r) => r.id === rid)?.color ?? "primary";
      setList((prev) => [...prev, { id: newEventId(), title: t.newEvent, start, end, resourceId: rid, color }]);
    }
    announce(t.created(c.on(formatEventWhen({ start, end }, locale, zone), titleOf(rid))));
  };

  const commit = (occ: ResourceOccurrence, start: Date, end: Date, rid: string, verb: "moved" | "resized") => {
    if (start.getTime() === occ.start.getTime() && end.getTime() === occ.end.getTime() && rid === occ.resourceId) return;
    const source = list.find((e) => e.id === occ.id);
    const shifted = shiftSeries(occ, start, end);
    const next: ResourceEvent = { ...(source ?? (occ.source as ResourceEvent)), start: shifted.start, end: shifted.end, resourceId: rid };
    setList((prev) => prev.map((e) => (e.id === next.id ? next : e)));
    onEventChange?.(next);
    const when = c.on(formatEventWhen({ start, end }, locale, zone), titleOf(rid));
    announce(verb === "moved" ? t.moved(occ.title || t.untitled, when) : t.resized(occ.title || t.untitled, when));
  };

  /* -------------------------------------------------------------- pointer */

  const onTrackPointerDown = (e: React.PointerEvent) => {
    if (readOnly || e.button !== 0) return;
    if ((e.target as HTMLElement).closest("[data-event]")) return;
    const { v, rid } = pointAt(e.clientX, e.clientY);
    if (!rid) return;
    // Touch keeps the page scrolling: the browser cancels the gesture if it becomes a pan.
    if (e.pointerType !== "touch") track.current!.setPointerCapture(e.pointerId);
    pointer.current = { x: e.clientX, y: e.clientY };
    set({ kind: "create", pointerId: e.pointerId, rid, origin: v, current: v, moved: false, x: e.clientX, y: e.clientY });
  };

  const onBarPointerDown = (e: React.PointerEvent<HTMLElement>, occ: ResourceOccurrence, mode: "move" | "start" | "end") => {
    if (readOnly || occ.readOnly || e.button !== 0) return;
    e.stopPropagation();
    const { v } = pointAt(e.clientX, e.clientY);
    track.current!.setPointerCapture(e.pointerId);
    pointer.current = { x: e.clientX, y: e.clientY };
    const common = { pointerId: e.pointerId, occ, rid: occ.resourceId, v, moved: false, x: e.clientX, y: e.clientY };
    if (mode === "move") set({ ...common, kind: "move", grab: v - axis(occ.start), el: e.currentTarget });
    else set({ ...common, kind: mode });
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const d = dragRef.current;
    if (!d || e.pointerId !== d.pointerId) return;
    pointer.current = { x: e.clientX, y: e.clientY };
    if (!d.moved && Math.hypot(e.clientX - d.x, e.clientY - d.y) < (e.pointerType === "touch" ? 8 : 4)) return;
    const { v, rid } = pointAt(e.clientX, e.clientY);
    if (d.kind === "create") set({ ...d, moved: true, current: v });
    else if (d.kind === "move") set({ ...d, moved: true, v, rid: rid ?? d.rid });
    else set({ ...d, moved: true, v });
  };

  const onPointerUp = (e: React.PointerEvent) => {
    const d = dragRef.current;
    if (!d || e.pointerId !== d.pointerId) return;
    pointer.current = null;
    set(null);
    if (track.current?.hasPointerCapture(e.pointerId)) track.current.releasePointerCapture(e.pointerId);
    if (d.kind === "create") {
      if (!d.moved) {
        // A click books one slot: an hour in the day view, the visible day in the week view.
        const s = Math.floor(d.origin / cellMinutes) * cellMinutes;
        return create(fromAxis(s), fromAxis(Math.min(s + cellMinutes, n * W)), d.rid);
      }
      const r = resultOf(d);
      return create(r.start, r.end, r.rid);
    }
    if (!d.moved) {
      if (d.kind === "move") onEventClick?.(d.occ, d.el);
      return;
    }
    const r = resultOf(d);
    commit(d.occ, r.start, r.end, r.rid, d.kind === "move" ? "moved" : "resized");
  };

  const onPointerCancel = () => {
    pointer.current = null;
    set(null);
  };

  /* ------------------------------------------------------------- keyboard */

  const focusSlot = (row: number, col: number) => {
    const next = { row: clamp(row, 0, resourceRows.length - 1), col: clamp(col, 0, cols - 1) };
    setFocusCell(next);
    track.current?.querySelector<HTMLElement>(`[data-cell="${next.row}-${next.col}"]`)?.focus();
  };

  const onGridKeyDown = (e: React.KeyboardEvent) => {
    const { row, col } = focusCell;
    const moves: Record<string, () => void> = {
      ArrowLeft: () => focusSlot(row, col - 1),
      ArrowRight: () => focusSlot(row, col + 1),
      ArrowUp: () => focusSlot(row - 1, col),
      ArrowDown: () => focusSlot(row + 1, col),
      Home: () => focusSlot(e.ctrlKey || e.metaKey ? 0 : row, 0),
      End: () => focusSlot(e.ctrlKey || e.metaKey ? resourceRows.length - 1 : row, cols - 1),
    };
    if (moves[e.key]) {
      e.preventDefault();
      moves[e.key]();
      return;
    }
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      const target = resourceRows[row];
      if (readOnly || !target) return;
      const s = col * cellMinutes;
      create(fromAxis(s), fromAxis(Math.min(s + cellMinutes, n * W)), target.resource.id);
    }
  };

  const onBarKeyDown = (e: React.KeyboardEvent<HTMLElement>, occ: ResourceOccurrence) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onEventClick?.(occ, e.currentTarget);
      return;
    }
    if (readOnly || occ.readOnly) return;
    const minute = 60_000;
    const length = occ.end.getTime() - occ.start.getTime();
    const delta = view === "day" ? snap * minute : 0;
    const dir = e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0;
    if (dir && e.shiftKey) {
      e.preventDefault();
      const end = new Date(occ.end.getTime() + dir * snap * minute);
      if (end.getTime() - occ.start.getTime() < snap * minute) return;
      pendingFocus.current = `[data-event="${occ.id}"][data-start="${occ.start.getTime()}"]`;
      commit(occ, occ.start, end, occ.resourceId, "resized");
      return;
    }
    if (dir) {
      e.preventDefault();
      const start = view === "day" ? new Date(occ.start.getTime() + dir * delta) : shiftDays(occ.start, dir, zone);
      pendingFocus.current = `[data-event="${occ.id}"][data-start="${start.getTime()}"]`;
      commit(occ, start, new Date(start.getTime() + length), occ.resourceId, "moved");
      return;
    }
    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
      const i = resourceRows.findIndex((r) => r.resource.id === occ.resourceId);
      const target = resourceRows[i + (e.key === "ArrowUp" ? -1 : 1)];
      if (!target) return;
      pendingFocus.current = `[data-event="${occ.id}"][data-start="${occ.start.getTime()}"]`;
      commit(occ, occ.start, occ.end, target.resource.id, "moved");
    }
  };

  /* --------------------------------------------------------------- render */

  const title = n ? (view === "day" ? capitalize(formatLongDay(days[0], locale, zone)) : formatWeekRange(days[0], days[n - 1], locale, zone)) : "";
  const ghost = drag?.moved ? resultOf(drag) : null;
  const ghostRow = ghost ? rowOf(ghost.rid) : undefined;
  const nowV = now && nowVisible ? axis(now) : null;
  const nowInWindow = now && nowV !== null && minutesOfDay(now, zone) >= h0 && minutesOfDay(now, zone) < h1;
  const offset = zone && n ? formatOffset(zoneOffset(days[0], zone)) : "";
  const hours = Array.from({ length: W / 60 }, (_, i) => h0 / 60 + i);

  const rootClass = cn("@container grid min-w-0 gap-3", className);
  const bodyClass = cn("relative flex h-[560px] min-h-0 flex-col overflow-hidden rounded-xl bg-surface-1 text-foreground select-none", bodyClassName);

  return (
    <div className={rootClass}>
      {header && (
        <div className="flex min-w-0 items-center gap-3">
          {illustration && (
            <div aria-hidden="true" className="hidden h-11 w-14 shrink-0 text-foreground @[30rem]:block [&>svg]:size-full">
              {illustration}
            </div>
          )}
          <CalendarHeader
            className="min-w-0 flex-1"
          title={zone ? title : ""}
          locale={locale}
          onToday={() => setCurrent(new Date())}
          onPrevious={() => setCurrent(stepDate(current, view === "day" ? "day" : "week", -1, zone))}
          onNext={() => setCurrent(stepDate(current, view === "day" ? "day" : "week", 1, zone))}
          todayDisabled={Boolean(nowVisible)}
        >
          <Segmented
            label={c.view}
            value={view}
            onChange={setView}
            options={[
              { value: "day", label: t.day, short: t.day.charAt(0) },
              { value: "week", label: t.week, short: t.week.charAt(0) },
            ]}
          />
          {headerActions}
        </CalendarHeader>
        </div>
      )}
      <div ref={bodyRef} className={bodyClass}>
        {!zone || !n ? (
          <div className="flex-1" aria-busy="true" />
        ) : !resources.length ? (
          <div className="grid flex-1 place-content-center justify-items-center gap-2 p-6 text-center">
            {illustration && (
              <div aria-hidden="true" className="h-24 w-32 text-foreground [&>svg]:size-full">
                {illustration}
              </div>
            )}
            <p className="text-sm font-medium">{c.empty}</p>
            <p className="max-w-xs text-[13px] text-muted-foreground">{c.emptyHint}</p>
          </div>
        ) : (
          <div ref={scroller} className="relative min-h-0 flex-1 overflow-auto overscroll-contain [scrollbar-width:thin]">
            <div className="relative" style={{ width: left + trackWidth, minHeight: "100%" }}>
              {/* Time header */}
              <div className="sticky top-0 z-30 flex bg-surface-1 shadow-[inset_0_-1px_0_var(--border)]" style={{ height: HEAD }}>
                <div
                  className="sticky left-0 z-10 flex shrink-0 items-end justify-between gap-2 bg-surface-1 px-3 pb-2 shadow-[inset_-1px_0_0_var(--border)]"
                  style={{ width: left }}
                >
                  <span className="truncate text-[11px] font-medium tracking-wide text-muted-foreground uppercase">{resourceLabel ?? c.resources}</span>
                  <span className="shrink-0 font-mono text-[10px] text-muted-foreground" title={zone}>
                    {offset}
                  </span>
                </div>
                <div className="relative shrink-0" style={{ width: trackWidth }} aria-hidden="true">
                  {view === "day"
                    ? hours.map((h, i) => (
                        <span
                          key={h}
                          className="absolute bottom-2 pl-1.5 font-mono text-[10px] text-muted-foreground tabular-nums"
                          style={{ left: i * 60 * pxPerMin }}
                        >
                          {formatHour(h, locale)}
                        </span>
                      ))
                    : days.map((d, i) => {
                        const today = now ? isSameDay(d, now, zone) : false;
                        return (
                          <div key={dayKey(d, zone)} className="absolute inset-y-0 flex items-end gap-1.5 px-2 pb-2" style={{ left: i * W * pxPerMin, width: W * pxPerMin }}>
                            <span className={cn("text-[11px] font-medium tracking-wide uppercase", today ? "text-[color-mix(in_srgb,var(--primary)_65%,var(--foreground))]" : "text-muted-foreground")}>
                              {fmt(d, locale, zone, { weekday: "short" }).replace(".", "")}
                            </span>
                            <span
                              className={cn(
                                "grid h-6 min-w-6 place-items-center rounded-full px-1 text-[13px] leading-none font-semibold tabular-nums",
                                today && "bg-primary text-primary-foreground",
                              )}
                            >
                              {fmt(d, locale, zone, { day: "numeric" })}
                            </span>
                          </div>
                        );
                      })}
                  {nowInWindow && nowV !== null && (
                    <span
                      className="absolute bottom-1 z-10 -translate-x-1/2 rounded-sm bg-primary px-1 font-mono text-[10px] font-medium text-primary-foreground tabular-nums"
                      style={{ left: nowV * pxPerMin }}
                    >
                      {formatTime(now!, locale, zone)}
                    </span>
                  )}
                </div>
              </div>

              <div className="relative flex" style={{ height: rows.height }}>
                {/* Resource column */}
                <div className="sticky left-0 z-20 shrink-0 bg-surface-1 shadow-[inset_-1px_0_0_var(--border)]" style={{ width: left }}>
                  {rows.rows.map((row) =>
                    row.type === "group" ? (
                      <div key={row.key} className="absolute inset-x-0 flex items-center bg-surface-2 px-1.5" style={{ top: row.top, height: row.height }}>
                        <button
                          type="button"
                          aria-expanded={!collapsed.has(row.name)}
                          onClick={() =>
                            setCollapsed((prev) => {
                              const next = new Set(prev);
                              if (next.has(row.name)) next.delete(row.name);
                              else next.add(row.name);
                              return next;
                            })
                          }
                          className={cn("flex h-7 min-w-0 flex-1 cursor-pointer items-center gap-1.5 rounded-md px-1.5 text-left text-[12px] font-semibold hover:bg-accent", FOCUS_RING)}
                        >
                          <span className={cn("transition-transform duration-150 motion-reduce:transition-none", collapsed.has(row.name) && "-rotate-90")}>{iconDown}</span>
                          <span className="truncate">{row.name}</span>
                          <span className="ml-auto font-mono text-[10px] font-normal text-muted-foreground tabular-nums">{row.count}</span>
                        </button>
                      </div>
                    ) : (
                      <div
                        key={row.key}
                        aria-hidden="true"
                        className="absolute inset-x-0 flex items-center gap-2.5 px-3 shadow-[inset_0_-1px_0_var(--border)]"
                        style={{ top: row.top, height: row.height }}
                        title={row.resource.title}
                      >
                        <ResourceAvatar resource={row.resource} />
                        <span className="grid min-w-0">
                          <span className="truncate text-[13px] leading-tight font-medium">{row.resource.title}</span>
                          {row.resource.subtitle && <span className="truncate text-[11px] leading-tight text-muted-foreground">{row.resource.subtitle}</span>}
                        </span>
                      </div>
                    ),
                  )}
                </div>

                {/* Timeline */}
                <div
                  ref={track}
                  className={cn("relative shrink-0", drag?.moved && "cursor-grabbing")}
                  style={{ width: trackWidth }}
                  onPointerDown={onTrackPointerDown}
                  onPointerMove={onPointerMove}
                  onPointerUp={onPointerUp}
                  onPointerCancel={onPointerCancel}
                >
                  {/* Lines */}
                  <div aria-hidden="true" className="pointer-events-none absolute inset-0">
                    {rows.rows.map((row) =>
                      row.type === "group" ? (
                        <div key={row.key} className="absolute inset-x-0 bg-surface-2" style={{ top: row.top, height: row.height }} />
                      ) : (
                        <div key={row.key} className="absolute inset-x-0 shadow-[inset_0_-1px_0_var(--border)]" style={{ top: row.top, height: row.height }} />
                      ),
                    )}
                    {days.map((d, i) => (
                      <React.Fragment key={dayKey(d, zone)}>
                        {i > 0 && <div className="absolute inset-y-0 w-px bg-border" style={{ left: i * W * pxPerMin }} />}
                        {hours.map((h, j) =>
                          j === 0 ? null : (
                            <div
                              key={h}
                              className={cn("absolute inset-y-0 w-px", view === "day" ? "bg-border" : "bg-[color-mix(in_srgb,var(--foreground)_4%,transparent)]")}
                              style={{ left: (i * W + j * 60) * pxPerMin }}
                            />
                          ),
                        )}
                        {view === "day" &&
                          hours.map((h, j) => (
                            <div
                              key={`${h}h`}
                              className="absolute inset-y-0 w-px bg-[color-mix(in_srgb,var(--foreground)_3.5%,transparent)]"
                              style={{ left: (j * 60 + 30) * pxPerMin }}
                            />
                          ))}
                      </React.Fragment>
                    ))}
                  </div>

                  {/* Slots: the ARIA grid */}
                  <div
                    role="grid"
                    aria-label={`${c.timeline}, ${title}`}
                    aria-rowcount={resourceRows.length}
                    aria-colcount={cols}
                    aria-describedby={`${hintId}-grid`}
                    onKeyDown={onGridKeyDown}
                    className="absolute inset-0"
                  >
                    {resourceRows.map((row) => (
                      <div key={row.key} role="row" aria-rowindex={row.index + 1} className="absolute inset-x-0 flex" style={{ top: row.top, height: row.height }}>
                        <span role="rowheader" className="sr-only">
                          {row.resource.title}
                        </span>
                        {Array.from({ length: cols }, (_, col) => {
                          const s = fromAxis(col * cellMinutes);
                          const e2 = fromAxis(Math.min((col + 1) * cellMinutes, n * W));
                          return (
                            <div
                              key={col}
                              role="gridcell"
                              data-cell={`${row.index}-${col}`}
                              aria-colindex={col + 1}
                              tabIndex={focusCell.row === row.index && focusCell.col === col ? 0 : -1}
                              aria-label={`${row.resource.title}, ${view === "day" ? formatTimeRange(s, e2, locale, zone) : fmt(s, locale, zone, { weekday: "long", day: "numeric", month: "long" })}`}
                              onFocus={() => setFocusCell({ row: row.index, col })}
                              className="h-full shrink-0 outline-none focus-visible:z-10 focus-visible:bg-[color-mix(in_srgb,var(--primary)_12%,transparent)] focus-visible:inset-ring-2 focus-visible:inset-ring-ring"
                              style={{ width: cellMinutes * pxPerMin }}
                            />
                          );
                        })}
                      </div>
                    ))}
                  </div>

                  {/* Bars */}
                  <div role="group" aria-label={t.events} className="pointer-events-none absolute inset-0">
                    {resourceRows.map((row) =>
                      (barsByResource.get(row.resource.id)?.bars ?? []).map((b) => {
                        const dragging = drag && drag.kind !== "create" && drag.moved && drag.occ.key === b.occ.key;
                        const width = (b.x2 - b.x1) * pxPerMin;
                        return (
                          <TimelineBar
                            key={b.occ.key}
                            bar={b}
                            resource={row.resource}
                            hintId={hintId}
                            locale={locale}
                            zone={zone}
                            untitled={t.untitled}
                            draggable={!readOnly && !b.occ.readOnly}
                            faded={Boolean(dragging)}
                            narrow={width < 96}
                            style={{
                              ...eventStyle(b.occ.color ?? row.resource.color),
                              top: row.top + 6 + b.lane * LANE,
                              height: LANE - 6,
                              left: b.x1 * pxPerMin + 1,
                              width: Math.max(width - 2, 8),
                            }}
                            onPointerDown={onBarPointerDown}
                            onKeyDown={onBarKeyDown}
                            onOpen={(el) => onEventClick?.(b.occ, el)}
                          />
                        );
                      }),
                    )}

                    {ghost && ghostRow && drag && (
                      <div
                        aria-hidden="true"
                        className={cn("absolute z-20 flex items-center overflow-hidden rounded-md px-2 text-[12px] font-semibold ring-2 ring-background", EVENT_SOLID, EVENT_INK)}
                        style={{
                          ...eventStyle(drag.kind === "create" ? (ghostRow.resource.color ?? "primary") : (drag.occ.color ?? rowOf(drag.occ.resourceId)?.resource.color)),
                          top: ghostRow.top + 6,
                          height: LANE - 6,
                          left: axis(ghost.start) * pxPerMin + 1,
                          width: Math.max((axis(ghost.end) - axis(ghost.start)) * pxPerMin - 2, 8),
                        }}
                      >
                        <span className="truncate">
                          {drag.kind === "create" ? t.newEvent : drag.occ.title || t.untitled}
                          <span className="font-normal tabular-nums"> {formatTimeRange(ghost.start, ghost.end, locale, zone)}</span>
                        </span>
                      </div>
                    )}

                    {nowInWindow && nowV !== null && (
                      <div
                        role="img"
                        aria-label={`${t.now}, ${formatTime(now!, locale, zone)}`}
                        data-testid="now-line"
                        className="absolute inset-y-0 z-10 w-0.5 -translate-x-1/2 bg-primary"
                        style={{ left: nowV * pxPerMin }}
                      />
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
      {region}
      <p id={hintId} hidden>
        {c.eventHint}
      </p>
      <p id={`${hintId}-grid`} hidden>
        {c.gridHint}
      </p>
    </div>
  );
}

/* ---------------------------------------------------------------- pieces */

const iconDown = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="size-4">
    <path d="m6 9 6 6 6-6" />
  </svg>
);

function ResourceAvatar({ resource }: { resource: TimelineResource }) {
  if (resource.avatar)
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={resource.avatar} alt="" className="size-8 shrink-0 rounded-full bg-surface-2 object-cover" />;
  return (
    <span
      style={eventStyle(resource.color ?? "neutral")}
      className="grid size-8 shrink-0 place-items-center rounded-full bg-[color-mix(in_srgb,var(--ev)_18%,var(--surface-1,var(--background)))] text-[11px] font-semibold text-[color-mix(in_srgb,var(--ev)_55%,var(--foreground))]"
    >
      {initialsOf(resource)}
    </span>
  );
}

function TimelineBar({
  bar,
  resource,
  hintId,
  locale,
  zone,
  untitled,
  draggable,
  faded,
  narrow,
  style,
  onPointerDown,
  onKeyDown,
  onOpen,
}: {
  bar: Bar;
  resource: TimelineResource;
  hintId: string;
  locale: "fr" | "en";
  zone?: string;
  untitled: string;
  draggable: boolean;
  faded: boolean;
  narrow: boolean;
  style: React.CSSProperties;
  onPointerDown: (e: React.PointerEvent<HTMLElement>, occ: ResourceOccurrence, mode: "move" | "start" | "end") => void;
  onKeyDown: (e: React.KeyboardEvent<HTMLElement>, occ: ResourceOccurrence) => void;
  onOpen: (el: HTMLElement) => void;
}) {
  const { occ } = bar;
  const title = occ.title || untitled;
  return (
    <div
      role="button"
      tabIndex={0}
      data-event={occ.id}
      data-start={occ.start.getTime()}
      aria-describedby={draggable ? hintId : undefined}
      onPointerDown={(e) => onPointerDown(e, occ, "move")}
      onClick={(e) => {
        if (!draggable) onOpen(e.currentTarget);
      }}
      onKeyDown={(e) => onKeyDown(e, occ)}
      style={style}
      className={cn(
        "group/bar pointer-events-auto absolute flex items-center overflow-hidden rounded-md px-2 text-left ring-1 ring-surface-1 transition-[opacity,background-color] duration-150 motion-reduce:transition-none",
        EVENT_TINT,
        draggable ? "cursor-grab touch-none active:cursor-grabbing" : "cursor-pointer",
        faded && "opacity-40",
        bar.startsBefore && "rounded-l-sm",
        bar.endsAfter && "rounded-r-sm",
        FOCUS_RING,
      )}
    >
      <span className="sr-only">{`${title}, ${formatEventWhen(occ, locale, zone)}, ${resource.title}${occ.location ? `, ${occ.location}` : ""}`}</span>
      <span aria-hidden="true" className="min-w-0 truncate text-[12px] leading-tight">
        <span className="font-semibold">{title}</span>
        {!narrow && <span className="tabular-nums opacity-80"> {formatTimeRange(occ.start, occ.end, locale, zone)}</span>}
      </span>
      {draggable && !bar.startsBefore && (
        <span
          aria-hidden="true"
          data-resize="start"
          onPointerDown={(e) => onPointerDown(e, occ, "start")}
          className="absolute inset-y-0 left-0 w-2 cursor-ew-resize after:absolute after:top-1/2 after:left-[3px] after:h-3 after:w-[2px] after:-translate-y-1/2 after:rounded-full after:bg-current after:opacity-0 after:transition-opacity group-hover/bar:after:opacity-40"
        />
      )}
      {draggable && !bar.endsAfter && (
        <span
          aria-hidden="true"
          data-resize="end"
          onPointerDown={(e) => onPointerDown(e, occ, "end")}
          className="absolute inset-y-0 right-0 w-2 cursor-ew-resize after:absolute after:top-1/2 after:right-[3px] after:h-3 after:w-[2px] after:-translate-y-1/2 after:rounded-full after:bg-current after:opacity-0 after:transition-opacity group-hover/bar:after:opacity-40"
        />
      )}
    </div>
  );
}

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export type { CalendarEvent } from "./calendar-core";
