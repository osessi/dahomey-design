/*
 * ProjectGantt: a project plan. The task list (name, start, end, progress) sits on the left,
 * the bars on the right, at a day, week or month scale. Phases fold, milestones are diamonds,
 * arrows link a task to the ones that wait for it (finish to start) and turn red when the
 * plan breaks that order. Drag a bar to move it, its end to change its length, its handle to
 * set its progress. Keyboard: the tasks form an ARIA tree grid; left and right move a task by
 * one unit of the scale, Shift + left and right change its end, + and - its progress.
 */
"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import {
  type EventColor,
  clamp,
  dayKey,
  dayStart,
  daysBetween,
  inZone,
  isSameDay,
  shiftDays,
  stepDate,
  wallTime,
  weekDays,
} from "./calendar-core";
import { CalendarHeader } from "./calendar-header";
import { fmt } from "./calendar-i18n";
import { type CalendarBaseProps, Segmented, eventStyle, useAnnouncer, useCalendarSettings, useControllableState, useNow, useWidth } from "./calendar-ui";

export type GanttTask = {
  id: string;
  name: string;
  /** First day (any instant in it, read in the display zone). */
  start: Date;
  /** The day after the last day (exclusive), as for all-day events. Ignored for a milestone. */
  end: Date;
  /** 0 – 100. */
  progress?: number;
  /** `task` (default), `milestone` (a date, drawn as a diamond) or `group` (a phase: its dates follow its tasks). */
  type?: "task" | "milestone" | "group";
  /** The phase this task belongs to. */
  parentId?: string;
  /** Tasks that must finish before this one starts. */
  dependencies?: string[];
  color?: EventColor;
  /** Cannot be moved, resized or re-rated. */
  readOnly?: boolean;
};

export type GanttZoom = "day" | "week" | "month";

export type ProjectGanttProps = CalendarBaseProps & {
  /** Controlled tasks. */
  tasks?: GanttTask[];
  /** Initial tasks when uncontrolled. */
  defaultTasks?: GanttTask[];
  /** Fires with the whole new list after a move, resize or progress change. */
  onTasksChange?: (tasks: GanttTask[]) => void;
  /** Fires with each task that changed. */
  onTaskChange?: (task: GanttTask) => void;
  onTaskClick?: (task: GanttTask, element: HTMLElement) => void;
  zoom?: GanttZoom;
  defaultZoom?: GanttZoom;
  onZoomChange?: (zoom: GanttZoom) => void;
  /** The period drawn. Default: the tasks' dates with a margin. */
  range?: { from: Date; to: Date };
  /** Title in the header. Default: the period. */
  title?: string;
  readOnly?: boolean;
  header?: boolean;
  /**
   * Art for a sector (an Isometric figure, a logo): shown beside the title and in the empty
   * state. Decorative, hidden from assistive technology.
   */
  illustration?: React.ReactNode;
  headerActions?: React.ReactNode;
  className?: string;
  /** Classes of the chart body (its height: `h-[520px]` by default). */
  bodyClassName?: string;
};

const COPY = {
  fr: {
    task: "Tâche",
    start: "Début",
    end: "Fin",
    progress: "Avancement",
    timeline: "Calendrier",
    zoom: "Échelle",
    day: "Jour",
    week: "Semaine",
    month: "Mois",
    milestone: "Jalon",
    plan: "Plan du projet",
    empty: "Aucune tâche",
    emptyHint: "Les tâches du projet apparaîtront ici.",
    dependsOn: (names: string) => `dépend de ${names}`,
    conflict: (name: string) => `conflit : commence avant la fin de ${name}`,
    span: (a: string, b: string) => (a === b ? `le ${a}` : `du ${a} au ${b}`),
    moved: (name: string, when: string) => `${name} : ${when}`,
    rated: (name: string, p: string) => `${name} : ${p} fait`,
    hint: "Haut et bas pour changer de tâche. Gauche et droite déplacent la tâche d'une unité, Maj + gauche et droite changent sa fin, plus et moins son avancement. Sur une phase, gauche et droite la replient ou la déplient. Entrée pour ouvrir.",
  },
  en: {
    task: "Task",
    start: "Start",
    end: "End",
    progress: "Progress",
    timeline: "Timeline",
    zoom: "Scale",
    day: "Day",
    week: "Week",
    month: "Month",
    milestone: "Milestone",
    plan: "Project plan",
    empty: "No tasks",
    emptyHint: "The project's tasks will show here.",
    dependsOn: (names: string) => `depends on ${names}`,
    conflict: (name: string) => `conflict: starts before ${name} ends`,
    span: (a: string, b: string) => (a === b ? `on ${a}` : `from ${a} to ${b}`),
    moved: (name: string, when: string) => `${name}: ${when}`,
    rated: (name: string, p: string) => `${name}: ${p} done`,
    hint: "Up and down change task. Left and right move the task by one unit, Shift + left and right change its end, plus and minus its progress. On a phase, left and right fold or unfold it. Enter opens it.",
  },
} as const;

const PX_PER_DAY: Record<GanttZoom, number> = { day: 32, week: 16, month: 4 };
const ROW = 36;
const HEAD = 52;

type Drag = {
  kind: "move" | "end" | "progress";
  id: string;
  pointerId: number;
  x0: number;
  /** For progress: the bar's left edge and width on screen. */
  barLeft: number;
  barWidth: number;
  delta: number;
  progress: number;
  moved: boolean;
  el: HTMLElement;
};

type Shown = GanttTask & { depth: number; hasChildren: boolean; progressValue: number; lastDay: Date };

export function ProjectGantt({
  tasks,
  defaultTasks,
  onTasksChange,
  onTaskChange,
  onTaskClick,
  zoom: zoomProp,
  defaultZoom = "week",
  onZoomChange,
  range,
  title,
  readOnly,
  header = true,
  illustration,
  headerActions,
  className,
  bodyClassName,
  ...base
}: ProjectGanttProps) {
  const { locale, zone, weekStartsOn } = useCalendarSettings(base);
  const c = COPY[locale];
  const now = useNow();
  const { announce, region } = useAnnouncer();
  const [list, setList] = useControllableState<GanttTask[]>(tasks, defaultTasks ?? [], onTasksChange);
  const [zoom, setZoom] = useControllableState<GanttZoom>(zoomProp, defaultZoom, onZoomChange);
  const [collapsed, setCollapsed] = React.useState<Set<string>>(() => new Set());
  const [focusId, setFocusId] = React.useState<string | null>(null);
  const [drag, setDrag] = React.useState<Drag | null>(null);
  const dragRef = React.useRef<Drag | null>(null);
  const scroller = React.useRef<HTMLDivElement>(null);
  const content = React.useRef<HTMLDivElement>(null);
  const pendingFocus = React.useRef<string | null>(null);
  const [bodyRef, bodyWidth] = useWidth<HTMLDivElement>();
  const hintId = React.useId();
  const px = PX_PER_DAY[zoom];
  const narrow = bodyWidth > 0 && bodyWidth < 640;
  const cols = narrow ? { name: 150, start: 0, end: 0, progress: 52 } : { name: 232, start: 78, end: 78, progress: 64 };
  const tableWidth = cols.name + cols.start + cols.end + cols.progress;

  const percent = React.useMemo(() => new Intl.NumberFormat(locale === "fr" ? "fr-FR" : "en-US", { style: "percent", maximumFractionDigits: 0 }), [locale]);
  const short = (d: Date) => fmt(d, locale, zone, { day: "numeric", month: "short" });

  /* --------------------------------------------------------------- tree */

  const children = React.useMemo(() => {
    const map = new Map<string | undefined, GanttTask[]>();
    const ids = new Set(list.map((x) => x.id));
    for (const task of list) {
      const parent = task.parentId && ids.has(task.parentId) ? task.parentId : undefined;
      map.set(parent, [...(map.get(parent) ?? []), task]);
    }
    return map;
  }, [list]);

  const descendantsOf = React.useCallback((id: string) => descendants(children, id), [children]);

  // What the drag would make of a task, so bars, dates and arrows follow the pointer.
  const preview = React.useCallback(
    (task: GanttTask): GanttTask => {
      const d = drag;
      if (!d || !d.moved) return task;
      if (d.kind === "move" && (task.id === d.id || descendantsOf(d.id).some((x) => x.id === task.id))) {
        return { ...task, start: shiftDays(task.start, d.delta, zone), end: shiftDays(task.end, d.delta, zone) };
      }
      if (task.id !== d.id) return task;
      if (d.kind === "end") {
        const end = shiftDays(task.end, d.delta, zone);
        return { ...task, end: daysBetween(task.start, end, zone) < 1 ? shiftDays(dayStart(task.start, zone), 1, zone) : end };
      }
      return { ...task, progress: d.progress };
    },
    [drag, descendantsOf, zone],
  );

  const shown = React.useMemo(() => {
    const out: Shown[] = [];
    const summarize = (task: GanttTask): { start: Date; end: Date; work: number; done: number } => {
      const p = preview(task);
      const kids = children.get(task.id) ?? [];
      if (task.type !== "group" || !kids.length) {
        const days = task.type === "milestone" ? 0 : Math.max(1, daysBetween(p.start, p.end, zone));
        const end = task.type === "milestone" ? p.start : p.end;
        return { start: p.start, end, work: days, done: (days * clamp(p.progress ?? 0, 0, 100)) / 100 };
      }
      const parts = kids.map(summarize);
      return {
        start: new Date(Math.min(...parts.map((x) => x.start.getTime()))),
        end: new Date(Math.max(...parts.map((x) => x.end.getTime()))),
        work: parts.reduce((s, x) => s + x.work, 0),
        done: parts.reduce((s, x) => s + x.done, 0),
      };
    };
    const walk = (parent: string | undefined, depth: number) => {
      for (const task of children.get(parent) ?? []) {
        const kids = children.get(task.id) ?? [];
        const sum = summarize(task);
        const isGroup = task.type === "group" && kids.length > 0;
        const p = preview(task);
        const start = isGroup ? sum.start : p.start;
        const end = isGroup ? sum.end : task.type === "milestone" ? p.start : p.end;
        out.push({
          ...p,
          start,
          end,
          depth,
          hasChildren: kids.length > 0,
          progressValue: isGroup ? (sum.work ? Math.round((sum.done / sum.work) * 100) : 0) : clamp(Math.round(p.progress ?? 0), 0, 100),
          lastDay: task.type === "milestone" ? start : shiftDays(end, -1, zone),
        });
        if (kids.length && !collapsed.has(task.id)) walk(task.id, depth + 1);
      }
    };
    walk(undefined, 0);
    return out;
  }, [children, collapsed, preview, zone]);

  /* -------------------------------------------------------------- range */

  const bounds = React.useMemo(() => {
    if (!zone) return null;
    if (range) return { from: dayStart(range.from, zone), to: dayStart(range.to, zone) };
    if (!list.length) {
      const today = dayStart(new Date(), zone);
      return { from: shiftDays(today, -7, zone), to: shiftDays(today, 60, zone) };
    }
    const min = new Date(Math.min(...list.map((x) => x.start.getTime())));
    const max = new Date(Math.max(...list.map((x) => (x.type === "milestone" ? x.start : x.end).getTime())));
    if (zoom === "month") {
      const a = inZone(min, zone);
      const b = inZone(max, zone);
      return { from: wallTime(a.getFullYear(), a.getMonth() - 1, 1, 0, zone), to: wallTime(b.getFullYear(), b.getMonth() + 2, 1, 0, zone) };
    }
    const from = weekDays(shiftDays(min, zoom === "day" ? -3 : -7, zone), weekStartsOn, zone)[0];
    return { from, to: shiftDays(dayStart(max, zone), zoom === "day" ? 14 : 28, zone) };
  }, [zone, range, list, zoom, weekStartsOn]);

  const totalDays = bounds ? Math.max(1, daysBetween(bounds.from, bounds.to, zone)) : 0;
  const chartWidth = totalDays * px;
  const xOf = (d: Date) => (bounds ? daysBetween(bounds.from, d, zone) * px : 0);

  /* ------------------------------------------------------------ effects */

  const scrollToDay = (d: Date, smooth = false) => {
    const el = scroller.current;
    if (!el) return;
    const target = Math.max(0, xOf(d) - (el.clientWidth - tableWidth) / 3);
    const reduce = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (smooth && !reduce && el.scrollTo) el.scrollTo({ left: target, behavior: "smooth" });
    else el.scrollLeft = target;
  };

  const fromKey = bounds ? dayKey(bounds.from, zone) : "";
  React.useLayoutEffect(() => {
    if (!bounds) return;
    const today = new Date();
    const inside = today >= bounds.from && today < bounds.to;
    const first = list.length ? new Date(Math.min(...list.map((x) => x.start.getTime()))) : bounds.from;
    const el = scroller.current;
    const visible = el ? el.clientWidth - tableWidth : 0;
    // Keep the project's start in view when today fits on the same screen; otherwise centre on today.
    if (inside && el && xOf(today) - xOf(first) < visible * 0.85) el.scrollLeft = Math.max(0, xOf(first) - px);
    else scrollToDay(inside ? today : first);
    // On the first draw and when the scale changes, not on each edit.
  }, [zoom, fromKey === "" ? "" : "ready"]); // eslint-disable-line react-hooks/exhaustive-deps

  React.useEffect(() => {
    if (!pendingFocus.current) return;
    const el = content.current?.querySelector<HTMLElement>(`[data-row="${pendingFocus.current}"]`);
    if (el) {
      el.focus();
      pendingFocus.current = null;
    }
  });

  /* ------------------------------------------------------------ changes */

  const unitShift = (d: Date, amount: number) => (zoom === "month" ? stepDate(d, "month", amount, zone) : shiftDays(d, amount * (zoom === "week" ? 7 : 1), zone));

  const whenOf = (task: Pick<GanttTask, "start" | "end" | "type">) =>
    c.span(short(task.start), short(task.type === "milestone" ? task.start : shiftDays(task.end, -1, zone)));

  /** Applies a change to one task (and, for a phase, the same shift to all its tasks). */
  const apply = (id: string, change: (task: GanttTask) => GanttTask, cascade = false) => {
    const ids = new Set([id, ...(cascade ? descendantsOf(id).map((x) => x.id) : [])]);
    const changed: GanttTask[] = [];
    const next = list.map((task) => {
      if (!ids.has(task.id) || task.readOnly) return task;
      const updated = change(task);
      changed.push(updated);
      return updated;
    });
    if (!changed.length) return null;
    setList(next);
    changed.forEach((x) => onTaskChange?.(x));
    return next.find((x) => x.id === id) ?? null;
  };

  const moveBy = (task: GanttTask, shift: (d: Date) => Date) => {
    const isGroup = task.type === "group" && (children.get(task.id)?.length ?? 0) > 0;
    const updated = apply(task.id, (x) => ({ ...x, start: shift(x.start), end: shift(x.end) }), isGroup);
    const row = shown.find((x) => x.id === task.id);
    if (updated || isGroup) {
      const after = isGroup && row ? { ...row, start: shift(row.start), end: shift(row.end) } : (updated ?? task);
      announce(c.moved(task.name, whenOf(after)));
    }
  };

  const resizeTo = (task: GanttTask, end: Date) => {
    const fixed = daysBetween(task.start, end, zone) < 1 ? shiftDays(dayStart(task.start, zone), 1, zone) : end;
    const updated = apply(task.id, (x) => ({ ...x, end: fixed }));
    if (updated) announce(c.moved(task.name, whenOf(updated)));
  };

  const rate = (task: GanttTask, value: number) => {
    const p = clamp(Math.round(value), 0, 100);
    const updated = apply(task.id, (x) => ({ ...x, progress: p }));
    if (updated) announce(c.rated(task.name, percent.format(p / 100)));
  };

  /* ------------------------------------------------------------ pointer */

  const set = (d: Drag | null) => {
    dragRef.current = d;
    setDrag(d);
  };

  const onBarPointerDown = (e: React.PointerEvent<HTMLElement>, task: Shown, kind: Drag["kind"]) => {
    if (readOnly || task.readOnly || e.button !== 0) return;
    if (task.type === "group" && kind !== "move") return;
    e.stopPropagation();
    const bar = (e.currentTarget.closest("[data-bar]") as HTMLElement | null) ?? e.currentTarget;
    const rect = bar.getBoundingClientRect();
    content.current?.setPointerCapture(e.pointerId);
    set({ kind, id: task.id, pointerId: e.pointerId, x0: e.clientX, barLeft: rect.left, barWidth: rect.width, delta: 0, progress: task.progressValue, moved: false, el: bar });
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const d = dragRef.current;
    if (!d || d.pointerId !== e.pointerId) return;
    const dx = e.clientX - d.x0;
    if (!d.moved && Math.abs(dx) < 4) return;
    if (d.kind === "progress") {
      const p = d.barWidth > 0 ? clamp(Math.round((((e.clientX - d.barLeft) / d.barWidth) * 100) / 5) * 5, 0, 100) : d.progress;
      set({ ...d, moved: true, progress: p });
    } else set({ ...d, moved: true, delta: Math.round(dx / px) });
  };

  const onPointerUp = (e: React.PointerEvent) => {
    const d = dragRef.current;
    if (!d || d.pointerId !== e.pointerId) return;
    set(null);
    if (content.current?.hasPointerCapture(e.pointerId)) content.current.releasePointerCapture(e.pointerId);
    const task = list.find((x) => x.id === d.id);
    if (!task) return;
    if (!d.moved) {
      setFocusId(task.id);
      if (d.kind === "move") onTaskClick?.(task, d.el);
      return;
    }
    if (d.kind === "move" && d.delta) moveBy(task, (x) => shiftDays(x, d.delta, zone));
    else if (d.kind === "end" && d.delta) resizeTo(task, shiftDays(task.end, d.delta, zone));
    else if (d.kind === "progress") rate(task, d.progress);
  };

  /* ----------------------------------------------------------- keyboard */

  const tabId = focusId && shown.some((x) => x.id === focusId) ? focusId : shown[0]?.id;

  const focusRow = (id: string | undefined) => {
    if (!id) return;
    setFocusId(id);
    pendingFocus.current = id;
  };

  const toggle = (id: string, open?: boolean) =>
    setCollapsed((prev) => {
      const next = new Set(prev);
      const isOpen = !prev.has(id);
      if (open ?? !isOpen) next.delete(id);
      else next.add(id);
      return next;
    });

  const onRowKeyDown = (e: React.KeyboardEvent<HTMLElement>, row: Shown, index: number) => {
    const task = list.find((x) => x.id === row.id);
    if (!task) return;
    const isGroup = row.hasChildren;
    const key = e.key;
    if (key === "ArrowDown" || key === "ArrowUp") {
      e.preventDefault();
      return focusRow(shown[clamp(index + (key === "ArrowDown" ? 1 : -1), 0, shown.length - 1)]?.id);
    }
    if (key === "Home" || key === "End") {
      e.preventDefault();
      return focusRow(key === "Home" ? shown[0]?.id : shown[shown.length - 1]?.id);
    }
    if (key === "Enter" || key === " ") {
      e.preventDefault();
      if (isGroup && !onTaskClick) return toggle(row.id);
      return onTaskClick?.(task, e.currentTarget);
    }
    if (isGroup && (key === "ArrowLeft" || key === "ArrowRight")) {
      e.preventDefault();
      const open = !collapsed.has(row.id);
      if (key === "ArrowRight" && !open) toggle(row.id, true);
      else if (key === "ArrowRight" && open) focusRow(shown[index + 1]?.id);
      else if (key === "ArrowLeft" && open) toggle(row.id, false);
      else if (key === "ArrowLeft" && row.parentId) focusRow(row.parentId);
      return;
    }
    if (readOnly || task.readOnly) return;
    if (key === "ArrowLeft" || key === "ArrowRight") {
      e.preventDefault();
      const dir = key === "ArrowLeft" ? -1 : 1;
      if (e.shiftKey && task.type !== "milestone") resizeTo(task, unitShift(task.end, dir));
      else moveBy(task, (d) => unitShift(d, dir));
      return;
    }
    if ((key === "+" || key === "=" || key === "-") && task.type !== "milestone") {
      e.preventDefault();
      rate(task, (task.progress ?? 0) + (key === "-" ? -10 : 10));
    }
  };

  /* -------------------------------------------------------------- render */

  const rowIndex = new Map(shown.map((x, i) => [x.id, i]));
  const byId = new Map(shown.map((x) => [x.id, x]));
  const todayX = now && bounds && now >= bounds.from && now < bounds.to ? xOf(dayStart(now, zone)) + (zoom === "month" ? 0 : px / 2) : null;
  const milestoneX = (task: Shown) => xOf(task.start) + (zoom === "month" ? 0 : px / 2);
  const ends = (task: Shown) => (task.type === "milestone" ? milestoneX(task) + 7 : xOf(task.end));
  const starts = (task: Shown) => (task.type === "milestone" ? milestoneX(task) - 7 : xOf(task.start));

  // Header tiers: months over days (day scale), months over weeks (week scale), years over months (month scale).
  const tiers = React.useMemo(() => {
    if (!bounds) return { top: [] as { key: string; x: number; w: number; label: string }[], bottom: [] as { key: string; x: number; w: number; label: string; weekend?: boolean; today?: boolean }[] };
    const top: { key: string; x: number; w: number; label: string }[] = [];
    const bottom: { key: string; x: number; w: number; label: string; weekend?: boolean; today?: boolean }[] = [];
    const end = bounds.to;
    const at = (d: Date) => daysBetween(bounds.from, d, zone) * px;
    const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
    // Top tier
    const f = inZone(bounds.from, zone);
    if (zoom === "month") {
      for (let y = f.getFullYear(); ; y++) {
        const a = y === f.getFullYear() ? bounds.from : wallTime(y, 0, 1, 0, zone);
        if (a >= end) break;
        const b = wallTime(y + 1, 0, 1, 0, zone);
        top.push({ key: `y${y}`, x: at(a), w: at(b < end ? b : end) - at(a), label: String(y) });
      }
    } else {
      for (let i = 0; i < 400; i++) {
        const a = i === 0 ? bounds.from : wallTime(f.getFullYear(), f.getMonth() + i, 1, 0, zone);
        if (a >= end) break;
        const b = wallTime(f.getFullYear(), f.getMonth() + i + 1, 1, 0, zone);
        top.push({ key: `m${i}`, x: at(a), w: at(b < end ? b : end) - at(a), label: cap(fmt(a, locale, zone, { month: "long", year: "numeric" })) });
      }
    }
    // Bottom tier
    const todayKey = now ? dayKey(now, zone) : "";
    if (zoom === "day") {
      for (let i = 0; i < totalDays; i++) {
        const d = shiftDays(bounds.from, i, zone);
        const wd = inZone(d, zone).getDay();
        bottom.push({ key: `d${i}`, x: i * px, w: px, label: fmt(d, locale, zone, { day: "numeric" }), weekend: wd === 0 || wd === 6, today: dayKey(d, zone) === todayKey });
      }
    } else if (zoom === "week") {
      let d = weekDays(bounds.from, weekStartsOn, zone)[0];
      for (let i = 0; i < 200 && d < end; i++) {
        const next = shiftDays(d, 7, zone);
        bottom.push({ key: `w${i}`, x: at(d), w: 7 * px, label: short(d) });
        d = next;
      }
    } else {
      for (let i = 0; i < 200; i++) {
        const a = wallTime(f.getFullYear(), f.getMonth() + i, 1, 0, zone);
        if (a >= end) break;
        const b = wallTime(f.getFullYear(), f.getMonth() + i + 1, 1, 0, zone);
        bottom.push({ key: `m${i}`, x: at(a), w: at(b) - at(a), label: fmt(a, locale, zone, { month: "short" }).replace(".", "") });
      }
    }
    return { top, bottom };
  }, [bounds, zoom, px, zone, locale, weekStartsOn, totalDays, now]); // eslint-disable-line react-hooks/exhaustive-deps

  const headerTitle =
    title ??
    (bounds && list.length
      ? (() => {
          const min = new Date(Math.min(...list.map((x) => x.start.getTime())));
          const max = new Date(Math.max(...list.map((x) => (x.type === "milestone" ? x.start : shiftDays(x.end, -1, zone)).getTime())));
          const a = fmt(min, locale, zone, { month: "long" });
          const b = fmt(max, locale, zone, { month: "long", year: "numeric" });
          const s = isSameDay(min, max, zone) || a === fmt(max, locale, zone, { month: "long" }) ? b : `${a} – ${b}`;
          return s.charAt(0).toUpperCase() + s.slice(1);
        })()
      : "");

  const stick = (offset: number, width: number): React.CSSProperties => ({ left: offset, width, minWidth: width });
  const cellBase = "sticky z-20 flex shrink-0 items-center bg-surface-1";

  const page = () => (scroller.current ? Math.max(120, (scroller.current.clientWidth - tableWidth) * 0.8) : 300);
  const scrollBy = (dir: number) => {
    const el = scroller.current;
    if (!el) return;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (el.scrollBy && !reduce) el.scrollBy({ left: dir * page(), behavior: "smooth" });
    else el.scrollLeft += dir * page();
  };

  return (
    <div className={cn("@container grid min-w-0 gap-3", className)}>
      {header && (
        <div className="flex min-w-0 items-center gap-3">
          {illustration && (
            <div aria-hidden="true" className="hidden h-11 w-14 shrink-0 text-foreground @[30rem]:block [&>svg]:size-full">
              {illustration}
            </div>
          )}
          <CalendarHeader
            className="min-w-0 flex-1"
          title={headerTitle}
          locale={locale}
          onToday={() => scrollToDay(new Date(), true)}
          onPrevious={() => scrollBy(-1)}
          onNext={() => scrollBy(1)}
        >
          <Segmented
            label={c.zoom}
            value={zoom}
            onChange={setZoom}
            options={[
              { value: "day", label: c.day, short: c.day.charAt(0) },
              { value: "week", label: c.week, short: c.week.charAt(0) },
              { value: "month", label: c.month, short: c.month.charAt(0) },
            ]}
          />
          {headerActions}
        </CalendarHeader>
        </div>
      )}
      <div ref={bodyRef} className={cn("relative flex h-[520px] min-h-0 flex-col overflow-hidden rounded-xl bg-surface-1 text-foreground select-none", bodyClassName)}>
        {!bounds ? (
          <div className="flex-1" aria-busy="true" />
        ) : (
          <div ref={scroller} className="relative min-h-0 flex-1 overflow-auto overscroll-contain [scrollbar-width:thin]">
            <div
              ref={content}
              role="treegrid"
              aria-label={title ?? c.plan}
              aria-describedby={hintId}
              aria-rowcount={shown.length + 1}
              className={cn("relative", drag?.moved && "cursor-grabbing")}
              style={{ width: tableWidth + chartWidth, minHeight: "100%" }}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={() => set(null)}
            >
              {/* Header row */}
              <div role="row" aria-rowindex={1} className="sticky top-0 z-30 flex bg-surface-1 shadow-[inset_0_-1px_0_var(--border)]" style={{ height: HEAD }}>
                <div role="columnheader" className={cn(cellBase, "items-end px-3 pb-2 text-[11px] font-medium tracking-wide text-muted-foreground uppercase")} style={stick(0, cols.name)}>
                  {c.task}
                </div>
                {!narrow && (
                  <>
                    <div role="columnheader" className={cn(cellBase, "items-end px-2 pb-2 text-[11px] font-medium tracking-wide text-muted-foreground uppercase")} style={stick(cols.name, cols.start)}>
                      {c.start}
                    </div>
                    <div role="columnheader" className={cn(cellBase, "items-end px-2 pb-2 text-[11px] font-medium tracking-wide text-muted-foreground uppercase")} style={stick(cols.name + cols.start, cols.end)}>
                      {c.end}
                    </div>
                  </>
                )}
                <div
                  role="columnheader"
                  className={cn(cellBase, "items-end justify-end px-3 pb-2 text-[11px] font-medium tracking-wide text-muted-foreground uppercase shadow-[inset_-1px_0_0_var(--border)]")}
                  style={stick(cols.name + cols.start + cols.end, cols.progress)}
                >
                  <span className="truncate" title={c.progress}>
                    {narrow ? "%" : c.progress}
                  </span>
                </div>
                <div role="columnheader" className="relative shrink-0" style={{ width: chartWidth }}>
                  <span className="sr-only">{c.timeline}</span>
                  <div aria-hidden="true">
                    {tiers.top.map((s) => (
                      <div key={s.key} className="absolute top-0 flex h-6 items-center overflow-hidden px-2 text-[11px] font-semibold whitespace-nowrap shadow-[inset_1px_0_0_var(--border)]" style={{ left: s.x, width: s.w }}>
                        <span className="sticky truncate" style={{ left: tableWidth + 8 }}>
                          {s.label}
                        </span>
                      </div>
                    ))}
                    {tiers.bottom.map((s) => (
                      <div
                        key={s.key}
                        className={cn(
                          "absolute bottom-0 flex h-7 items-center justify-center overflow-hidden text-[10px] whitespace-nowrap tabular-nums shadow-[inset_1px_0_0_color-mix(in_srgb,var(--foreground)_6%,transparent)]",
                          zoom === "day" ? "justify-center" : "justify-start px-1.5",
                          s.weekend ? "text-muted-foreground/70" : "text-muted-foreground",
                        )}
                        style={{ left: s.x, width: s.w }}
                      >
                        {s.today ? <span className="grid size-5 place-items-center rounded-full bg-primary font-semibold text-primary-foreground">{s.label}</span> : s.label}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Background of the chart: weekends, lines, today */}
              <div aria-hidden="true" className="pointer-events-none absolute bottom-0" style={{ top: HEAD, left: tableWidth, width: chartWidth }}>
                {tiers.bottom.map((s) =>
                  s.weekend ? (
                    <div key={s.key} className="absolute inset-y-0 bg-[color-mix(in_srgb,var(--foreground)_3%,transparent)]" style={{ left: s.x, width: s.w }} />
                  ) : (
                    <div key={s.key} className="absolute inset-y-0 w-px bg-[color-mix(in_srgb,var(--foreground)_5%,transparent)]" style={{ left: s.x }} />
                  ),
                )}
                {todayX !== null && <div data-testid="today-line" className="absolute inset-y-0 z-[5] w-0.5 -translate-x-1/2 bg-primary" style={{ left: todayX }} />}
              </div>

              {/* Dependencies */}
              <svg aria-hidden="true" className="pointer-events-none absolute overflow-visible" style={{ top: HEAD, left: tableWidth, width: chartWidth, height: shown.length * ROW }}>
                {shown.flatMap((task) =>
                  (task.dependencies ?? []).map((depId) => {
                    const pred = byId.get(depId);
                    if (!pred) return null;
                    const x1 = ends(pred);
                    const y1 = rowIndex.get(pred.id)! * ROW + ROW / 2;
                    const x2 = starts(task);
                    const y2 = rowIndex.get(task.id)! * ROW + ROW / 2;
                    const broken = task.start < (pred.type === "milestone" ? pred.start : pred.end);
                    const d =
                      x2 - x1 >= 16
                        ? `M${x1} ${y1}H${x1 + 8}V${y2}H${x2 - 1}`
                        : `M${x1} ${y1}h8V${y1 + (y2 > y1 ? ROW / 2 : -ROW / 2)}H${x2 - 10}V${y2}H${x2 - 1}`;
                    return (
                      <g key={`${depId}>${task.id}`} data-dependency={`${depId}>${task.id}`} data-broken={broken || undefined} className={broken ? "text-destructive" : "text-muted-foreground"}>
                        <path d={d} fill="none" stroke="currentColor" strokeWidth={1.25} strokeDasharray={broken ? "3 2" : undefined} strokeLinejoin="round" opacity={broken ? 1 : 0.7} />
                        <path d={`M${x2 - 1} ${y2}l-5 -3.5v7z`} fill="currentColor" opacity={broken ? 1 : 0.7} />
                      </g>
                    );
                  }),
                )}
              </svg>

              {/* Rows */}
              {shown.map((task, i) => {
                const preds = (task.dependencies ?? []).map((id) => list.find((x) => x.id === id)).filter((x): x is GanttTask => Boolean(x));
                const conflicts = preds.filter((p) => {
                  const pv = byId.get(p.id) ?? p;
                  return task.start < (pv.type === "milestone" ? pv.start : pv.end);
                });
                const isGroup = task.hasChildren;
                const milestone = task.type === "milestone";
                const x1 = xOf(task.start);
                const w = Math.max(px, xOf(task.end) - x1);
                const editable = !readOnly && !task.readOnly;
                const focused = task.id === tabId;
                const pct = percent.format(task.progressValue / 100);
                const when = whenOf(task);
                const labelInside = !milestone && !isGroup && w >= 120;
                return (
                  <div
                    key={task.id}
                    role="row"
                    data-row={task.id}
                    aria-rowindex={i + 2}
                    aria-level={task.depth + 1}
                    aria-expanded={isGroup ? !collapsed.has(task.id) : undefined}
                    tabIndex={focused ? 0 : -1}
                    onFocus={(e) => {
                      if (e.target === e.currentTarget) setFocusId(task.id);
                    }}
                    onKeyDown={(e) => onRowKeyDown(e, task, i)}
                    className="group/row relative flex outline-none focus-visible:[&>[data-cell]]:bg-[color-mix(in_srgb,var(--primary)_10%,var(--surface-1))] focus-visible:[&>[data-chart]]:bg-[color-mix(in_srgb,var(--primary)_6%,transparent)] focus-visible:[&>[data-cell]:first-child]:inset-ring-2 focus-visible:[&>[data-cell]:first-child]:inset-ring-ring"
                    style={{ height: ROW }}
                  >
                    <div role="gridcell" data-cell="" className={cn(cellBase, "gap-1 pr-2 shadow-[inset_0_-1px_0_var(--border)]")} style={{ ...stick(0, cols.name), paddingLeft: 8 + task.depth * 16 }}>
                      {isGroup ? (
                        <button
                          type="button"
                          tabIndex={-1}
                          aria-hidden="true"
                          onClick={() => toggle(task.id)}
                          className="grid size-6 shrink-0 cursor-pointer place-items-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground"
                        >
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" className={cn("size-4 transition-transform duration-150 motion-reduce:transition-none", collapsed.has(task.id) && "-rotate-90")}>
                            <path d="m6 9 6 6 6-6" />
                          </svg>
                        </button>
                      ) : milestone ? (
                        <span aria-hidden="true" className="grid size-6 shrink-0 place-items-center">
                          <span className="size-2 rotate-45 rounded-[1px] bg-foreground/70" />
                        </span>
                      ) : (
                        <span aria-hidden="true" className="grid size-6 shrink-0 place-items-center">
                          <span className="size-1.5 rounded-full bg-[var(--ev)]" style={eventStyle(task.color)} />
                        </span>
                      )}
                      <span className={cn("min-w-0 truncate text-[13px]", isGroup ? "font-semibold" : "font-medium")} title={task.name}>
                        {task.name}
                      </span>
                      {milestone && <span className="sr-only">{`, ${c.milestone.toLowerCase()}`}</span>}
                    </div>
                    {!narrow && (
                      <>
                        <div role="gridcell" data-cell="" className={cn(cellBase, "px-2 text-[12px] text-muted-foreground tabular-nums shadow-[inset_0_-1px_0_var(--border)]")} style={stick(cols.name, cols.start)}>
                          {short(task.start)}
                        </div>
                        <div role="gridcell" data-cell="" className={cn(cellBase, "px-2 text-[12px] text-muted-foreground tabular-nums shadow-[inset_0_-1px_0_var(--border)]")} style={stick(cols.name + cols.start, cols.end)}>
                          {milestone ? (
                            <>
                              <span aria-hidden="true">–</span>
                              <span className="sr-only">{c.milestone}</span>
                            </>
                          ) : (
                            short(task.lastDay)
                          )}
                        </div>
                      </>
                    )}
                    <div
                      role="gridcell"
                      data-cell=""
                      className={cn(cellBase, "justify-end px-3 text-[12px] tabular-nums shadow-[inset_-1px_0_0_var(--border),inset_0_-1px_0_var(--border)]", isGroup ? "font-semibold" : "text-muted-foreground")}
                      style={stick(cols.name + cols.start + cols.end, cols.progress)}
                    >
                      {milestone ? "" : pct}
                    </div>
                    <div role="gridcell" data-chart="" className="relative shrink-0 shadow-[inset_0_-1px_0_color-mix(in_srgb,var(--foreground)_5%,transparent)]" style={{ width: chartWidth }}>
                      <span className="sr-only">
                        {[
                          when,
                          milestone ? null : pct,
                          preds.length ? c.dependsOn(preds.map((p) => p.name).join(", ")) : null,
                          ...conflicts.map((p) => c.conflict(p.name)),
                        ]
                          .filter(Boolean)
                          .join(", ")}
                      </span>
                      {milestone ? (
                        <div
                          data-bar=""
                          aria-hidden="true"
                          onPointerDown={(e) => onBarPointerDown(e, task, "move")}
                          className={cn(
                            "absolute top-1/2 z-10 size-3.5 -translate-x-1/2 -translate-y-1/2 rotate-45 rounded-[2px] bg-foreground ring-2 ring-surface-1",
                            editable ? "cursor-grab touch-none active:cursor-grabbing" : "cursor-pointer",
                          )}
                          style={{ left: milestoneX(task) }}
                          title={`${task.name}, ${when}`}
                        />
                      ) : isGroup ? (
                        <div
                          data-bar=""
                          aria-hidden="true"
                          onPointerDown={(e) => onBarPointerDown(e, task, "move")}
                          className={cn("absolute top-[13px] z-10 h-2.5 overflow-hidden rounded-[3px] bg-[color-mix(in_srgb,var(--foreground)_22%,transparent)]", editable ? "cursor-grab touch-none active:cursor-grabbing" : "")}
                          style={{ left: x1, width: w }}
                          title={`${task.name}, ${when}, ${pct}`}
                        >
                          <div className="h-full bg-foreground/75" style={{ width: `${task.progressValue}%` }} />
                        </div>
                      ) : (
                        <>
                          <div
                            data-bar=""
                            aria-hidden="true"
                            onPointerDown={(e) => onBarPointerDown(e, task, "move")}
                            style={{ ...eventStyle(task.color), left: x1, width: w }}
                            className={cn(
                              "group/bar absolute top-[7px] z-10 h-[22px] rounded-md bg-[color-mix(in_srgb,var(--ev)_22%,var(--surface-1,var(--background)))] ring-1 ring-surface-1",
                              editable ? "cursor-grab touch-none active:cursor-grabbing" : "cursor-pointer",
                              drag?.moved && drag.id === task.id && "ring-2 ring-ring",
                            )}
                          >
                            <div className="absolute inset-y-0 left-0 rounded-l-md bg-[var(--ev)] data-[full]:rounded-r-md" data-full={task.progressValue >= 100 || undefined} style={{ width: `${task.progressValue}%` }} />
                            {labelInside && (
                              <span className="relative flex h-full items-center truncate px-2 text-[11px] font-semibold text-[color-mix(in_srgb,var(--ev)_45%,var(--foreground))] mix-blend-normal">
                                <span className="truncate rounded-sm bg-[color-mix(in_srgb,var(--surface-1,var(--background))_82%,transparent)] px-1">{task.name}</span>
                              </span>
                            )}
                            {editable && (
                              <>
                                <span
                                  data-resize="end"
                                  onPointerDown={(e) => onBarPointerDown(e, task, "end")}
                                  className="absolute inset-y-0 -right-0.5 w-2.5 cursor-ew-resize after:absolute after:top-1/2 after:right-[3px] after:h-3 after:w-[2px] after:-translate-y-1/2 after:rounded-full after:bg-foreground after:opacity-0 after:transition-opacity group-hover/bar:after:opacity-50"
                                />
                                <span
                                  data-progress-handle=""
                                  onPointerDown={(e) => onBarPointerDown(e, task, "progress")}
                                  className="absolute -bottom-[7px] z-10 size-3 -translate-x-1/2 cursor-col-resize rounded-full bg-surface-1 opacity-0 inset-ring-2 inset-ring-[var(--ev)] transition-opacity group-hover/bar:opacity-100 group-focus-visible/row:opacity-100 [@media(hover:none)]:opacity-100"
                                  style={{ left: `${task.progressValue}%` }}
                                />
                              </>
                            )}
                          </div>
                          {!labelInside && (
                            <span aria-hidden="true" className="pointer-events-none absolute top-1/2 -translate-y-1/2 truncate pl-2 text-[11px] font-medium whitespace-nowrap text-muted-foreground" style={{ left: x1 + w }}>
                              {task.name}
                            </span>
                          )}
                        </>
                      )}
                      {milestone && (
                        <span aria-hidden="true" className="pointer-events-none absolute top-1/2 -translate-y-1/2 pl-3 text-[11px] font-medium whitespace-nowrap text-muted-foreground" style={{ left: milestoneX(task) }}>
                          {task.name}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
              {!shown.length && (
                <div className="sticky left-0 grid justify-items-center gap-2 px-4 py-12 text-center" style={{ width: Math.min(tableWidth + chartWidth, bodyWidth || 640) }}>
                  {illustration && (
                    <div aria-hidden="true" className="h-24 w-32 text-foreground [&>svg]:size-full">
                      {illustration}
                    </div>
                  )}
                  <p className="text-sm font-medium">{c.empty}</p>
                  <p className="text-[13px] text-muted-foreground">{c.emptyHint}</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
      {region}
      <p id={hintId} hidden>
        {c.hint}
      </p>
    </div>
  );
}

function descendants(children: Map<string | undefined, GanttTask[]>, id: string, seen = new Set<string>()): GanttTask[] {
  if (seen.has(id)) return [];
  seen.add(id);
  return (children.get(id) ?? []).flatMap((ch) => [ch, ...descendants(children, ch.id, seen)]);
}
