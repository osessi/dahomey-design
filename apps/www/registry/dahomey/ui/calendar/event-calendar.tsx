/*
 * EventCalendar: the whole calendar app. Month, week, day and schedule views, a side panel
 * with a month and the calendars to show, a dialog to create and edit events, and keyboard
 * shortcuts (T today, J/K or N/P next/previous, M W D A views, C create).
 */
"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import {
  type CalendarEvent,
  type EventColor,
  type Occurrence,
  atMinutes,
  dayKey,
  expandEvents,
  formatOffset,
  isSameDay,
  isSameMonth,
  monthGrid,
  nextDays,
  shiftDays,
  skipOccurrence,
  stepDate,
  weekDays,
  zoneOffset,
} from "./calendar-core";
import { CalendarHeader } from "./calendar-header";
import { fmt, formatMonth, formatWeekRange, strings, zoneCity } from "./calendar-i18n";
import { CalendarMonth } from "./calendar-month";
import {
  type CalendarBaseProps,
  type EventsStateProps,
  FOCUS_RING,
  IconButton,
  Icons,
  Segmented,
  eventColorValue,
  useCalendarSettings,
  useControllableState,
  useEventsState,
  useNow,
  useWidth,
} from "./calendar-ui";
import { Agenda } from "./agenda";
import { EventDialog, type EventColorOption } from "./event-dialog";
import { MiniCalendar } from "./mini-calendar";
import type { TimeRangeDraft } from "./time-grid";
import { TimeView } from "./time-view";

export type CalendarView = "month" | "week" | "day" | "agenda";

export type EventCalendarProps = CalendarBaseProps &
  EventsStateProps & {
    view?: CalendarView;
    defaultView?: CalendarView;
    onViewChange?: (view: CalendarView) => void;
    date?: Date;
    defaultDate?: Date;
    onDateChange?: (date: Date) => void;
    /** Named calendars by colour: listed in the side panel, each can be hidden. */
    calendars?: EventColorOption[];
    /** Show the side panel (month and calendars) on wide screens. Default true. */
    sidebar?: boolean;
    /** No create, no edit, no drag. */
    readOnly?: boolean;
    /** Keyboard shortcuts while the calendar has focus or the page has none. Default true. */
    shortcuts?: boolean;
    className?: string;
    /** Height of the views. Default `h-[680px]`. */
    viewClassName?: string;
  };

export function EventCalendar({
  view,
  defaultView = "week",
  onViewChange,
  date,
  defaultDate,
  onDateChange,
  events,
  defaultEvents,
  onEventsChange,
  calendars,
  sidebar = true,
  readOnly,
  shortcuts = true,
  className,
  viewClassName = "h-[680px]",
  ...base
}: EventCalendarProps) {
  const { locale, zone, weekStartsOn } = useCalendarSettings(base);
  const t = strings(locale);
  const fr = locale === "fr";
  const now = useNow(60_000);
  const [current, setCurrent] = useControllableState<Date>(date, () => defaultDate ?? new Date(), onDateChange);
  const [mode, setMode] = useControllableState<CalendarView>(view, defaultView, onViewChange);
  const state = useEventsState({ events, defaultEvents, onEventsChange });
  const [hidden, setHidden] = React.useState<Set<string>>(() => new Set());
  const [dialog, setDialog] = React.useState<{ event: CalendarEvent | null; occurrence: Occurrence | null; draft: TimeRangeDraft | null } | null>(null);
  const [rootRef, width] = useWidth<HTMLDivElement>();
  const wide = width >= 900;
  // A phone has no room for seven columns: the week shows three days from the current one.
  const narrow = width > 0 && width < 640;
  const showSidebar = sidebar && wide;

  const visible = React.useMemo(
    () => (hidden.size ? state.events.filter((e) => !hidden.has(String(e.color ?? "primary"))) : state.events),
    [state.events, hidden],
  );

  // Days with events in the side month, for its dots.
  const marked = React.useMemo(() => {
    const set = new Set<string>();
    if (!zone) return set;
    const grid = monthGrid(current, weekStartsOn, zone);
    for (const o of expandEvents(visible, grid[0][0], shiftDays(grid[grid.length - 1][6], 1, zone), zone)) {
      for (let d = o.start; d < o.end; d = shiftDays(d, 1, zone)) set.add(dayKey(d, zone));
      set.add(dayKey(o.start, zone));
    }
    return set;
  }, [visible, current, weekStartsOn, zone]);

  const unit = mode === "month" ? "month" : mode === "week" && !narrow ? "week" : "day";
  const amount = mode === "agenda" ? 30 : mode === "week" && narrow ? 3 : 1;
  const days = zone ? (mode === "week" && narrow ? nextDays(current, 3, zone) : weekDays(current, weekStartsOn, zone)) : [];
  const title = !zone
    ? ""
    : mode === "month"
      ? formatMonth(current, locale, zone)
      : mode === "week"
        ? formatWeekRange(days[0], days[days.length - 1], locale, zone)
        : mode === "day"
          ? capitalize(fmt(current, locale, zone, { weekday: "long", day: "numeric", month: "long" }))
          : formatMonth(current, locale, zone);
  const showsToday =
    !now || !zone
      ? false
      : mode === "month"
        ? isSameMonth(now, current, zone)
        : mode === "week"
          ? days.some((d) => isSameDay(d, now, zone))
          : isSameDay(now, current, zone);

  const openCreate = (draft?: TimeRangeDraft) => {
    if (readOnly) return;
    const start = draft?.start ?? nextHalfHour(current, now, zone);
    setDialog({ event: null, occurrence: null, draft: draft ?? { start, end: new Date(start.getTime() + 3_600_000) } });
  };
  const openEvent = (occ: Occurrence) => {
    setDialog({ event: occ.source, occurrence: occ, draft: null });
  };

  const views = [
    { value: "month" as const, label: t.month, short: t.month.charAt(0), hint: `${t.month} (M)` },
    { value: "week" as const, label: t.week, short: t.week.charAt(0), hint: `${t.week} (W)` },
    { value: "day" as const, label: t.day, short: t.day.charAt(0), hint: `${t.day} (D)` },
    { value: "agenda" as const, label: t.agenda, short: t.agenda.charAt(0), hint: `${t.agenda} (A)` },
  ];

  // Shortcuts: never while typing or while a dialog is open.
  React.useEffect(() => {
    if (!shortcuts) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || dialog) return;
      const el = document.activeElement as HTMLElement | null;
      if (el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) || el.closest("[role=dialog]"))) return;
      // Only for this calendar: focus inside it, or nowhere in particular.
      if (el && el !== document.body && !rootRef.current?.contains(el)) return;
      const key = e.key.toLowerCase();
      const map: Record<string, () => void> = {
        t: () => setCurrent(new Date()),
        j: () => setCurrent(stepDate(current, unit, amount, zone)),
        n: () => setCurrent(stepDate(current, unit, amount, zone)),
        k: () => setCurrent(stepDate(current, unit, -amount, zone)),
        p: () => setCurrent(stepDate(current, unit, -amount, zone)),
        m: () => setMode("month"),
        w: () => setMode("week"),
        d: () => setMode("day"),
        a: () => setMode("agenda"),
        c: () => openCreate(),
      };
      if (map[key]) {
        e.preventDefault();
        map[key]();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const selectedKey = dialog?.occurrence?.key ?? null;
  const common = {
    locale,
    timeZone: zone,
    weekStartsOn,
    events: visible,
    onEventsChange: undefined,
    header: false,
    readOnly,
    selectedKey,
    onEventClick: (occ: Occurrence) => openEvent(occ),
    onEventCreate: (draft: TimeRangeDraft) => openCreate(draft),
    onEventChange: (event: CalendarEvent) => state.upsert(event),
  };
  const offset = zone ? formatOffset(zoneOffset(current, zone)) : "";

  return (
    <div ref={rootRef} data-view={mode} className={cn("@container flex min-w-0 gap-4", className)}>
      {showSidebar && (
        <aside aria-label={fr ? "Navigation de l'agenda" : "Calendar navigation"} className="grid w-[252px] shrink-0 content-start gap-5">
          {!readOnly && (
            <button
              type="button"
              onClick={() => openCreate()}
              title={`${t.create} (C)`}
              className={cn(
                "inline-flex h-10 w-fit cursor-pointer items-center gap-2 rounded-lg bg-primary pr-4 pl-3 text-sm font-medium text-primary-foreground transition-colors hover:bg-[color-mix(in_oklab,var(--primary),black_12%)]",
                FOCUS_RING,
              )}
            >
              {Icons.plus()}
              {t.create}
            </button>
          )}
          <MiniCalendar
            locale={locale}
            timeZone={zone}
            weekStartsOn={weekStartsOn}
            size="sm"
            value={current}
            onChange={(d) => d && setCurrent(d)}
            month={current}
            onMonthChange={(m) => setCurrent(m)}
            isMarked={(d) => (zone ? marked.has(dayKey(d, zone)) : false)}
          />
          {calendars && calendars.length > 0 && (
            <fieldset className="grid gap-1">
              <legend className="mb-1.5 px-1 text-[11px] font-semibold tracking-[0.05em] text-muted-foreground uppercase">{t.calendars}</legend>
              {calendars.map((c) => {
                const on = !hidden.has(String(c.value));
                return (
                  <label key={String(c.value)} className="flex h-8 cursor-pointer items-center gap-2.5 rounded-md px-1.5 text-[13px] hover:bg-accent">
                    <input
                      type="checkbox"
                      checked={on}
                      onChange={() =>
                        setHidden((prev) => {
                          const next = new Set(prev);
                          if (next.has(String(c.value))) next.delete(String(c.value));
                          else next.add(String(c.value));
                          return next;
                        })
                      }
                      className="peer sr-only"
                    />
                    <span
                      aria-hidden="true"
                      style={{ "--ev": eventColorValue(c.value) } as React.CSSProperties}
                      className="grid size-4 place-items-center rounded-[4px] bg-[var(--ev)] text-white peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-1 peer-focus-visible:ring-offset-background peer-[:not(:checked)]:bg-transparent peer-[:not(:checked)]:inset-ring-2 peer-[:not(:checked)]:inset-ring-[var(--ev)]"
                    >
                      {on && (
                        <svg viewBox="0 0 12 12" className="size-3 fill-none stroke-[color:var(--background)] stroke-2">
                          <path d="m2.5 6.2 2.3 2.3 4.7-5" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      )}
                    </span>
                    {c.label}
                  </label>
                );
              })}
            </fieldset>
          )}
          {zone && (
            <p className="flex items-center gap-2 px-1 text-[12px] text-muted-foreground">
              {Icons.globe("size-3.5")}
              {zoneCity(zone)} · {offset}
            </p>
          )}
        </aside>
      )}

      <div className="grid min-w-0 flex-1 content-start gap-3">
        <CalendarHeader
          title={title}
          locale={locale}
          onToday={() => setCurrent(new Date())}
          onPrevious={() => setCurrent(stepDate(current, unit, -amount, zone))}
          onNext={() => setCurrent(stepDate(current, unit, amount, zone))}
          todayDisabled={showsToday}
        >
          <Segmented label={fr ? "Vue" : "View"} value={mode} onChange={setMode} options={views} />
          {!showSidebar && !readOnly && (
            <IconButton label={t.create} onClick={() => openCreate()} className="bg-primary text-primary-foreground hover:bg-[color-mix(in_oklab,var(--primary),black_12%)] hover:text-primary-foreground">
              {Icons.plus()}
            </IconButton>
          )}
        </CalendarHeader>

        {mode === "month" && (
          <CalendarMonth
            {...common}
            date={current}
            onDateChange={setCurrent}
            gridClassName={viewClassName}
            onDayClick={(d) => {
              setCurrent(d);
              setMode("day");
            }}
          />
        )}
        {(mode === "week" || mode === "day") && (
          <TimeView
            {...common}
            mode={mode === "week" && narrow ? "days" : mode}
            days={3}
            date={current}
            onDateChange={setCurrent}
            gridClassName={viewClassName}
            draft={dialog?.draft && !dialog.event ? dialog.draft : null}
            onDayClick={
              mode === "week"
                ? (d) => {
                    setCurrent(d);
                    setMode("day");
                  }
                : undefined
            }
          />
        )}
        {mode === "agenda" && <Agenda {...common} date={current} onDateChange={setCurrent} days={30} listClassName={cn("max-h-none", viewClassName)} />}
      </div>

      <EventDialog
        locale={locale}
        timeZone={zone}
        weekStartsOn={weekStartsOn}
        open={dialog !== null}
        onOpenChange={(o) => !o && setDialog(null)}
        event={dialog?.event ?? null}
        occurrence={dialog?.occurrence ?? null}
        draft={dialog?.draft ?? null}
        colors={calendars}
        onSave={(event) => state.upsert(event)}
        onDelete={(event, scope, occurrence) => {
          if (scope === "occurrence" && occurrence && event.recurrence) state.upsert(skipOccurrence(event, occurrence, zone));
          else state.remove(event.id);
        }}
      />
    </div>
  );
}

function nextHalfHour(day: Date, now: Date | null, zone?: string): Date {
  // Today: the next half hour. Another day: 09:00 there.
  if (!now || !isSameDay(day, now, zone)) return atMinutes(day, 9 * 60, zone);
  const step = 30 * 60_000;
  return new Date(Math.ceil(now.getTime() / step) * step);
}

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export type { CalendarEvent, EventColor, Occurrence };
