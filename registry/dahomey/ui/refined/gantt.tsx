"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { FOCUS } from "@/components/dahomey/refined/refined-ui";

export type GanttTask = {
  id: string;
  name: string;
  /** First day, YYYY-MM-DD. */
  start: string;
  /** Last day (included), YYYY-MM-DD. */
  end: string;
  /** Share done, 0..1. */
  progress?: number;
  /** Tasks of the same group sit under one heading row. */
  group?: string;
  /** Ids of the tasks that must end before this one starts. */
  dependsOn?: string[];
  tone?: "primary" | "brand-2" | "brand-3";
};
export type GanttZoom = "week" | "month" | "quarter";

const DAY_MS = 86_400_000;
/** A YYYY-MM-DD date as a day number (days since 1970-01-01, UTC). */
export const toDay = (iso: string) => Math.round(Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10)) / DAY_MS);
/** A day number back to YYYY-MM-DD. */
export const fromDay = (day: number) => new Date(day * DAY_MS).toISOString().slice(0, 10);

/** The task moved by `days` (both ends). */
export function moveTask<T extends GanttTask>(task: T, days: number): T {
  return { ...task, start: fromDay(toDay(task.start) + days), end: fromDay(toDay(task.end) + days) };
}

/** The task with one end moved by `days`; it never gets shorter than one day. */
export function resizeTask<T extends GanttTask>(task: T, edge: "start" | "end", days: number): T {
  const s = toDay(task.start);
  const e = toDay(task.end);
  return edge === "start" ? { ...task, start: fromDay(Math.min(e, s + days)) } : { ...task, end: fromDay(Math.max(s, e + days)) };
}

/** The days the chart shows: from the Monday before the first task to two weeks after the last. */
export function ganttRange(tasks: GanttTask[], today?: string) {
  const days = tasks.flatMap((t) => [toDay(t.start), toDay(t.end)]).concat(today ? [toDay(today)] : []);
  const min = Math.min(...days);
  const max = Math.max(...days);
  const weekday = (min + 3) % 7; // 1970-01-01 was a Thursday: 0 = Monday
  return { from: min - weekday - 7, to: max + 14 };
}

export const ZOOM_PX: Record<GanttZoom, number> = { week: 40, month: 16, quarter: 6 };
const ROW = 40;
const MONTHS_FR = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
const LETTERS_FR = ["L", "M", "M", "J", "V", "S", "D"];

/**
 * A Gantt chart: the task list on the left, the timeline on the right, in one scroller so they
 * never drift apart. Bars move by dragging and stretch from either end, snapping to the day;
 * arrows link a task to the ones it waits for; a line marks today; three zooms (week, month,
 * quarter). Keyboard: each bar is a stop; ← and → move it a day, Shift+← and Shift+→ change its
 * end; every change is announced.
 */
export function Gantt({
  tasks: controlled,
  defaultTasks,
  onTasksChange,
  today,
  defaultZoom = "month",
  label = "Planning",
  height = 420,
  months = MONTHS_FR,
  dayLetters = LETTERS_FR,
  zoomLabels = { week: "Semaine", month: "Mois", quarter: "Trimestre" },
  todayLabel = "Aujourd'hui",
  taskLabel = "Tâche",
  hint = "Flèches : déplacer d'un jour. Maj + flèches : changer la fin.",
  describe = (t: GanttTask) => `${t.name}, du ${t.start} au ${t.end}${t.progress !== undefined ? `, ${Math.round(t.progress * 100)} %` : ""}`,
  className,
}: {
  tasks?: GanttTask[];
  defaultTasks?: GanttTask[];
  onTasksChange?: (tasks: GanttTask[]) => void;
  /** The day to mark, YYYY-MM-DD. */
  today?: string;
  defaultZoom?: GanttZoom;
  label?: string;
  /** The height of the scroller, in px. */
  height?: number;
  months?: string[];
  dayLetters?: string[];
  zoomLabels?: Record<GanttZoom, string>;
  todayLabel?: string;
  taskLabel?: string;
  hint?: string;
  describe?: (task: GanttTask) => string;
  className?: string;
}) {
  const [inner, setInner] = React.useState(defaultTasks ?? []);
  const tasks = controlled ?? inner;
  const [zoom, setZoom] = React.useState<GanttZoom>(defaultZoom);
  const [said, setSaid] = React.useState("");
  const scroller = React.useRef<HTMLDivElement>(null);
  const hintId = React.useId();
  const arrowId = `gantt-arrow-${hintId.replace(/[^a-zA-Z0-9]/g, "")}`;
  const px = ZOOM_PX[zoom];
  // The range follows the tasks loosely: computed from the first tasks so dragging never jumps the grid.
  const [range] = React.useState(() => ganttRange(controlled ?? defaultTasks ?? [], today));
  const totalDays = range.to - range.from + 1;
  const [narrow, setNarrow] = React.useState(false);
  React.useEffect(() => {
    const el = scroller.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => setNarrow(el.clientWidth < 520));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const SIDE = narrow ? 132 : 196;

  const commit = (next: GanttTask[], changed?: GanttTask) => {
    if (controlled === undefined) setInner(next);
    onTasksChange?.(next);
    if (changed) setSaid(describe(changed));
  };
  const update = (id: string, f: (t: GanttTask) => GanttTask) => {
    let changed: GanttTask | undefined;
    const next = tasks.map((t) => (t.id === id ? (changed = f(t)) : t));
    commit(next, changed);
  };

  // Rows: a heading row before the first task of each group.
  const rows = React.useMemo(() => {
    const out: ({ kind: "group"; name: string; from: number; to: number } | { kind: "task"; task: GanttTask })[] = [];
    const seen = new Set<string>();
    for (const t of tasks) {
      if (t.group && !seen.has(t.group)) {
        seen.add(t.group);
        const members = tasks.filter((x) => x.group === t.group);
        out.push({ kind: "group", name: t.group, from: Math.min(...members.map((m) => toDay(m.start))), to: Math.max(...members.map((m) => toDay(m.end))) });
      }
      out.push({ kind: "task", task: t });
    }
    return out;
  }, [tasks]);
  const rowOf = (id: string) => rows.findIndex((r) => r.kind === "task" && r.task.id === id);
  const x = (day: number) => (day - range.from) * px;

  const scrollToToday = React.useCallback(() => {
    const el = scroller.current;
    if (!el || !today) return;
    el.scrollTo({ left: Math.max(0, x(toDay(today)) - (el.clientWidth - SIDE) / 3), behavior: "auto" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [today, px]);
  // Start on the first task, a day before it; on zoom, keep today in view when there is one.
  const first = React.useRef(true);
  React.useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    if (first.current || !today) {
      first.current = false;
      const start = Math.min(...tasks.map((t) => toDay(t.start)));
      el.scrollTo({ left: Math.max(0, x(start - 1)) });
    } else scrollToToday();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [px]);

  // Pointer drag: move from the body, stretch from the handles.
  const drag = React.useRef<{ id: string; mode: "move" | "start" | "end"; x0: number; base: GanttTask; last: number } | null>(null);
  const onPointerDown = (e: React.PointerEvent, task: GanttTask, mode: "move" | "start" | "end") => {
    if (e.button !== 0) return;
    e.stopPropagation();
    (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
    drag.current = { id: task.id, mode, x0: e.clientX, base: task, last: 0 };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const days = Math.round((e.clientX - d.x0) / px);
    if (days === d.last) return;
    d.last = days;
    const next = d.mode === "move" ? moveTask(d.base, days) : resizeTask(d.base, d.mode, days);
    update(d.id, () => next);
  };
  const onPointerUp = () => {
    drag.current = null;
  };

  // The header: months on top; days (week), Mondays (month) or nothing (quarter) below.
  const monthMarks: { day: number; label: string }[] = [];
  const ticks: { day: number; label: string; weekend: boolean }[] = [];
  for (let d = range.from; d <= range.to; d++) {
    const date = new Date(d * DAY_MS);
    const wd = (d + 3) % 7;
    if (date.getUTCDate() === 1 || d === range.from) monthMarks.push({ day: d, label: `${months[date.getUTCMonth()]} ${date.getUTCFullYear()}` });
    if (zoom === "week") ticks.push({ day: d, label: `${dayLetters[wd]} ${date.getUTCDate()}`, weekend: wd >= 5 });
    else if (zoom === "month" && wd === 0) ticks.push({ day: d, label: String(date.getUTCDate()), weekend: false });
  }

  const deps = tasks.flatMap((t) =>
    (t.dependsOn ?? []).map((id) => {
      const from = tasks.find((x) => x.id === id);
      if (!from) return null;
      const y1 = rowOf(from.id) * ROW + ROW / 2;
      const y2 = rowOf(t.id) * ROW + ROW / 2;
      const x1 = x(toDay(from.end) + 1);
      const x2 = x(toDay(t.start));
      const late = x2 < x1 + 12;
      const d = late ? `M${x1} ${y1} h8 V${(y1 + y2) / 2} H${x2 - 10} V${y2} H${x2 - 2}` : `M${x1} ${y1} h8 V${y2} H${x2 - 2}`;
      return { key: `${id}-${t.id}`, d, late };
    }),
  );

  const width = totalDays * px;
  const bodyHeight = rows.length * ROW;

  return (
    <div className={cn("w-full overflow-hidden rounded-xl bg-[var(--surface-1,var(--card))] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_8%,transparent)]", className)}>
      <div className="flex flex-wrap items-center gap-2 border-b border-[color-mix(in_srgb,var(--foreground)_8%,transparent)] px-3 py-2">
        <p className="text-[13.5px] font-semibold">{label}</p>
        <div role="group" aria-label="Zoom" className="ml-auto flex rounded-lg bg-[var(--surface-2,var(--muted))] p-0.5">
          {(Object.keys(ZOOM_PX) as GanttZoom[]).map((z) => (
            <button
              key={z}
              type="button"
              aria-pressed={zoom === z}
              onClick={() => setZoom(z)}
              className={cn("h-7 rounded-md px-2.5 text-[12.5px] text-muted-foreground hover:text-foreground aria-pressed:bg-[var(--surface-1,var(--card))] aria-pressed:text-foreground aria-pressed:shadow-sm", FOCUS)}
            >
              {zoomLabels[z]}
            </button>
          ))}
        </div>
        {today ? (
          <button type="button" onClick={scrollToToday} className={cn("h-8 rounded-lg px-2.5 text-[12.5px] text-muted-foreground shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_12%,transparent)] hover:text-foreground", FOCUS)}>
            {todayLabel}
          </button>
        ) : null}
      </div>
      <p id={hintId} className="sr-only">
        {hint}
      </p>
      <p aria-live="polite" className="sr-only">
        {said}
      </p>

      <div ref={scroller} className="relative overflow-auto overscroll-contain" style={{ maxHeight: height }} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp}>
        <div className="relative" style={{ width: SIDE + width, minHeight: 56 + bodyHeight }}>
          {/* header */}
          <div className="sticky top-0 z-20 flex h-14 bg-[var(--surface-1,var(--card))]">
            <div style={{ width: SIDE }} className="sticky left-0 z-10 flex shrink-0 items-end border-r border-b border-[color-mix(in_srgb,var(--foreground)_8%,transparent)] bg-[var(--surface-1,var(--card))] px-3 pb-2 font-mono text-[10.5px] tracking-[0.08em] text-muted-foreground uppercase">
              {taskLabel}
            </div>
            <div aria-hidden="true" className="relative shrink-0 border-b border-[color-mix(in_srgb,var(--foreground)_8%,transparent)]" style={{ width }}>
              {monthMarks.map((m) => (
                <span key={m.day} className="absolute top-2 border-l border-[color-mix(in_srgb,var(--foreground)_14%,transparent)] pl-1.5 text-[11.5px] font-medium whitespace-nowrap" style={{ left: x(m.day) }}>
                  {m.label}
                </span>
              ))}
              {ticks.map((t) => (
                <span
                  key={t.day}
                  className={cn("absolute bottom-1.5 font-mono text-[10px] whitespace-nowrap", t.weekend ? "text-[var(--faint,var(--muted-foreground))]" : "text-muted-foreground", zoom === "week" ? "text-center" : "pl-1")}
                  style={{ left: x(t.day), width: zoom === "week" ? px : undefined }}
                >
                  {t.label}
                </span>
              ))}
            </div>
          </div>

          {/* body */}
          <div className="relative flex">
            <ul aria-label={label} style={{ width: SIDE }} className="sticky left-0 z-10 shrink-0 border-r border-[color-mix(in_srgb,var(--foreground)_8%,transparent)] bg-[var(--surface-1,var(--card))]">
              {rows.map((r) =>
                r.kind === "group" ? (
                  <li key={`g-${r.name}`} className="flex items-center px-3 font-mono text-[10.5px] tracking-[0.08em] text-muted-foreground uppercase" style={{ height: ROW }}>
                    {r.name}
                  </li>
                ) : (
                  <li key={r.task.id} className="flex items-center gap-2 px-3 text-[13px]" style={{ height: ROW }}>
                    <span aria-hidden="true" className="size-1.5 shrink-0 rotate-45" style={{ background: `var(--${r.task.tone ?? "primary"})` }} />
                    <span className="truncate">{r.task.name}</span>
                  </li>
                ),
              )}
            </ul>

            <div className="relative shrink-0" style={{ width, height: bodyHeight }}>
              {/* grid: weekends and column rules */}
              <div aria-hidden="true" className="absolute inset-0">
                {zoom !== "quarter"
                  ? Array.from({ length: totalDays }, (_, i) => range.from + i)
                      .filter((d) => (d + 3) % 7 >= 5)
                      .map((d) => <span key={d} className="absolute inset-y-0 bg-[color-mix(in_srgb,var(--foreground)_3.5%,transparent)]" style={{ left: x(d), width: px }} />)
                  : null}
                {monthMarks.map((m) => (
                  <span key={m.day} className="absolute inset-y-0 w-px bg-[color-mix(in_srgb,var(--foreground)_8%,transparent)]" style={{ left: x(m.day) }} />
                ))}
                {rows.map((_, i) => (
                  <span key={i} className="absolute inset-x-0 h-px bg-[color-mix(in_srgb,var(--foreground)_5%,transparent)]" style={{ top: (i + 1) * ROW - 1 }} />
                ))}
              </div>

              {today ? (
                <div aria-hidden="true" className="absolute inset-y-0 z-[1] w-px bg-primary" style={{ left: x(toDay(today)) + px / 2 }}>
                  <span className="absolute -top-px left-1/2 size-1.5 -translate-x-1/2 rotate-45 bg-primary" />
                </div>
              ) : null}

              <svg aria-hidden="true" className="pointer-events-none absolute inset-0 z-[2] overflow-visible" width={width} height={bodyHeight}>
                <defs>
                  <marker id={arrowId} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto">
                    <path d="M0 0.5 7 4 0 7.5z" fill="var(--muted-foreground)" />
                  </marker>
                </defs>
                {deps.map((d) => (d ? <path key={d.key} d={d.d} fill="none" stroke="var(--muted-foreground)" strokeWidth={1.2} strokeDasharray={d.late ? "3 3" : undefined} markerEnd={`url(#${arrowId})`} /> : null))}
              </svg>

              {rows.map((r, i) => {
                if (r.kind === "group")
                  return (
                    <span
                      key={`g-${r.name}`}
                      aria-hidden="true"
                      className="absolute z-[3] h-2 rounded-[2px] bg-[color-mix(in_srgb,var(--foreground)_32%,transparent)] [clip-path:polygon(0_0,100%_0,100%_100%,calc(100%-5px)_50%,5px_50%,0_100%)]"
                      style={{ left: x(r.from), width: (r.to - r.from + 1) * px, top: i * ROW + ROW / 2 - 4 }}
                    />
                  );
                const t = r.task;
                const left = x(toDay(t.start));
                const w = (toDay(t.end) - toDay(t.start) + 1) * px;
                const tone = `var(--${t.tone ?? "primary"})`;
                const narrow = w < 64;
                return (
                  <div
                    key={t.id}
                    role="button"
                    tabIndex={0}
                    aria-label={describe(t)}
                    aria-describedby={hintId}
                    onPointerDown={(e) => onPointerDown(e, t, "move")}
                    onKeyDown={(e) => {
                      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
                      e.preventDefault();
                      const by = e.key === "ArrowLeft" ? -1 : 1;
                      update(t.id, (task) => (e.shiftKey ? resizeTask(task, "end", by) : moveTask(task, by)));
                    }}
                    className="group/bar absolute z-[3] flex cursor-grab touch-none items-center rounded-md outline-none select-none active:cursor-grabbing focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface-1,var(--card))]"
                    style={{ left, width: w, top: i * ROW + 8, height: ROW - 16, background: `color-mix(in oklab, ${tone} 26%, var(--surface-1, var(--card)))` }}
                  >
                    <span aria-hidden="true" className="absolute inset-y-0 left-0 rounded-l-md" style={{ width: `${(t.progress ?? 0) * 100}%`, background: tone }} />
                    <span
                      aria-hidden="true"
                      className={cn("relative truncate px-2 text-[11.5px] font-medium", narrow && "absolute left-full pl-2 text-muted-foreground")}
                      style={narrow ? undefined : { color: `color-mix(in oklab, ${tone}, var(--foreground) 55%)` }}
                    >
                      {/* On its own ground, so the name reads the same over the done part and the rest. */}
                      {narrow ? t.name : <span className="rounded-sm bg-[var(--surface-1,var(--card))] px-1">{t.name}</span>}
                    </span>
                    {(["start", "end"] as const).map((edge) => (
                      <span
                        key={edge}
                        aria-hidden="true"
                        onPointerDown={(e) => onPointerDown(e, t, edge)}
                        className={cn(
                          "absolute inset-y-0 w-2.5 cursor-ew-resize opacity-0 group-hover/bar:opacity-100",
                          edge === "start" ? "-left-1" : "-right-1",
                          "after:absolute after:inset-y-1.5 after:left-1/2 after:w-[3px] after:-translate-x-1/2 after:rounded-full after:bg-foreground/60",
                        )}
                      />
                    ))}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
