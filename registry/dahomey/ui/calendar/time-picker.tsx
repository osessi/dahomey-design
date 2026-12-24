/*
 * TimePicker: a time field in segments (hours, minutes, and AM/PM on a 12-hour clock), typed
 * or changed with the arrow keys like spin buttons, plus a list of times at a fixed step.
 * The value is a wall-clock `HH:mm` string, controlled or not; min, max and closed ranges
 * are enforced in both the field and the list.
 */
"use client";

import * as React from "react";
import { Popover } from "@base-ui/react/popover";
import { cn } from "@/lib/utils";
import { inZone } from "./calendar-core";
import { type CalendarBaseProps, FOCUS_RING, Icons, useCalendarSettings, useControllableState } from "./calendar-ui";

export type HourCycle = 12 | 24;

export type TimePickerProps = Omit<CalendarBaseProps, "weekStartsOn"> & {
  /** Controlled value, `HH:mm` (24-hour), or null when empty. */
  value?: string | null;
  defaultValue?: string | null;
  /** Fires with a complete, allowed time, or null once the field is emptied. */
  onChange?: (value: string | null) => void;
  /** Minutes between the times of the list. Default 15. */
  step?: number;
  /** Earliest allowed time, `HH:mm`. */
  min?: string;
  /** Latest allowed time, `HH:mm` (inclusive). */
  max?: string;
  /** Closed ranges, `[from, to)` in `HH:mm`: lunch, a meeting already set. */
  disabledRanges?: [string, string][];
  /** 12 or 24-hour clock. Default: the locale's (24 in French, 12 in English). */
  hourCycle?: HourCycle;
  /** Hide the list button and keep only the typed field. */
  hideList?: boolean;
  /** Form field name: the time is posted as `HH:mm`. */
  name?: string;
  disabled?: boolean;
  id?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  className?: string;
};

const TEXT = {
  fr: {
    time: "Heure",
    hours: "Heures",
    minutes: "Minutes",
    period: "Matin ou après-midi",
    pick: "Choisir une heure",
    times: "Heures disponibles",
    outOfRange: (from: string, to: string) => `Choisis une heure entre ${from} et ${to}.`,
    closed: "Cette heure n'est pas disponible.",
    empty: "vide",
  },
  en: {
    time: "Time",
    hours: "Hours",
    minutes: "Minutes",
    period: "AM or PM",
    pick: "Pick a time",
    times: "Available times",
    outOfRange: (from: string, to: string) => `Pick a time between ${from} and ${to}.`,
    closed: "This time is not available.",
    empty: "empty",
  },
} as const;

/* ---------------------------------------------------------------- helpers */

/** `HH:mm` → minutes past midnight, or null when it does not read as a time. */
export function parseTime(value: string | null | undefined): number | null {
  if (!value) return null;
  const m = /^(\d{1,2}):(\d{2})$/.exec(value.trim());
  if (!m) return null;
  const h = Number(m[1]);
  const min = Number(m[2]);
  if (h > 23 || min > 59) return null;
  return h * 60 + min;
}

/** Minutes past midnight → `HH:mm`. */
export function toTimeString(minutes: number): string {
  const m = ((Math.round(minutes) % 1440) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
}

/** `09:30` on a 24-hour clock, `9:30 AM` on a 12-hour one. */
export function formatClock(minutes: number, cycle: HourCycle): string {
  const h = Math.floor(minutes / 60);
  const m = String(minutes % 60).padStart(2, "0");
  if (cycle === 24) return `${String(h).padStart(2, "0")}:${m}`;
  return `${h % 12 || 12}:${m} ${h < 12 ? "AM" : "PM"}`;
}

/** Whether a time is allowed by min, max and the closed ranges. */
export function isTimeAllowed(minutes: number, min?: string, max?: string, disabledRanges: [string, string][] = []): boolean {
  const lo = parseTime(min);
  const hi = parseTime(max);
  if (lo !== null && minutes < lo) return false;
  if (hi !== null && minutes > hi) return false;
  return !disabledRanges.some(([a, b]) => {
    const from = parseTime(a);
    const to = parseTime(b);
    return from !== null && to !== null && minutes >= from && minutes < to;
  });
}

/** The times of the list, from min (or midnight) to max (or 23:59), every `step` minutes. */
export function timeSlots(step = 15, min?: string, max?: string): number[] {
  const s = Math.max(1, Math.floor(step));
  const lo = parseTime(min) ?? 0;
  const hi = parseTime(max) ?? 1439;
  const out: number[] = [];
  for (let m = Math.ceil(lo / s) * s; m <= hi; m += s) out.push(m);
  return out;
}

/* ---------------------------------------------------------------- segments */

type Segment = "hour" | "minute" | "period";
/** Hour as shown (0–23, or 1–12 on a 12-hour clock), minutes, and PM or not. */
type Segs = { h: number | null; m: number | null; pm: boolean | null };

const EMPTY: Segs = { h: null, m: null, pm: null };

function segsOf(value: string | null, cycle: HourCycle): Segs {
  const minutes = parseTime(value);
  if (minutes === null) return EMPTY;
  const h24 = Math.floor(minutes / 60);
  return cycle === 24 ? { h: h24, m: minutes % 60, pm: null } : { h: h24 % 12 || 12, m: minutes % 60, pm: h24 >= 12 };
}

function minutesOf(s: Segs, cycle: HourCycle): number | null {
  if (s.h === null || s.m === null) return null;
  if (cycle === 24) return s.h * 60 + s.m;
  if (s.pm === null) return null;
  return ((s.h % 12) + (s.pm ? 12 : 0)) * 60 + s.m;
}

const wrap = (v: number, lo: number, hi: number) => {
  const span = hi - lo + 1;
  return ((((v - lo) % span) + span) % span) + lo;
};

/* ---------------------------------------------------------------- component */

export function TimePicker({
  value,
  defaultValue,
  onChange,
  step = 15,
  min,
  max,
  disabledRanges,
  hourCycle,
  hideList,
  name,
  disabled,
  id,
  className,
  ...rest
}: TimePickerProps) {
  const { locale, zone } = useCalendarSettings(rest);
  const tx = TEXT[locale];
  const cycle: HourCycle = hourCycle ?? (locale === "en" ? 12 : 24);
  const [current, setCurrent] = useControllableState<string | null>(value, defaultValue ?? null, onChange);
  const [segs, setSegs] = React.useState<Segs>(() => segsOf(current, cycle));
  const [open, setOpen] = React.useState(false);
  const typed = React.useRef("");
  const groupRef = React.useRef<HTMLDivElement>(null);
  const listRef = React.useRef<HTMLUListElement>(null);
  const uid = React.useId();
  const groupId = id ?? `${uid}-time`;
  const msgId = `${uid}-msg`;

  // Follow the value when it changes from outside (or the clock changes), not while typing.
  const signature = `${current ?? ""}|${cycle}`;
  const [syncedFor, setSyncedFor] = React.useState(signature);
  if (signature !== syncedFor) {
    setSyncedFor(signature);
    const shown = minutesOf(segs, cycle);
    if (shown === null || toTimeString(shown) !== current || cycle !== Number(syncedFor.split("|")[1])) setSegs(segsOf(current, cycle));
  }

  const allowed = (m: number) => isTimeAllowed(m, min, max, disabledRanges);
  const typedMinutes = minutesOf(segs, cycle);
  const invalid = typedMinutes !== null && !allowed(typedMinutes);
  const lo = parseTime(min);
  const hi = parseTime(max);
  const outOfRange = invalid && typedMinutes !== null && ((lo !== null && typedMinutes < lo) || (hi !== null && typedMinutes > hi));
  const message = !invalid ? "" : outOfRange ? tx.outOfRange(formatClock(lo ?? 0, cycle), formatClock(hi ?? 1439, cycle)) : tx.closed;

  const update = (next: Segs) => {
    setSegs(next);
    const minutes = minutesOf(next, cycle);
    if (minutes !== null) {
      if (allowed(minutes)) setCurrent(toTimeString(minutes));
    } else if (next.h === null && next.m === null && (cycle === 24 || next.pm === null)) setCurrent(null);
  };

  const order: Segment[] = cycle === 12 ? ["hour", "minute", "period"] : ["hour", "minute"];
  const focusSeg = (seg: Segment | undefined) => seg && groupRef.current?.querySelector<HTMLElement>(`[data-seg="${seg}"]`)?.focus();
  const nextSeg = (seg: Segment) => order[order.indexOf(seg) + 1];
  const prevSeg = (seg: Segment) => order[order.indexOf(seg) - 1];

  // The current time in the display zone: where an empty segment starts from.
  const nowSegs = (): Segs => {
    const d = inZone(new Date(), zone);
    const h = d.getHours();
    return cycle === 24 ? { h, m: d.getMinutes(), pm: null } : { h: h % 12 || 12, m: d.getMinutes(), pm: h >= 12 };
  };

  const spin = (seg: Segment, delta: number) => {
    const base = nowSegs();
    if (seg === "hour") {
      const [a, b] = cycle === 24 ? [0, 23] : [1, 12];
      update({ ...segs, h: segs.h === null ? base.h : wrap(segs.h + delta, a, b) });
    } else if (seg === "minute") {
      update({ ...segs, m: segs.m === null ? base.m : wrap(segs.m + delta, 0, 59) });
    } else update({ ...segs, pm: segs.pm === null ? base.pm : !segs.pm });
  };

  const setEdge = (seg: Segment, edge: "lo" | "hi") => {
    if (seg === "hour") update({ ...segs, h: edge === "lo" ? (cycle === 24 ? 0 : 1) : cycle === 24 ? 23 : 12 });
    else if (seg === "minute") update({ ...segs, m: edge === "lo" ? 0 : 59 });
    else update({ ...segs, pm: edge === "hi" });
  };

  const typeDigit = (seg: Segment, digit: number) => {
    const buf = typed.current + String(digit);
    if (seg === "hour") {
      const maxFirst = cycle === 24 ? 2 : 1;
      const top = cycle === 24 ? 23 : 12;
      if (buf.length === 1) {
        typed.current = buf;
        const h = cycle === 12 && digit === 0 ? segs.h : digit;
        update({ ...segs, h });
        if (digit > maxFirst) {
          typed.current = "";
          focusSeg(nextSeg(seg));
        }
        return;
      }
      const n = Number(buf);
      if (n > top || (cycle === 12 && n === 0)) {
        typed.current = String(digit);
        update({ ...segs, h: cycle === 12 && digit === 0 ? segs.h : digit });
        if (digit > maxFirst) {
          typed.current = "";
          focusSeg(nextSeg(seg));
        }
        return;
      }
      typed.current = "";
      update({ ...segs, h: n });
      focusSeg(nextSeg(seg));
      return;
    }
    if (seg === "minute") {
      if (buf.length === 1) {
        typed.current = buf;
        update({ ...segs, m: digit });
        if (digit > 5) {
          typed.current = "";
          focusSeg(nextSeg(seg));
        }
        return;
      }
      typed.current = "";
      update({ ...segs, m: Number(buf) });
      focusSeg(nextSeg(seg));
    }
  };

  const onKeyDown = (seg: Segment) => (e: React.KeyboardEvent<HTMLSpanElement>) => {
    if (disabled) return;
    const k = e.key;
    const handled = () => {
      e.preventDefault();
      e.stopPropagation();
    };
    if (k === "ArrowUp" || k === "ArrowDown") {
      handled();
      typed.current = "";
      spin(seg, k === "ArrowUp" ? 1 : -1);
    } else if (k === "PageUp" || k === "PageDown") {
      handled();
      typed.current = "";
      const sign = k === "PageUp" ? 1 : -1;
      spin(seg, sign * (seg === "minute" ? Math.max(1, Math.min(59, step)) : seg === "hour" ? 3 : 1));
    } else if (k === "Home" || k === "End") {
      handled();
      typed.current = "";
      setEdge(seg, k === "Home" ? "lo" : "hi");
    } else if (k === "ArrowRight") {
      handled();
      typed.current = "";
      focusSeg(nextSeg(seg));
    } else if (k === "ArrowLeft") {
      handled();
      typed.current = "";
      focusSeg(prevSeg(seg));
    } else if (k === "Backspace" || k === "Delete") {
      handled();
      typed.current = "";
      const empty = seg === "hour" ? segs.h === null : seg === "minute" ? segs.m === null : segs.pm === null;
      if (empty && k === "Backspace") focusSeg(prevSeg(seg));
      else update({ ...segs, [seg === "hour" ? "h" : seg === "minute" ? "m" : "pm"]: null });
    } else if (/^\d$/.test(k) && seg !== "period") {
      handled();
      typeDigit(seg, Number(k));
    } else if (seg === "period" && /^[apAP]$/.test(k)) {
      handled();
      update({ ...segs, pm: k.toLowerCase() === "p" });
    } else if ((k === ":" || k === "." || k === "h") && seg === "hour") {
      handled();
      typed.current = "";
      focusSeg("minute");
    }
  };

  const slots = React.useMemo(() => timeSlots(step, min, max), [step, min, max]);
  const selected = parseTime(current);

  const optionEls = () => Array.from(listRef.current?.querySelectorAll<HTMLElement>('[role="option"]:not([aria-disabled="true"])') ?? []);
  const onListKey = (e: React.KeyboardEvent<HTMLUListElement>) => {
    const items = optionEls();
    const i = items.indexOf(document.activeElement as HTMLElement);
    const go = (n: number) => {
      e.preventDefault();
      const el = items[Math.max(0, Math.min(items.length - 1, n))];
      el?.focus();
      el?.scrollIntoView?.({ block: "nearest" });
    };
    if (e.key === "ArrowDown") go(i + 1);
    else if (e.key === "ArrowUp") go(i - 1);
    else if (e.key === "PageDown") go(i + 4);
    else if (e.key === "PageUp") go(i - 4);
    else if (e.key === "Home") go(0);
    else if (e.key === "End") go(items.length - 1);
  };

  const pickSlot = (m: number) => {
    if (!allowed(m)) return;
    typed.current = "";
    update(segsOf(toTimeString(m), cycle));
    setOpen(false);
  };

  const segValue = (seg: Segment) => {
    if (seg === "hour") return segs.h === null ? "––" : String(segs.h).padStart(2, "0");
    if (seg === "minute") return segs.m === null ? "––" : String(segs.m).padStart(2, "0");
    return segs.pm === null ? "AM" : segs.pm ? "PM" : "AM";
  };

  const segProps = (seg: Segment) => {
    const [vmin, vmax] = seg === "hour" ? (cycle === 24 ? [0, 23] : [1, 12]) : seg === "minute" ? [0, 59] : [0, 1];
    const now = seg === "hour" ? segs.h : seg === "minute" ? segs.m : segs.pm === null ? null : Number(segs.pm);
    const label = seg === "hour" ? tx.hours : seg === "minute" ? tx.minutes : tx.period;
    const text = now === null ? tx.empty : seg === "period" ? (segs.pm ? "PM" : "AM") : String(now).padStart(2, "0");
    return {
      "data-seg": seg,
      role: "spinbutton",
      tabIndex: disabled ? -1 : 0,
      "aria-label": label,
      "aria-valuemin": vmin,
      "aria-valuemax": vmax,
      "aria-valuenow": now ?? undefined,
      "aria-valuetext": text,
      "aria-disabled": disabled || undefined,
      "aria-invalid": invalid || undefined,
      inputMode: seg === "period" ? undefined : ("numeric" as const),
      onKeyDown: onKeyDown(seg),
      onFocus: () => {
        typed.current = "";
      },
      onBlur: () => {
        typed.current = "";
      },
      className: cn(
        "inline-grid h-7 min-w-[2ch] cursor-text place-items-center rounded-[5px] px-1 tabular-nums caret-transparent outline-none select-none",
        "focus:bg-primary focus:text-primary-foreground",
        (seg === "period" ? segs.pm === null : now === null) && "text-muted-foreground",
      ),
      children: segValue(seg),
    };
  };

  const labelledBy = rest["aria-labelledby"];

  return (
    <div className={cn("grid w-full max-w-56 gap-1.5", className)}>
      <div
        className={cn(
          "flex h-10 w-full items-center gap-0.5 rounded-md bg-input/70 pr-1 pl-2.5 text-sm text-foreground transition-[background-color,box-shadow] duration-150 hover:bg-input motion-reduce:transition-none",
          "focus-within:inset-ring-1 focus-within:inset-ring-ring focus-within:ring-3 focus-within:ring-ring/20",
          invalid && "inset-ring-1 inset-ring-destructive",
          disabled && "pointer-events-none opacity-50",
        )}
      >
        {Icons.clock("mr-1.5 text-muted-foreground")}
        <div
          ref={groupRef}
          id={groupId}
          role="group"
          aria-label={labelledBy ? undefined : (rest["aria-label"] ?? tx.time)}
          aria-labelledby={labelledBy}
          aria-describedby={message ? msgId : undefined}
          className="flex flex-1 items-center"
          onClick={(e) => {
            if (e.target === e.currentTarget) focusSeg(segs.h === null ? "hour" : "minute");
          }}
        >
          <span {...segProps("hour")} />
          <span aria-hidden="true" className="px-px text-muted-foreground">
            :
          </span>
          <span {...segProps("minute")} />
          {cycle === 12 && (
            <>
              <span className="w-1" aria-hidden="true" />
              <span {...segProps("period")} />
            </>
          )}
        </div>
        {!hideList && (
          <Popover.Root open={open} onOpenChange={setOpen}>
            <Popover.Trigger
              disabled={disabled}
              aria-label={tx.pick}
              title={tx.pick}
              className={cn("grid size-8 shrink-0 cursor-pointer place-items-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground", FOCUS_RING)}
            >
              {Icons.down()}
            </Popover.Trigger>
            <Popover.Portal>
              <Popover.Positioner side="bottom" align="end" sideOffset={8} className="z-50">
                <Popover.Popup
                  initialFocus={() => listRef.current?.querySelector<HTMLElement>('[aria-selected="true"]') ?? optionEls()[0] ?? true}
                  className={cn(
                    "w-44 origin-(--transform-origin) rounded-xl bg-popover p-1 text-popover-foreground ring-1 ring-border outline-none",
                    "transition-[opacity,scale] duration-150 data-ending-style:scale-[0.97] data-ending-style:opacity-0 data-starting-style:scale-[0.97] data-starting-style:opacity-0 motion-reduce:transition-none",
                  )}
                >
                  <ul
                    ref={listRef}
                    role="listbox"
                    aria-label={tx.times}
                    onKeyDown={onListKey}
                    className="max-h-[min(18rem,var(--available-height))] overflow-y-auto overscroll-contain"
                  >
                    {slots.map((m) => {
                      const on = m === selected;
                      const off = !allowed(m);
                      return (
                        <li
                          key={m}
                          role="option"
                          aria-selected={on}
                          aria-disabled={off || undefined}
                          tabIndex={off ? undefined : -1}
                          onClick={() => pickSlot(m)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              pickSlot(m);
                            }
                          }}
                          ref={(el) => {
                            if (el && on) el.scrollIntoView?.({ block: "center" });
                          }}
                          className={cn(
                            "flex h-8 cursor-pointer items-center justify-between rounded-md px-2.5 text-[13px] tabular-nums outline-none select-none",
                            "hover:bg-accent focus-visible:bg-accent focus-visible:ring-2 focus-visible:ring-ring",
                            on && "bg-primary font-semibold text-primary-foreground hover:bg-primary focus-visible:bg-primary",
                            off && "cursor-not-allowed text-muted-foreground/50 line-through hover:bg-transparent",
                          )}
                        >
                          {formatClock(m, cycle)}
                        </li>
                      );
                    })}
                  </ul>
                </Popover.Popup>
              </Popover.Positioner>
            </Popover.Portal>
          </Popover.Root>
        )}
      </div>
      {message && (
        <p id={msgId} role="alert" className="text-[12px] text-destructive">
          {message}
        </p>
      )}
      {name && <input type="hidden" name={name} value={current ?? ""} />}
    </div>
  );
}
