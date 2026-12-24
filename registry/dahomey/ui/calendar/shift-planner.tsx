/*
 * ShiftPlanner: a weekly staff roster. Rows are people (role, contracted hours), columns are
 * days. A cell holds shifts (start – end, role colour from the theme chart tokens). Add or
 * edit a shift in a popover, drag it to another day or person, copy the previous week.
 * Totals per person (hours against contract, overtime written out) and per day (coverage).
 * Conflicts are flagged in text: two shifts that overlap, or a rest shorter than 11 hours.
 *
 * Keyboard: the roster is an ARIA grid. Arrows move between cells, Enter or N adds a shift.
 * Tab reaches the shifts of the current cell: Enter edits, Delete removes, Alt + arrows move
 * the shift to the next day or person. Every change is announced.
 */
"use client";

import * as React from "react";
import { Popover } from "@base-ui/react/popover";
import { cn } from "@/lib/utils";
import { TimeSelect, minutesLabel } from "./availability-editor";
import { type CalendarLocale, type WeekDay, dayKey, fromDayKey, stepDate, weekDays } from "./calendar-core";
import { fmt, formatDuration, formatWeekRange } from "./calendar-i18n";
import { EVENT_TINT, FIELD, FOCUS_RING, IconButton, Icons, ToolbarButton, eventStyle, useAnnouncer, useCalendarSettings, useControllableState, useNow } from "./calendar-ui";

/* ----------------------------------------------------------------- data */

export type ShiftRole = {
  id: string;
  label: string;
  /** 1 – 5: the theme's --chart-n token. Or any CSS colour. */
  color?: 1 | 2 | 3 | 4 | 5 | (string & {});
};

export type Employee = {
  id: string;
  name: string;
  /** Default role id for new shifts. */
  roleId?: string;
  /** What they do, shown under the name (« Infirmière », « Chef de partie »). */
  title?: string;
  /** Contracted hours per week. */
  contractHours: number;
};

export type Shift = {
  id: string;
  employeeId: string;
  /** `yyyy-MM-dd` of the day it starts. */
  date: string;
  /** Minutes past midnight. */
  start: number;
  /** Minutes past midnight. Not after `start`: the shift ends the next day. */
  end: number;
  roleId?: string;
  note?: string;
};

export type ShiftConflict = { kind: "overlap" | "rest"; with: string; restMinutes?: number };

const CHART_FALLBACK = ["var(--primary)", "var(--brand-2, var(--primary))", "var(--brand-3, var(--primary))", "var(--muted-foreground)", "var(--foreground)"];

/** The CSS colour of a role. */
export function roleColor(role: ShiftRole | undefined): string {
  const c = role?.color ?? 1;
  if (typeof c === "number") return `var(--chart-${c}, ${CHART_FALLBACK[c - 1]})`;
  return c;
}

/** Length in minutes; a shift whose end is not after its start runs past midnight. */
export function shiftMinutes(shift: Pick<Shift, "start" | "end">): number {
  return shift.end > shift.start ? shift.end - shift.start : shift.end + 1440 - shift.start;
}

const dayNumber = (key: string) => {
  const [y, m, d] = key.split("-").map(Number);
  return Math.round(Date.UTC(y, m - 1, d) / 86_400_000);
};
const keyOf = (n: number) => new Date(n * 86_400_000).toISOString().slice(0, 10);
/** Adds days to a `yyyy-MM-dd` key. */
export const addDaysToKey = (key: string, days: number) => keyOf(dayNumber(key) + days);

/**
 * Conflicts per shift id: shifts of one person that overlap, and rests between two shifts
 * shorter than `minRestMinutes` (default 11 hours, the daily rest of most labour codes).
 */
export function shiftConflicts(shifts: Shift[], minRestMinutes = 660): Map<string, ShiftConflict[]> {
  const out = new Map<string, ShiftConflict[]>();
  const add = (id: string, c: ShiftConflict) => out.set(id, [...(out.get(id) ?? []), c]);
  const byPerson = new Map<string, { s: Shift; from: number; to: number }[]>();
  for (const s of shifts) {
    const from = dayNumber(s.date) * 1440 + s.start;
    const list = byPerson.get(s.employeeId) ?? [];
    list.push({ s, from, to: from + shiftMinutes(s) });
    byPerson.set(s.employeeId, list);
  }
  for (const list of byPerson.values()) {
    list.sort((a, b) => a.from - b.from);
    let prev: (typeof list)[number] | null = null;
    for (const cur of list) {
      if (prev) {
        if (cur.from < prev.to) {
          add(cur.s.id, { kind: "overlap", with: prev.s.id });
          add(prev.s.id, { kind: "overlap", with: cur.s.id });
        } else if (cur.from - prev.to < minRestMinutes) {
          const rest = cur.from - prev.to;
          add(cur.s.id, { kind: "rest", with: prev.s.id, restMinutes: rest });
          add(prev.s.id, { kind: "rest", with: cur.s.id, restMinutes: rest });
        }
      }
      if (!prev || cur.to > prev.to) prev = cur;
    }
  }
  return out;
}

let seq = 0;
const newShiftId = () => `shift-${Date.now().toString(36)}-${(seq += 1).toString(36)}`;

/** The shifts of the week starting `fromKey`, moved to the week starting `toKey` (new ids), minus exact duplicates. */
export function copyWeek(shifts: Shift[], fromKey: string, toKey: string): Shift[] {
  const offset = dayNumber(toKey) - dayNumber(fromKey);
  const a = dayNumber(fromKey);
  const same = (x: Shift, y: Shift) => x.employeeId === y.employeeId && x.date === y.date && x.start === y.start && x.end === y.end;
  return shifts
    .filter((s) => dayNumber(s.date) >= a && dayNumber(s.date) < a + 7)
    .map((s) => ({ ...s, id: newShiftId(), date: addDaysToKey(s.date, offset) }))
    .filter((c) => !shifts.some((s) => same(s, c)));
}

/* ------------------------------------------------------------ component */

export type ShiftPlannerProps = {
  employees: Employee[];
  roles: ShiftRole[];
  shifts?: Shift[];
  defaultShifts?: Shift[];
  /** The whole list after every add, edit, move, copy or delete. */
  onShiftsChange?: (shifts: Shift[]) => void;
  /** Any day of the week shown. Controlled. */
  week?: Date;
  defaultWeek?: Date;
  onWeekChange?: (week: Date) => void;
  /** Minimum rest between two shifts, hours. Default 11. */
  minRestHours?: number;
  /** People needed each day; fewer is flagged in the coverage row. */
  minStaffPerDay?: number;
  /** Heading. Default « Planning de l'équipe ». */
  title?: string;
  /** Optional art next to the heading (a sector figure). Decorative. */
  illustration?: React.ReactNode;
  readOnly?: boolean;
  locale?: CalendarLocale;
  weekStartsOn?: WeekDay;
  /** Zone used to mark today. Default: the browser's. */
  timeZone?: string;
  className?: string;
};

type Editor = { anchor: HTMLElement; shift: Shift; isNew: boolean };
type Drag = { id: string; pointerId: number; x: number; y: number; moved: boolean; target: { employeeId: string; date: string } | null; copy: boolean };

export function ShiftPlanner({
  employees,
  roles,
  shifts,
  defaultShifts,
  onShiftsChange,
  week,
  defaultWeek,
  onWeekChange,
  minRestHours = 11,
  minStaffPerDay,
  title,
  illustration,
  readOnly,
  locale = "fr",
  weekStartsOn,
  timeZone,
  className,
}: ShiftPlannerProps) {
  const fr = locale === "fr";
  const settings = useCalendarSettings({ locale, timeZone, weekStartsOn });
  const zone = settings.zone;
  const now = useNow();
  const [list, setList] = useControllableState<Shift[]>(shifts, defaultShifts ?? [], onShiftsChange);
  const [anchorDate, setAnchorDate] = useControllableState<Date>(week, () => defaultWeek ?? new Date(), onWeekChange);
  const { announce, region } = useAnnouncer();
  const [focus, setFocus] = React.useState({ row: 0, col: 0 });
  const [editor, setEditor] = React.useState<Editor | null>(null);
  const [drag, setDragState] = React.useState<Drag | null>(null);
  // The live drag, read by pointer handlers that may fire before a re-render.
  const dragRef = React.useRef<Drag | null>(null);
  const setDrag = (d: Drag | null) => {
    dragRef.current = d;
    setDragState(d);
  };
  const [ghost, setGhost] = React.useState<{ x: number; y: number } | null>(null);
  const justDragged = React.useRef(false);
  const gridRef = React.useRef<HTMLDivElement>(null);
  const headingId = React.useId();

  const days = React.useMemo(() => weekDays(anchorDate, settings.weekStartsOn, zone), [anchorDate, settings.weekStartsOn, zone]);
  const keys = days.map((d) => dayKey(d, zone));
  const todayKey = now ? dayKey(now, zone) : "";
  const conflicts = React.useMemo(() => shiftConflicts(list, minRestHours * 60), [list, minRestHours]);
  const roleById = React.useMemo(() => new Map(roles.map((r) => [r.id, r])), [roles]);
  const weekShifts = list.filter((s) => keys.includes(s.date));
  const longDay = (key: string) => fmt(fromDayKey(key, zone), locale, zone, { weekday: "long", day: "numeric", month: "long" });
  const nameOf = (id: string) => employees.find((e) => e.id === id)?.name ?? "";
  const timeText = (s: Pick<Shift, "start" | "end">) => `${minutesLabel(s.start, locale)} – ${minutesLabel(s.end, locale)}${s.end <= s.start ? " (+1)" : ""}`;

  const conflictText = (s: Shift) =>
    (conflicts.get(s.id) ?? []).map((c) =>
      c.kind === "overlap"
        ? fr
          ? "Chevauchement"
          : "Overlap"
        : fr
          ? `Repos ${formatDuration(c.restMinutes ?? 0, locale)}`
          : `Rest ${formatDuration(c.restMinutes ?? 0, locale)}`,
    );

  const cellEl = (row: number, col: number) => gridRef.current?.querySelector<HTMLElement>(`[data-cell="${row}-${col}"]`) ?? null;
  const focusCell = (row: number, col: number) => {
    const r = Math.max(0, Math.min(employees.length - 1, row));
    const c = Math.max(0, Math.min(6, col));
    setFocus({ row: r, col: c });
    requestAnimationFrame(() => cellEl(r, c)?.focus());
  };

  const commit = (next: Shift[], message: string) => {
    setList(next);
    announce(message);
  };

  const describe = (s: Shift) => `${nameOf(s.employeeId)}, ${longDay(s.date)}, ${timeText(s)}`;

  const move = (s: Shift, employeeId: string, date: string, copy = false) => {
    if (s.employeeId === employeeId && s.date === date && !copy) return;
    const moved = { ...s, employeeId, date, id: copy ? newShiftId() : s.id };
    commit(
      copy ? [...list, moved] : list.map((x) => (x.id === s.id ? moved : x)),
      fr ? `${copy ? "Service copié" : "Service déplacé"} : ${describe(moved)}.` : `${copy ? "Shift copied" : "Shift moved"}: ${describe(moved)}.`,
    );
  };

  const openNew = (row: number, col: number, anchor: HTMLElement) => {
    if (readOnly) return;
    const emp = employees[row];
    setEditor({ anchor, isNew: true, shift: { id: newShiftId(), employeeId: emp.id, date: keys[col], start: 540, end: 1020, roleId: emp.roleId ?? roles[0]?.id } });
  };

  const onCellKey = (e: React.KeyboardEvent, row: number, col: number) => {
    const k = e.key;
    const moves: Record<string, [number, number]> = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] };
    if (moves[k] && !e.altKey) {
      e.preventDefault();
      focusCell(row + moves[k][0], col + moves[k][1]);
    } else if (k === "Home") {
      e.preventDefault();
      focusCell(e.ctrlKey ? 0 : row, 0);
    } else if (k === "End") {
      e.preventDefault();
      focusCell(e.ctrlKey ? employees.length - 1 : row, 6);
    } else if ((k === "Enter" || k === "n" || k === "N") && e.target === e.currentTarget) {
      e.preventDefault();
      openNew(row, col, e.currentTarget as HTMLElement);
    }
  };

  const onShiftKey = (e: React.KeyboardEvent, s: Shift, row: number, col: number) => {
    if (readOnly) return;
    if (e.key === "Delete" || e.key === "Backspace") {
      e.preventDefault();
      e.stopPropagation();
      commit(
        list.filter((x) => x.id !== s.id),
        fr ? `Service supprimé : ${describe(s)}.` : `Shift deleted: ${describe(s)}.`,
      );
      focusCell(row, col);
    } else if (e.altKey && e.key.startsWith("Arrow")) {
      e.preventDefault();
      e.stopPropagation();
      const dr = e.key === "ArrowUp" ? -1 : e.key === "ArrowDown" ? 1 : 0;
      const dc = e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0;
      const r = row + dr;
      if (r < 0 || r >= employees.length) return;
      // Moving past the week's edge carries the shift into the next or previous week.
      const date = addDaysToKey(s.date, dc);
      move(s, employees[r].id, date);
      const c = keys.indexOf(date);
      if (c >= 0) {
        setFocus({ row: r, col: c });
        requestAnimationFrame(() => gridRef.current?.querySelector<HTMLElement>(`[data-shift="${s.id}"]`)?.focus());
      } else focusCell(row, col);
    } else if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      cellEl(row, col)?.focus();
    }
  };

  /* Pointer drag: works with mouse, pen and touch. */
  const onShiftPointerDown = (e: React.PointerEvent<HTMLElement>, s: Shift) => {
    if (readOnly || e.button !== 0) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    setDrag({ id: s.id, pointerId: e.pointerId, x: e.clientX, y: e.clientY, moved: false, target: null, copy: e.altKey });
  };
  const onShiftPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const drag = dragRef.current;
    if (!drag || e.pointerId !== drag.pointerId) return;
    const moved = drag.moved || Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 4;
    if (!moved) return;
    const el = document.elementFromPoint?.(e.clientX, e.clientY)?.closest<HTMLElement>("[data-drop]");
    const target = el ? { employeeId: el.dataset.employee!, date: el.dataset.date! } : null;
    setDrag({ ...drag, moved, target, copy: e.altKey });
    setGhost({ x: e.clientX, y: e.clientY });
  };
  const onShiftPointerUp = (e: React.PointerEvent<HTMLElement>) => {
    const drag = dragRef.current;
    if (!drag || e.pointerId !== drag.pointerId) return;
    const s = list.find((x) => x.id === drag.id);
    if (drag.moved) {
      justDragged.current = true;
      setTimeout(() => (justDragged.current = false), 0);
      if (s && drag.target) move(s, drag.target.employeeId, drag.target.date, drag.copy);
    }
    setDrag(null);
    setGhost(null);
  };

  const copyPrevious = () => {
    const added = copyWeek(list, addDaysToKey(keys[0], -7), keys[0]);
    if (!added.length) {
      announce(fr ? "Rien à copier depuis la semaine précédente." : "Nothing to copy from the previous week.");
      return;
    }
    commit([...list, ...added], fr ? `${added.length} service${added.length > 1 ? "s" : ""} copié${added.length > 1 ? "s" : ""} depuis la semaine précédente.` : `${added.length} shift${added.length > 1 ? "s" : ""} copied from the previous week.`);
  };

  if (!zone) return <div aria-busy="true" className={cn("h-[520px] rounded-xl bg-surface-1", className)} />;

  const dragged = drag?.moved ? list.find((s) => s.id === drag.id) : undefined;
  const totalWeek = weekShifts.reduce((m, s) => m + shiftMinutes(s), 0);
  const conflictCount = weekShifts.filter((s) => conflicts.has(s.id)).length;
  const cols = "grid-cols-[minmax(156px,1.25fr)_repeat(7,minmax(112px,1fr))_minmax(104px,0.9fr)]";

  return (
    <section aria-labelledby={headingId} className={cn("@container overflow-hidden rounded-xl bg-surface-1 text-foreground", className)}>
      {region}
      <header className="flex flex-wrap items-center gap-x-4 gap-y-3 p-5 pb-4">
        {illustration && (
          <div aria-hidden="true" className="hidden h-14 w-16 shrink-0 @[40rem]:block [&_svg]:size-full">
            {illustration}
          </div>
        )}
        <div className="grid min-w-0 flex-1 gap-0.5">
          <h2 id={headingId} className="text-base font-semibold tracking-[-0.01em]">
            {title ?? (fr ? "Planning de l'équipe" : "Team roster")}
          </h2>
          <p className="text-[13px] text-muted-foreground tabular-nums">
            {formatWeekRange(days[0], days[6], locale, zone)} · {formatDuration(totalWeek, locale)}
            {conflictCount > 0 && (
              <span className="text-destructive">
                {" "}
                · {fr ? `${conflictCount} service${conflictCount > 1 ? "s" : ""} en conflit` : `${conflictCount} shift${conflictCount > 1 ? "s" : ""} in conflict`}
              </span>
            )}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1">
          <ToolbarButton onClick={() => setAnchorDate(new Date())} className="bg-surface-2 hover:bg-surface-3">
            {fr ? "Cette semaine" : "This week"}
          </ToolbarButton>
          <IconButton label={fr ? "Semaine précédente" : "Previous week"} onClick={() => setAnchorDate(stepDate(anchorDate, "week", -1, zone))}>
            {Icons.left()}
          </IconButton>
          <IconButton label={fr ? "Semaine suivante" : "Next week"} onClick={() => setAnchorDate(stepDate(anchorDate, "week", 1, zone))}>
            {Icons.right()}
          </IconButton>
          {!readOnly && (
            <ToolbarButton onClick={copyPrevious} className="bg-surface-2 hover:bg-surface-3">
              {fr ? "Copier la semaine précédente" : "Copy previous week"}
            </ToolbarButton>
          )}
        </div>
      </header>

      <ul aria-label={fr ? "Rôles" : "Roles"} className="flex flex-wrap gap-x-4 gap-y-1 px-5 pb-3 text-[12px] text-muted-foreground">
        {roles.map((r) => (
          <li key={r.id} className="flex items-center gap-1.5">
            <span aria-hidden="true" className="size-2.5 rounded-[3px]" style={{ background: roleColor(r) }} />
            {r.label}
          </li>
        ))}
      </ul>

      <div className="overflow-x-auto [scrollbar-width:thin]">
        <div
          ref={gridRef}
          role="grid"
          aria-labelledby={headingId}
          aria-describedby={`${headingId}-hint`}
          aria-rowcount={employees.length + 2}
          className="min-w-[1060px] text-[13px]"
        >
          <p id={`${headingId}-hint`} className="sr-only">
            {fr
              ? "Flèches pour changer de case, Entrée ou N pour ajouter un service. Tab atteint les services de la case : Entrée modifie, Suppr supprime, Alt + flèches déplace."
              : "Arrow keys change cell, Enter or N adds a shift. Tab reaches the cell's shifts: Enter edits, Delete removes, Alt + arrow keys move it."}
          </p>
          <div role="row" className={cn("grid bg-surface-2/70", cols)}>
            <div role="columnheader" className="sticky left-0 z-10 bg-surface-2 px-4 py-2.5 text-[12px] font-medium text-muted-foreground">
              {fr ? "Équipe" : "Team"}
            </div>
            {days.map((d, i) => {
              const today = keys[i] === todayKey;
              return (
                <div key={keys[i]} role="columnheader" aria-label={longDay(keys[i])} className="flex items-baseline gap-1.5 px-2.5 py-2.5">
                  <span className="text-[12px] font-medium text-muted-foreground uppercase">{fmt(d, locale, zone, { weekday: "short" }).replace(".", "")}</span>
                  <span className={cn("grid h-6 min-w-6 place-items-center rounded-full px-1 text-[13px] font-semibold tabular-nums", today && "bg-primary text-primary-foreground")}>{fmt(d, locale, zone, { day: "numeric" })}</span>
                </div>
              );
            })}
            <div role="columnheader" className="px-3 py-2.5 text-right text-[12px] font-medium text-muted-foreground">
              {fr ? "Total" : "Total"}
            </div>
          </div>

          {employees.map((emp, row) => {
            const mine = weekShifts.filter((s) => s.employeeId === emp.id);
            const minutes = mine.reduce((m, s) => m + shiftMinutes(s), 0);
            const over = minutes - emp.contractHours * 60;
            return (
              <div key={emp.id} role="row" className={cn("grid shadow-[inset_0_1px_0_var(--border)]", cols)}>
                <div role="rowheader" className="sticky left-0 z-10 grid content-center gap-0.5 bg-surface-1 px-4 py-2.5">
                  <span className="truncate font-medium">{emp.name}</span>
                  <span className="truncate text-[12px] text-muted-foreground">
                    {emp.title ?? roleById.get(emp.roleId ?? "")?.label ?? ""}
                    {emp.title || emp.roleId ? " · " : ""}
                    {fr ? `${emp.contractHours} h / sem.` : `${emp.contractHours} h / wk`}
                  </span>
                </div>
                {keys.map((key, col) => {
                  const cellShifts = mine.filter((s) => s.date === key).sort((a, b) => a.start - b.start);
                  const active = focus.row === row && focus.col === col;
                  const isTarget = drag?.moved && drag.target?.employeeId === emp.id && drag.target.date === key;
                  return (
                    <div
                      key={key}
                      role="gridcell"
                      data-cell={`${row}-${col}`}
                      data-drop=""
                      data-employee={emp.id}
                      data-date={key}
                      tabIndex={active ? 0 : -1}
                      onFocus={(e) => e.target === e.currentTarget && setFocus({ row, col })}
                      onKeyDown={(e) => onCellKey(e, row, col)}
                      onDoubleClick={(e) => e.target === e.currentTarget && openNew(row, col, e.currentTarget)}
                      className={cn(
                        "group/cell relative grid min-h-[68px] content-start gap-1 p-1.5 outline-none shadow-[inset_1px_0_0_var(--border)] transition-colors duration-100 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset motion-reduce:transition-none",
                        key === todayKey && "bg-[color-mix(in_srgb,var(--primary)_4%,transparent)]",
                        isTarget && "bg-[color-mix(in_srgb,var(--primary)_12%,transparent)] ring-2 ring-primary/50 ring-inset",
                      )}
                    >
                      <span className="sr-only">{`${emp.name}, ${longDay(key)}${cellShifts.length ? "" : fr ? ", aucun service" : ", no shift"}`}</span>
                      {cellShifts.map((s) => {
                        const role = roleById.get(s.roleId ?? "");
                        const issues = conflictText(s);
                        const dimmed = drag?.moved && drag.id === s.id && !drag.copy;
                        return (
                          <button
                            key={s.id}
                            type="button"
                            data-shift={s.id}
                            tabIndex={active ? 0 : -1}
                            onFocus={() => setFocus({ row, col })}
                            onKeyDown={(e) => onShiftKey(e, s, row, col)}
                            onPointerDown={(e) => onShiftPointerDown(e, s)}
                            onPointerMove={onShiftPointerMove}
                            onPointerUp={onShiftPointerUp}
                            onPointerCancel={() => {
                              setDrag(null);
                              setGhost(null);
                            }}
                            onClick={(e) => {
                              if (justDragged.current || readOnly) return;
                              setEditor({ anchor: e.currentTarget, shift: s, isNew: false });
                            }}
                            style={eventStyle(roleColor(role))}
                            className={cn(
                              "grid w-full cursor-pointer touch-none gap-0.5 rounded-md px-2 py-1.5 text-left transition-[background-color,opacity] duration-100 motion-reduce:transition-none",
                              EVENT_TINT,
                              FOCUS_RING,
                              dimmed && "opacity-40",
                              issues.length && "ring-1 ring-destructive/60 ring-inset",
                            )}
                          >
                            <span className="text-[12px] leading-tight font-semibold tabular-nums">{timeText(s)}</span>
                            {role && <span className="truncate text-[11px] leading-tight opacity-85"><span className="sr-only">, </span>{role.label}</span>}
                            {issues.length > 0 && <span className="text-[11px] leading-tight font-medium text-destructive"><span className="sr-only">. </span>{issues.join(" · ")}</span>}
                            <span className="sr-only">{`, ${formatDuration(shiftMinutes(s), locale)}${s.note ? `. ${s.note}` : ""}`}</span>
                          </button>
                        );
                      })}
                      {!readOnly && (
                        <button
                          type="button"
                          tabIndex={-1}
                          aria-hidden="true"
                          onClick={(e) => openNew(row, col, e.currentTarget.parentElement as HTMLElement)}
                          className="hidden h-7 w-full cursor-pointer items-center justify-center rounded-md text-muted-foreground group-hover/cell:flex hover:bg-accent hover:text-foreground [@media(hover:none)]:flex"
                        >
                          {Icons.plus("size-3.5")}
                        </button>
                      )}
                    </div>
                  );
                })}
                <div role="gridcell" className="grid content-center justify-items-end gap-0.5 px-3 py-2.5 text-right tabular-nums shadow-[inset_1px_0_0_var(--border)]">
                  <span className="font-semibold">
                    {formatDuration(minutes, locale)}
                    <span className="font-normal text-muted-foreground"> / {emp.contractHours} h</span>
                  </span>
                  {over > 0 ? (
                    <span className="text-[12px] font-medium text-destructive">{fr ? `+${formatDuration(over, locale)} au-delà` : `+${formatDuration(over, locale)} over`}</span>
                  ) : over < 0 ? (
                    <span className="text-[12px] text-muted-foreground">{fr ? `${formatDuration(-over, locale)} à placer` : `${formatDuration(-over, locale)} left`}</span>
                  ) : (
                    <span className="text-[12px] text-muted-foreground">{fr ? "Contrat atteint" : "On contract"}</span>
                  )}
                </div>
              </div>
            );
          })}

          <div role="row" className={cn("grid bg-surface-2/70 shadow-[inset_0_1px_0_var(--border)]", cols)}>
            <div role="rowheader" className="sticky left-0 z-10 grid content-center bg-surface-2 px-4 py-2.5 text-[12px] font-medium text-muted-foreground">
              {fr ? "Couverture" : "Coverage"}
            </div>
            {keys.map((key) => {
              const day = weekShifts.filter((s) => s.date === key);
              const people = new Set(day.map((s) => s.employeeId)).size;
              const short = minStaffPerDay != null && people < minStaffPerDay;
              const perRole = roles.map((r) => [r, day.filter((s) => s.roleId === r.id).length] as const).filter(([, n]) => n > 0);
              return (
                <div key={key} role="gridcell" className="grid content-start gap-0.5 px-2.5 py-2 text-[12px] tabular-nums shadow-[inset_1px_0_0_var(--border)]">
                  <span className="font-semibold">
                    {fr ? `${people} pers.` : `${people} ${people === 1 ? "person" : "people"}`} · {formatDuration(day.reduce((m, s) => m + shiftMinutes(s), 0), locale)}
                  </span>
                  {perRole.length > 0 && <span className="text-muted-foreground">{perRole.map(([r, n]) => `${n} ${r.label.toLowerCase()}`).join(", ")}</span>}
                  {short && <span className="font-medium text-destructive">{fr ? `Sous-effectif (min. ${minStaffPerDay})` : `Understaffed (min. ${minStaffPerDay})`}</span>}
                </div>
              );
            })}
            <div role="gridcell" className="grid content-center justify-items-end px-3 py-2 text-[12px] font-semibold tabular-nums shadow-[inset_1px_0_0_var(--border)]">
              {formatDuration(totalWeek, locale)}
            </div>
          </div>
        </div>
      </div>

      {employees.length === 0 && <p className="p-8 text-center text-[13px] text-muted-foreground">{fr ? "Ajoute des personnes pour commencer le planning." : "Add people to start the roster."}</p>}

      {dragged && ghost && (
        <div
          aria-hidden="true"
          style={{ ...eventStyle(roleColor(roleById.get(dragged.roleId ?? ""))), left: ghost.x + 10, top: ghost.y + 10 }}
          className={cn("pointer-events-none fixed z-50 rounded-md px-2 py-1 text-[12px] font-semibold tabular-nums shadow-lg ring-1 ring-border", EVENT_TINT)}
        >
          {timeText(dragged)}
          {drag?.copy ? (fr ? " · copie" : " · copy") : ""}
        </div>
      )}

      <ShiftEditor
        editor={editor}
        employees={employees}
        roles={roles}
        keys={keys}
        locale={locale}
        zone={zone}
        conflictsOf={(draft) => shiftConflicts([...list.filter((s) => s.id !== draft.id), draft], minRestHours * 60).get(draft.id) ?? []}
        onClose={() => setEditor(null)}
        onSave={(s, isNew) => {
          commit(isNew ? [...list, s] : list.map((x) => (x.id === s.id ? s : x)), fr ? `${isNew ? "Service ajouté" : "Service modifié"} : ${describe(s)}.` : `${isNew ? "Shift added" : "Shift updated"}: ${describe(s)}.`);
          setEditor(null);
        }}
        onDelete={(s) => {
          commit(
            list.filter((x) => x.id !== s.id),
            fr ? `Service supprimé : ${describe(s)}.` : `Shift deleted: ${describe(s)}.`,
          );
          setEditor(null);
        }}
        returnFocus={() => cellEl(focus.row, focus.col)}
      />
    </section>
  );
}

function ShiftEditor({
  editor,
  employees,
  roles,
  keys,
  locale,
  zone,
  conflictsOf,
  onClose,
  onSave,
  onDelete,
  returnFocus,
}: {
  editor: Editor | null;
  employees: Employee[];
  roles: ShiftRole[];
  keys: string[];
  locale: CalendarLocale;
  zone: string;
  conflictsOf: (draft: Shift) => ShiftConflict[];
  onClose: () => void;
  onSave: (shift: Shift, isNew: boolean) => void;
  onDelete: (shift: Shift) => void;
  returnFocus: () => HTMLElement | null;
}) {
  const fr = locale === "fr";
  const [draft, setDraft] = React.useState<Shift | null>(null);
  const [lastEditor, setLastEditor] = React.useState<Editor | null>(null);
  if (editor !== lastEditor) {
    setLastEditor(editor);
    setDraft(editor ? { ...editor.shift } : null);
  }
  const titleId = React.useId();
  const roleName = React.useId();
  const dayOptions = draft && !keys.includes(draft.date) ? [draft.date, ...keys] : keys;
  const same = draft ? draft.start === draft.end : false;
  const issues = draft && !same ? conflictsOf(draft) : [];

  return (
    <Popover.Root open={Boolean(editor)} onOpenChange={(o) => !o && onClose()}>
      <Popover.Portal>
        <Popover.Positioner anchor={editor?.anchor} side="bottom" align="start" sideOffset={6} collisionPadding={8} className="z-50">
          <Popover.Popup
            aria-labelledby={titleId}
            finalFocus={() => returnFocus()}
            className="w-[min(20rem,calc(100vw-16px))] origin-(--transform-origin) rounded-xl bg-popover p-4 text-popover-foreground ring-1 ring-border outline-none transition-[opacity,scale] duration-150 data-ending-style:scale-[0.97] data-ending-style:opacity-0 data-starting-style:scale-[0.97] data-starting-style:opacity-0 motion-reduce:transition-none"
          >
            {draft && editor && (
              <form
                noValidate
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!same) onSave(draft, editor.isNew);
                }}
                className="grid gap-3"
              >
                <h3 id={titleId} className="text-[14px] font-semibold">
                  {editor.isNew ? (fr ? "Nouveau service" : "New shift") : fr ? "Modifier le service" : "Edit shift"}
                </h3>
                <label className="grid gap-1 text-[12px] font-medium text-muted-foreground">
                  {fr ? "Personne" : "Person"}
                  <select value={draft.employeeId} onChange={(e) => setDraft({ ...draft, employeeId: e.target.value })} className={cn(FIELD, "h-9 cursor-pointer px-2.5 [color-scheme:light] dark:[color-scheme:dark]")}>
                    {employees.map((e) => (
                      <option key={e.id} value={e.id}>
                        {e.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="grid gap-1 text-[12px] font-medium text-muted-foreground">
                  {fr ? "Jour" : "Day"}
                  <select value={draft.date} onChange={(e) => setDraft({ ...draft, date: e.target.value })} className={cn(FIELD, "h-9 cursor-pointer px-2.5 [color-scheme:light] dark:[color-scheme:dark]")}>
                    {dayOptions.map((k) => (
                      <option key={k} value={k}>
                        {fmt(fromDayKey(k, zone), locale, zone, { weekday: "long", day: "numeric", month: "long" })}
                      </option>
                    ))}
                  </select>
                </label>
                <div className="flex items-end gap-2">
                  <div className="grid gap-1 text-[12px] font-medium text-muted-foreground">
                    <span aria-hidden="true">{fr ? "Début" : "Start"}</span>
                    <TimeSelect value={draft.start} onChange={(m) => setDraft({ ...draft, start: m })} label={fr ? "Début" : "Start"} locale={locale} to={1425} invalid={same} />
                  </div>
                  <div className="grid gap-1 text-[12px] font-medium text-muted-foreground">
                    <span aria-hidden="true">{fr ? "Fin" : "End"}</span>
                    <TimeSelect value={draft.end} onChange={(m) => setDraft({ ...draft, end: m })} label={fr ? "Fin" : "End"} locale={locale} to={1425} invalid={same} />
                  </div>
                  <span className="pb-2 text-[12px] text-muted-foreground tabular-nums">{same ? "" : formatDuration(shiftMinutes(draft), locale)}</span>
                </div>
                <div aria-live="polite" className="grid gap-0.5 text-[12px]">
                  {same && <p className="text-destructive">{fr ? "La fin doit différer du début." : "The end must differ from the start."}</p>}
                  {!same && draft.end < draft.start && <p className="text-muted-foreground">{fr ? "Se termine le lendemain." : "Ends the next day."}</p>}
                  {issues.map((c, i) => (
                    <p key={i} className="text-destructive">
                      {c.kind === "overlap"
                        ? fr
                          ? "Chevauche un autre service de cette personne."
                          : "Overlaps another shift of this person."
                        : fr
                          ? `Repos de ${formatDuration(c.restMinutes ?? 0, locale)} seulement avec un autre service.`
                          : `Only ${formatDuration(c.restMinutes ?? 0, locale)} of rest next to another shift.`}
                    </p>
                  ))}
                </div>
                {roles.length > 0 && (
                  <fieldset className="grid gap-1">
                    <legend className="mb-1 text-[12px] font-medium text-muted-foreground">{fr ? "Rôle" : "Role"}</legend>
                    <div className="flex flex-wrap gap-1">
                      {roles.map((r) => (
                        <label key={r.id} className="flex h-7 cursor-pointer items-center gap-1.5 rounded-md bg-surface-2 px-2 text-[12px] has-checked:bg-foreground has-checked:text-background has-focus-visible:ring-2 has-focus-visible:ring-ring">
                          <input type="radio" name={roleName} checked={draft.roleId === r.id} onChange={() => setDraft({ ...draft, roleId: r.id })} className="sr-only" />
                          <span aria-hidden="true" className="size-2 rounded-[2px]" style={{ background: roleColor(r) }} />
                          {r.label}
                        </label>
                      ))}
                    </div>
                  </fieldset>
                )}
                <label className="grid gap-1 text-[12px] font-medium text-muted-foreground">
                  {fr ? "Note (facultatif)" : "Note (optional)"}
                  <input value={draft.note ?? ""} onChange={(e) => setDraft({ ...draft, note: e.target.value || undefined })} className={cn(FIELD, "h-9 px-2.5")} />
                </label>
                <div className="flex items-center justify-between gap-2 pt-1">
                  {!editor.isNew ? (
                    <ToolbarButton onClick={() => onDelete(draft)} className="-ml-2 text-destructive hover:bg-[color-mix(in_srgb,var(--destructive)_10%,transparent)]">
                      {Icons.trash()}
                      {fr ? "Supprimer" : "Delete"}
                    </ToolbarButton>
                  ) : (
                    <span />
                  )}
                  <div className="flex gap-1.5">
                    <ToolbarButton onClick={onClose}>{fr ? "Annuler" : "Cancel"}</ToolbarButton>
                    <button type="submit" disabled={same} className={cn("h-8 cursor-pointer rounded-md bg-primary px-3.5 text-[13px] font-medium text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50", FOCUS_RING)}>
                      {fr ? "Enregistrer" : "Save"}
                    </button>
                  </div>
                </div>
              </form>
            )}
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}

/** The seven day keys of the week holding `date` (handy to build demo data). */
export function weekKeys(date: Date, weekStartsOn: WeekDay, zone?: string): string[] {
  return weekDays(date, weekStartsOn, zone).map((d) => dayKey(d, zone));
}
