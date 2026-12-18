/*
 * Shared pieces of the Dahomey calendar: state hooks (controlled or not), the clock, event
 * colours, the toolbar buttons, the live region and the icons.
 */
"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import {
  type CalendarEvent,
  type CalendarLocale,
  type EventColor,
  type Occurrence,
  type WeekDay,
  localTimeZone,
  newEventId,
  weekStartFor,
} from "./calendar-core";

/* ---------------------------------------------------------------- state */

/**
 * A value that is controlled when `value` is given, and kept inside otherwise. `onChange`
 * fires either way.
 */
export function useControllableState<T>(value: T | undefined, defaultValue: T | (() => T), onChange?: (value: T) => void) {
  const [inner, setInner] = React.useState<T>(defaultValue);
  const controlled = value !== undefined;
  const current = controlled ? value : inner;
  const set = React.useCallback(
    (next: T | ((prev: T) => T)) => {
      const resolved = typeof next === "function" ? (next as (prev: T) => T)(current) : next;
      if (Object.is(resolved, current)) return;
      if (!controlled) setInner(resolved);
      onChange?.(resolved);
    },
    [controlled, current, onChange],
  );
  return [current, set] as const;
}

/** Props every calendar view shares. */
export type CalendarBaseProps = {
  /** `fr` (default: weeks start on Monday, 24-hour clock) or `en`. */
  locale?: CalendarLocale;
  /** IANA zone the calendar is shown in. Default: the browser's zone. */
  timeZone?: string;
  /** Overrides the locale's first day of the week (0 = Sunday). */
  weekStartsOn?: WeekDay;
};

export type EventsStateProps = {
  /** Controlled events. */
  events?: CalendarEvent[];
  /** Initial events when uncontrolled. */
  defaultEvents?: CalendarEvent[];
  /** Fires with the whole new list after a create, move, resize, edit or delete. */
  onEventsChange?: (events: CalendarEvent[]) => void;
};

/** The events list, controlled or not, with helpers to add, replace and remove one. */
export function useEventsState({ events, defaultEvents, onEventsChange }: EventsStateProps) {
  const [list, setList] = useControllableState<CalendarEvent[]>(events, defaultEvents ?? [], onEventsChange);
  const upsert = React.useCallback(
    (event: CalendarEvent) =>
      setList((prev) => (prev.some((e) => e.id === event.id) ? prev.map((e) => (e.id === event.id ? event : e)) : [...prev, event])),
    [setList],
  );
  const remove = React.useCallback((id: string) => setList((prev) => prev.filter((e) => e.id !== id)), [setList]);
  return { events: list, setEvents: setList, upsert, remove };
}

const noSubscribe = () => () => {};

/** The browser's zone after hydration; undefined on the server and during hydration. */
export function useBrowserZone(): string | undefined {
  return React.useSyncExternalStore(noSubscribe, localTimeZone, () => undefined);
}

/** Resolves locale, zone and week start. The zone is read after mount to keep SSR stable. */
export function useCalendarSettings({ locale = "fr", timeZone, weekStartsOn }: CalendarBaseProps) {
  const browserZone = useBrowserZone();
  return { locale, zone: timeZone ?? browserZone, weekStartsOn: weekStartsOn ?? weekStartFor(locale) };
}

/* One shared clock for every calendar on the page, ticking every 30 seconds. */
const clock = {
  now: null as Date | null,
  listeners: new Set<() => void>(),
  timer: 0 as ReturnType<typeof setInterval> | 0,
};
function subscribeClock(listener: () => void) {
  clock.listeners.add(listener);
  // Refresh when the cached time is stale in either direction (the system clock can also move back).
  if (!clock.now || Math.abs(Date.now() - clock.now.getTime()) > 30_000) clock.now = new Date();
  if (!clock.timer)
    clock.timer = setInterval(() => {
      clock.now = new Date();
      clock.listeners.forEach((l) => l());
    }, 30_000);
  return () => {
    clock.listeners.delete(listener);
    if (!clock.listeners.size && clock.timer) {
      clearInterval(clock.timer);
      clock.timer = 0;
    }
  };
}
const clockSnapshot = () => clock.now ?? (clock.now = new Date());

/** The current time, refreshed every 30 seconds. Null on the server and during hydration. */
export function useNow(_everyMs?: number): Date | null {
  void _everyMs;
  return React.useSyncExternalStore(subscribeClock, clockSnapshot, () => null);
}

/** A polite live region and a function to speak into it. */
export function useAnnouncer() {
  const [message, setMessage] = React.useState("");
  const announce = React.useCallback((text: string) => {
    setMessage("");
    window.setTimeout(() => setMessage(text), 30);
  }, []);
  const region = (
    <div aria-live="polite" role="status" className="sr-only">
      {message}
    </div>
  );
  return { announce, region };
}

/** Width of an element, followed with a ResizeObserver. */
export function useWidth<T extends HTMLElement>(): [React.RefObject<T | null>, number] {
  const ref = React.useRef<T>(null);
  const [width, setWidth] = React.useState(0);
  React.useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    setWidth(el.getBoundingClientRect().width);
    const ro = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, width];
}

/** A new event from a dragged or picked time. */
export function draftEvent(range: { start: Date; end: Date; allDay?: boolean }, title: string): CalendarEvent {
  return { id: newEventId(), title, start: range.start, end: range.end, allDay: range.allDay, color: "primary" };
}

/** The series an occurrence came from, moved by the same amount as the occurrence. */
export function shiftSeries(occurrence: Occurrence, start: Date, end: Date): CalendarEvent {
  const source = occurrence.source;
  const dStart = start.getTime() - occurrence.start.getTime();
  const dEnd = end.getTime() - occurrence.end.getTime();
  return { ...source, start: new Date(source.start.getTime() + dStart), end: new Date(source.end.getTime() + dEnd) };
}

/* -------------------------------------------------------------- colours */

/** The CSS colour of an event colour name. */
export function eventColorValue(color: EventColor | undefined): string {
  switch (color ?? "primary") {
    case "primary":
      return "var(--primary)";
    case "brand-2":
      return "var(--brand-2, var(--primary))";
    case "brand-3":
      return "var(--brand-3, var(--primary))";
    case "neutral":
      return "var(--muted-foreground)";
    default:
      return color as string;
  }
}

/** Sets `--ev` on an element: event classes read it. */
export const eventStyle = (color: EventColor | undefined): React.CSSProperties => ({ "--ev": eventColorValue(color) }) as React.CSSProperties;

/** A tinted chip: the colour at low strength on the surface, text lifted toward the foreground. */
export const EVENT_TINT =
  "bg-[color-mix(in_srgb,var(--ev)_17%,var(--surface-1,var(--background)))] text-[color-mix(in_srgb,var(--ev)_52%,var(--foreground))] hover:bg-[color-mix(in_srgb,var(--ev)_24%,var(--surface-1,var(--background)))]";

/** The solid version, for a selected or dragged event. */
export const EVENT_SOLID = "bg-[var(--ev)] text-[color:var(--ev-ink,white)]";

/** Picks white or near-black text for a solid fill (OKLCH lightness), with a white fallback. */
export const EVENT_INK =
  "supports-[color:oklch(from_red_l_c_h)]:[--ev-ink:oklch(from_var(--ev)_clamp(0.12,(0.62_-_l)_*_1000,0.99)_0_0)]";

export const FOCUS_RING = "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background";

/* -------------------------------------------------------------- toolbar */

export function ToolbarButton({ className, ...props }: React.ComponentProps<"button">) {
  return (
    <button
      type="button"
      className={cn(
        "inline-flex h-8 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-md px-3 text-[13px] font-medium whitespace-nowrap text-foreground transition-colors duration-150 select-none hover:bg-accent disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none [&_svg]:size-4 [&_svg]:shrink-0",
        FOCUS_RING,
        className,
      )}
      {...props}
    />
  );
}

export function IconButton({ className, label, ...props }: React.ComponentProps<"button"> & { label: string }) {
  return <ToolbarButton aria-label={label} title={label} className={cn("w-8 px-0 text-muted-foreground hover:text-foreground", className)} {...props} />;
}

/** A segmented control (month / week / day), as a radio group. */
export function Segmented<T extends string>({
  value,
  onChange,
  options,
  label,
  className,
}: {
  value: T;
  onChange: (value: T) => void;
  options: { value: T; label: string; short?: string; hint?: string }[];
  label: string;
  className?: string;
}) {
  const refs = React.useRef<(HTMLButtonElement | null)[]>([]);
  const index = options.findIndex((o) => o.value === value);
  const move = (to: number) => {
    const next = (to + options.length) % options.length;
    onChange(options[next].value);
    refs.current[next]?.focus();
  };
  return (
    <div role="radiogroup" aria-label={label} className={cn("inline-flex h-8 shrink-0 items-center gap-0.5 rounded-md bg-surface-2 p-0.5", className)}>
      {options.map((o, i) => (
        <button
          key={o.value}
          ref={(el) => {
            refs.current[i] = el;
          }}
          type="button"
          role="radio"
          aria-checked={o.value === value}
          tabIndex={o.value === value ? 0 : -1}
          title={o.hint}
          onClick={() => onChange(o.value)}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight" || e.key === "ArrowDown") {
              e.preventDefault();
              move(index + 1);
            }
            if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
              e.preventDefault();
              move(index - 1);
            }
          }}
          className={cn(
            "h-7 cursor-pointer rounded-[5px] px-2.5 text-[13px] font-medium text-muted-foreground transition-colors duration-150 hover:text-foreground aria-checked:bg-surface-1 aria-checked:text-foreground motion-reduce:transition-none dark:aria-checked:bg-surface-3",
            FOCUS_RING,
          )}
        >
          {o.short ? (
            <>
              <span className="@[34rem]:hidden">{o.short}</span>
              <span className="hidden @[34rem]:inline">{o.label}</span>
            </>
          ) : (
            o.label
          )}
        </button>
      ))}
    </div>
  );
}

/* ---------------------------------------------------------------- icons */

const svg = (d: React.ReactNode, className?: string) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.75}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={cn("size-4 shrink-0", className)}
  >
    {d}
  </svg>
);

export const Icons = {
  left: (c?: string) => svg(<path d="m15 6-6 6 6 6" />, c),
  right: (c?: string) => svg(<path d="m9 6 6 6-6 6" />, c),
  down: (c?: string) => svg(<path d="m6 9 6 6 6-6" />, c),
  plus: (c?: string) => svg(<path d="M12 5v14M5 12h14" />, c),
  close: (c?: string) => svg(<path d="M6 6l12 12M18 6 6 18" />, c),
  calendar: (c?: string) =>
    svg(
      <>
        <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" />
        <path d="M3.5 10h17M8 3v4M16 3v4" />
      </>,
      c,
    ),
  clock: (c?: string) =>
    svg(
      <>
        <circle cx="12" cy="12" r="8.5" />
        <path d="M12 7.5V12l3 2" />
      </>,
      c,
    ),
  globe: (c?: string) =>
    svg(
      <>
        <circle cx="12" cy="12" r="8.5" />
        <path d="M3.5 12h17M12 3.5c2.5 2.6 3.6 5.4 3.6 8.5s-1.1 5.9-3.6 8.5c-2.5-2.6-3.6-5.4-3.6-8.5S9.5 6.1 12 3.5z" />
      </>,
      c,
    ),
  pin: (c?: string) =>
    svg(
      <>
        <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z" />
        <circle cx="12" cy="10" r="2.3" />
      </>,
      c,
    ),
  users: (c?: string) =>
    svg(
      <>
        <circle cx="9" cy="8.5" r="3.2" />
        <path d="M3.5 19.5c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5M15.5 5.6a3.2 3.2 0 0 1 0 6M17.5 14.7c1.6.6 2.7 2.2 3 4.8" />
      </>,
      c,
    ),
  repeat: (c?: string) => svg(<path d="M4 11V9a3 3 0 0 1 3-3h12m-3-3 3 3-3 3M20 13v2a3 3 0 0 1-3 3H5m3 3-3-3 3-3" />, c),
  text: (c?: string) => svg(<path d="M4 7h16M4 12h16M4 17h10" />, c),
  trash: (c?: string) => svg(<path d="M4.5 7h15M10 11v6M14 11v6M6.5 7l1 12.5h9l1-12.5M9.5 7V4.5h5V7" />, c),
  video: (c?: string) =>
    svg(
      <>
        <rect x="3" y="6.5" width="12.5" height="11" rx="2.5" />
        <path d="m15.5 10.5 5-3v9l-5-3" />
      </>,
      c,
    ),
  palette: (c?: string) =>
    svg(
      <>
        <path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.2 0 1.8-.8 1.8-1.7 0-1.3-1.1-1.6-1.1-2.7 0-1 .8-1.6 1.8-1.6h2c2.2 0 4-1.6 4-4.2C20.5 6.6 16.7 3.5 12 3.5z" />
        <circle cx="7.8" cy="11.5" r="1" />
        <circle cx="10.5" cy="7.8" r="1" />
        <circle cx="15" cy="8" r="1" />
      </>,
      c,
    ),
  back: (c?: string) => svg(<path d="M19 12H5m6-6-6 6 6 6" />, c),
};

/* -------------------------------------------------------------- rosette */

const LOBES = 8;
function rosettePath(): string {
  const r = (n: number) => Math.round(n * 100) / 100;
  const point = (i: number) => {
    const a = ((i + 0.5) * 2 * Math.PI) / LOBES - Math.PI / 2;
    return `${r(12 + 9.6 * Math.cos(a))} ${r(12 + 9.6 * Math.sin(a))}`;
  };
  let d = `M${point(0)}`;
  for (let i = 1; i <= LOBES; i++) d += `A4 4 0 0 1 ${point(i)}`;
  return `${d}Z`;
}
const ROSETTE = rosettePath();

/** The Dahomey confirmation mark: an eight-lobe rosette in --primary, its check drawn in. */
export function Rosette({ size = 40, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className={cn("dh-cal-rosette shrink-0 overflow-visible", className)}>
      <style>{`.dh-cal-rosette{animation:dh-cal-ros .5s cubic-bezier(.2,1.4,.4,1) both}.dh-cal-rosette path+path{stroke-dasharray:1;stroke-dashoffset:1;animation:dh-cal-chk .35s ease-out .25s forwards}@keyframes dh-cal-ros{from{opacity:0;transform:scale(.4) rotate(-50deg)}}@keyframes dh-cal-chk{to{stroke-dashoffset:0}}@media (prefers-reduced-motion:reduce){.dh-cal-rosette,.dh-cal-rosette path+path{animation:none;stroke-dashoffset:0}}`}</style>
      <path d={ROSETTE} fill="var(--primary)" />
      <path d="M7.7 12.4l2.9 2.9 5.7-6.1" pathLength={1} fill="none" stroke="var(--primary-foreground)" strokeWidth={2.3} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** The field surface of Dahomey inputs: a translucent tone, no border, crisp focus ring. */
export const FIELD =
  "w-full min-w-0 rounded-md bg-input/70 text-sm text-foreground transition-[background-color,box-shadow] duration-150 outline-none placeholder:text-muted-foreground hover:bg-input focus-visible:inset-ring-1 focus-visible:inset-ring-ring focus-visible:ring-3 focus-visible:ring-ring/20 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:inset-ring-1 aria-invalid:inset-ring-destructive motion-reduce:transition-none";
