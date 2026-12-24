/*
 * AvailabilityEditor: the weekly working hours of a person or a place, plus date overrides
 * (a day off, a holiday, special hours). Each weekday is switched on or off and holds one or
 * several time ranges; ranges can be copied to other days. Ranges are checked as you type
 * (end before start, overlaps) and every error is written next to its field.
 *
 * The value is plain data (`Availability`). `slotsFor` turns it into bookable start times
 * for any visitor zone, and `toWeeklyHours` / `closedDaysOf` feed the <Booking> page.
 */
"use client";

import * as React from "react";
import { Popover } from "@base-ui/react/popover";
import { Select } from "@base-ui/react/select";
import { Switch } from "@base-ui/react/switch";
import { cn } from "@/lib/utils";
import { BOOKING_ZONES } from "./booking";
import {
  type CalendarLocale,
  type DateRange,
  type WeekDay,
  type WeeklyHours,
  atMinutes,
  dayKey,
  dayStart,
  formatOffset,
  fromDayKey,
  inZone,
  shiftDays,
  weekStartFor,
  weekdayOrder,
  zoneOffset,
} from "./calendar-core";
import { fmt, weekdayNames, zoneCity } from "./calendar-i18n";
import { FIELD, FOCUS_RING, IconButton, Icons, ToolbarButton, useAnnouncer, useControllableState, useNow } from "./calendar-ui";
import { MiniCalendar } from "./mini-calendar";

/* ----------------------------------------------------------------- data */

/** A time range in minutes past midnight, `end` exclusive (up to 1440 for midnight). */
export type TimeRange = { start: number; end: number };

/** Ranges per weekday (0 = Sunday). A missing or empty day is off. */
export type WeeklySchedule = Partial<Record<WeekDay, TimeRange[]>>;

/** One calendar day (`yyyy-MM-dd`) that replaces the weekly hours. No ranges: unavailable. */
export type DateOverride = { date: string; ranges: TimeRange[] };

export type Availability = {
  /** IANA zone the hours are read in. */
  timeZone: string;
  weekly: WeeklySchedule;
  overrides?: DateOverride[];
};

export type RangeIssue = { index: number; kind: "order" | "overlap"; with?: number };

export type AvailabilityIssues = {
  weekly: Partial<Record<WeekDay, RangeIssue[]>>;
  overrides: Record<string, RangeIssue[]>;
  count: number;
};

/** Problems in a list of ranges: an end not after its start, or a range overlapping an earlier one. */
export function rangeIssues(ranges: TimeRange[]): RangeIssue[] {
  const issues: RangeIssue[] = [];
  ranges.forEach((r, i) => {
    if (r.end <= r.start) {
      issues.push({ index: i, kind: "order" });
      return;
    }
    for (let j = 0; j < i; j++) {
      const o = ranges[j];
      if (o.end > o.start && r.start < o.end && o.start < r.end) {
        issues.push({ index: i, kind: "overlap", with: j });
        return;
      }
    }
  });
  return issues;
}

/** Every problem in an availability, by weekday and by override date. */
export function availabilityIssues(availability: Availability): AvailabilityIssues {
  const weekly: AvailabilityIssues["weekly"] = {};
  const overrides: AvailabilityIssues["overrides"] = {};
  let count = 0;
  for (const [day, ranges] of Object.entries(availability.weekly)) {
    const list = rangeIssues(ranges ?? []);
    if (list.length) {
      weekly[Number(day) as WeekDay] = list;
      count += list.length;
    }
  }
  for (const o of availability.overrides ?? []) {
    const list = rangeIssues(o.ranges);
    if (list.length) {
      overrides[o.date] = list;
      count += list.length;
    }
  }
  return { weekly, overrides, count };
}

export const isAvailabilityValid = (availability: Availability) => availabilityIssues(availability).count === 0;

/** Only the ranges that make sense, sorted. */
function cleanRanges(ranges: TimeRange[] | undefined): TimeRange[] {
  if (!ranges?.length) return [];
  const bad = new Set(rangeIssues(ranges).map((i) => i.index));
  return ranges.filter((_, i) => !bad.has(i)).sort((a, b) => a.start - b.start);
}

/** The open ranges of one day (`yyyy-MM-dd` in the availability's zone): its override, else its weekday. */
export function rangesOn(availability: Availability, key: string): TimeRange[] {
  const override = availability.overrides?.find((o) => o.date === key);
  if (override) return cleanRanges(override.ranges);
  const weekday = inZone(fromDayKey(key, availability.timeZone), availability.timeZone).getDay() as WeekDay;
  return cleanRanges(availability.weekly[weekday]);
}

/** The weekly hours in the shape <Booking hours> takes. */
export function toWeeklyHours(availability: Availability): WeeklyHours {
  const out: WeeklyHours = {};
  for (const [day, ranges] of Object.entries(availability.weekly)) {
    const list = cleanRanges(ranges);
    if (list.length) out[Number(day) as WeekDay] = list.map((r) => [r.start, r.end]);
  }
  return out;
}

/** Days marked unavailable, for <Booking closedDays>. Overrides with special hours are not expressible there. */
export function closedDaysOf(availability: Availability): string[] {
  return (availability.overrides ?? []).filter((o) => o.ranges.length === 0).map((o) => o.date);
}

export type SlotQueryOptions = {
  /** Gap between two start times, minutes. Default: the duration. */
  step?: number;
  /** Times already taken. */
  busy?: { start: Date; end: Date }[];
  /** Nothing before now + notice. */
  now?: Date;
  minNoticeMinutes?: number;
};

/**
 * The start times one can book on `date`, a day of `timeZone` (default: the availability's
 * zone). Hours are read in the availability's zone, so 09:00 in Cotonou lists as 03:00 for
 * a visitor in New York; overrides replace the weekday's hours.
 */
export function slotsFor(availability: Availability, date: Date, durationMinutes: number, timeZone?: string, options: SlotQueryOptions = {}): Date[] {
  const host = availability.timeZone;
  const viewer = timeZone ?? host;
  const step = Math.max(5, options.step ?? durationMinutes);
  const from = dayStart(date, viewer);
  const to = shiftDays(from, 1, viewer);
  const earliest = options.now ? new Date(options.now.getTime() + (options.minNoticeMinutes ?? 0) * 60_000) : null;
  const busy = options.busy ?? [];
  const out: Date[] = [];
  // The visitor's day can cross two or three of the host's days.
  for (let offset = -1; offset <= 1; offset++) {
    const hostDay = shiftDays(dayStart(from, host), offset, host);
    for (const r of rangesOn(availability, dayKey(hostDay, host))) {
      for (let m = r.start; m + durationMinutes <= r.end; m += step) {
        const start = atMinutes(hostDay, m, host);
        const end = new Date(start.getTime() + durationMinutes * 60_000);
        if (start < from || start >= to) continue;
        if (earliest && start < earliest) continue;
        if (busy.some((b) => b.start < end && b.end > start)) continue;
        out.push(start);
      }
    }
  }
  return out.sort((a, b) => a.getTime() - b.getTime()).filter((s, i, all) => i === 0 || s.getTime() !== all[i - 1].getTime());
}

/** `09:30` (fr) or `9:30 AM` (en) for minutes past midnight; 1440 reads `24:00` / `Midnight`. */
export function minutesLabel(minutes: number, locale: CalendarLocale): string {
  if (minutes >= 1440) return locale === "fr" ? "24:00" : "Midnight";
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (locale === "fr") return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
  return `${h % 12 || 12}${m ? `:${String(m).padStart(2, "0")}` : ""} ${h < 12 ? "AM" : "PM"}`;
}

export const rangeLabel = (r: TimeRange, locale: CalendarLocale) => `${minutesLabel(r.start, locale)} – ${minutesLabel(r.end, locale)}`;

/* ----------------------------------------------------------- zone select */

/** A compact time zone select (city and offset), Africa and the main world zones. */
export function ZoneSelect({
  value,
  onChange,
  locale,
  label,
  zones = BOOKING_ZONES,
  disabled,
  className,
}: {
  value: string;
  onChange: (zone: string) => void;
  locale: CalendarLocale;
  label: string;
  zones?: string[];
  disabled?: boolean;
  className?: string;
}) {
  const items = React.useMemo(() => {
    const list = zones.includes(value) ? zones : [value, ...zones];
    const now = new Date();
    return list
      .map((z) => ({ value: z, offset: zoneOffset(now, z), label: `${zoneCity(z)} (${formatOffset(zoneOffset(now, z))})` }))
      .sort((a, b) => a.offset - b.offset || a.label.localeCompare(b.label, locale));
  }, [value, zones, locale]);
  return (
    <Select.Root value={value} items={items} onValueChange={(v) => onChange(String(v))} disabled={disabled}>
      <Select.Trigger
        aria-label={label}
        className={cn("flex h-9 min-w-0 cursor-pointer items-center gap-2 rounded-md bg-input/70 px-3 text-left text-[13px] text-foreground hover:bg-input disabled:cursor-default", FOCUS_RING, className)}
      >
        {Icons.globe("text-muted-foreground")}
        <Select.Value className="min-w-0 flex-1 truncate" />
        <Select.Icon className="text-muted-foreground">{Icons.down("size-3.5")}</Select.Icon>
      </Select.Trigger>
      <Select.Portal>
        <Select.Positioner sideOffset={6} alignItemWithTrigger={false} className="z-50 outline-none">
          <Select.Popup className="max-h-[min(320px,var(--available-height))] min-w-56 origin-(--transform-origin) overflow-y-auto rounded-lg bg-popover p-1 text-popover-foreground ring-1 ring-border outline-none transition-[opacity,scale] duration-150 data-ending-style:scale-[0.97] data-ending-style:opacity-0 data-starting-style:scale-[0.97] data-starting-style:opacity-0 motion-reduce:transition-none">
            <Select.List>
              {items.map((z) => (
                <Select.Item
                  key={z.value}
                  value={z.value}
                  className="flex h-8 cursor-pointer items-center rounded-md px-2.5 text-[13px] outline-none select-none data-highlighted:bg-accent data-selected:font-semibold"
                >
                  <Select.ItemText>{z.label}</Select.ItemText>
                </Select.Item>
              ))}
            </Select.List>
          </Select.Popup>
        </Select.Positioner>
      </Select.Portal>
    </Select.Root>
  );
}

/* ---------------------------------------------------------------- editor */

export type AvailabilityEditorProps = {
  /** Controlled value. */
  value?: Availability;
  /** Starting value when uncontrolled. Default: Monday to Friday, 09:00 – 17:00, browser zone. */
  defaultValue?: Availability;
  /** Fires on every change, valid or not (check with `isAvailabilityValid`). */
  onChange?: (value: Availability) => void;
  locale?: CalendarLocale;
  /** Overrides the locale's first day of the week (0 = Sunday). */
  weekStartsOn?: WeekDay;
  /** Zones offered in the select. */
  zones?: string[];
  /** Minutes between two choices in the time lists. Default 15. */
  minuteStep?: number;
  /** The heading. Default « Disponibilités » / « Availability ». */
  title?: string;
  /** Optional art next to the heading (a sector figure, a logo). Decorative. */
  illustration?: React.ReactNode;
  className?: string;
};

const DEFAULT_RANGE: TimeRange = { start: 540, end: 1020 };

export function defaultAvailability(timeZone = "Africa/Porto-Novo"): Availability {
  const day = () => [{ ...DEFAULT_RANGE }];
  return { timeZone, weekly: { 1: day(), 2: day(), 3: day(), 4: day(), 5: day() }, overrides: [] };
}

export function AvailabilityEditor({
  value,
  defaultValue,
  onChange,
  locale = "fr",
  weekStartsOn,
  zones,
  minuteStep = 15,
  title,
  illustration,
  className,
}: AvailabilityEditorProps) {
  const fr = locale === "fr";
  const [availability, setAvailability] = useControllableState<Availability>(value, () => defaultValue ?? defaultAvailability(), onChange);
  const { announce, region } = useAnnouncer();
  const issues = React.useMemo(() => availabilityIssues(availability), [availability]);
  const days = weekdayOrder(weekStartsOn ?? weekStartFor(locale));
  const longNames = weekdayNames(locale, "long");
  // Ranges of a day switched off, so switching it back on restores them.
  const memory = React.useRef<WeeklySchedule>({});
  const headingId = React.useId();

  const setWeekday = (day: WeekDay, ranges: TimeRange[]) => setAvailability({ ...availability, weekly: { ...availability.weekly, [day]: ranges } });

  const toggleDay = (day: WeekDay, on: boolean) => {
    const current = availability.weekly[day] ?? [];
    if (!on) {
      if (current.length) memory.current[day] = current;
      setWeekday(day, []);
      announce(fr ? `${longNames[day]} : indisponible.` : `${longNames[day]}: unavailable.`);
    } else {
      const restored = memory.current[day]?.length ? memory.current[day]! : [{ ...DEFAULT_RANGE }];
      setWeekday(day, restored);
      announce(fr ? `${longNames[day]} : ${restored.map((r) => rangeLabel(r, locale)).join(", ")}.` : `${longNames[day]}: ${restored.map((r) => rangeLabel(r, locale)).join(", ")}.`);
    }
  };

  const copyDay = (from: WeekDay, targets: WeekDay[]) => {
    const ranges = availability.weekly[from] ?? [];
    const weekly = { ...availability.weekly };
    for (const d of targets) weekly[d] = ranges.map((r) => ({ ...r }));
    setAvailability({ ...availability, weekly });
    announce(
      fr
        ? `Horaires du ${longNames[from]} copiés vers ${targets.length} jour${targets.length > 1 ? "s" : ""}.`
        : `${longNames[from]} hours copied to ${targets.length} day${targets.length > 1 ? "s" : ""}.`,
    );
  };

  const overrides = [...(availability.overrides ?? [])].sort((a, b) => a.date.localeCompare(b.date));
  const setOverrides = (list: DateOverride[]) => setAvailability({ ...availability, overrides: list });

  const addOverrides = (keys: string[], ranges: TimeRange[]) => {
    const kept = (availability.overrides ?? []).filter((o) => !keys.includes(o.date));
    setOverrides([...kept, ...keys.map((date) => ({ date, ranges: ranges.map((r) => ({ ...r })) }))]);
    announce(fr ? `${keys.length} date${keys.length > 1 ? "s" : ""} ajoutée${keys.length > 1 ? "s" : ""}.` : `${keys.length} date${keys.length > 1 ? "s" : ""} added.`);
  };

  const dateLabel = (key: string) => fmt(fromDayKey(key, availability.timeZone), locale, availability.timeZone, { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  return (
    <section aria-labelledby={headingId} className={cn("@container grid gap-0 overflow-hidden rounded-xl bg-surface-1 text-foreground", className)}>
      {region}
      <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 p-5 pb-4">
        {illustration && (
          <div aria-hidden="true" className="hidden size-14 shrink-0 text-muted-foreground @[34rem]:block [&_svg]:size-full">
            {illustration}
          </div>
        )}
        <div className="grid min-w-0 flex-1 gap-1">
          <h2 id={headingId} className="text-base font-semibold tracking-[-0.01em]">
            {title ?? (fr ? "Disponibilités" : "Availability")}
          </h2>
          <p className="text-[13px] text-muted-foreground">{fr ? "Les heures où l'on peut réserver, dans le fuseau choisi." : "The hours people can book, in the chosen time zone."}</p>
        </div>
        <ZoneSelect
          value={availability.timeZone}
          onChange={(z) => setAvailability({ ...availability, timeZone: z })}
          locale={locale}
          label={fr ? "Fuseau horaire" : "Time zone"}
          zones={zones}
          className="w-full @[34rem]:w-60"
        />
      </header>

      <div role="group" aria-label={fr ? "Horaires de la semaine" : "Weekly hours"} className="grid">
        {days.map((day) => {
          const ranges = availability.weekly[day] ?? [];
          const on = ranges.length > 0;
          return (
            <div key={day} className="grid gap-2 px-5 py-3 shadow-[inset_0_1px_0_var(--border)] @[34rem]:grid-cols-[150px_minmax(0,1fr)] @[34rem]:items-start">
              <label className="flex h-9 cursor-pointer items-center gap-3 text-[13px] font-medium first-letter:uppercase">
                <DaySwitch checked={on} onCheckedChange={(c) => toggleDay(day, c)} />
                <span className="first-letter:uppercase">{longNames[day]}</span>
              </label>
              {on ? (
                <RangesEditor
                  ranges={ranges}
                  issues={issues.weekly[day] ?? []}
                  onChange={(r) => setWeekday(day, r)}
                  locale={locale}
                  minuteStep={minuteStep}
                  context={longNames[day]}
                  extra={
                    <CopyPopover
                      locale={locale}
                      from={day}
                      days={days}
                      names={longNames}
                      onApply={(targets) => copyDay(day, targets)}
                    />
                  }
                />
              ) : (
                <p className="flex h-9 items-center text-[13px] text-muted-foreground">{fr ? "Indisponible" : "Unavailable"}</p>
              )}
            </div>
          );
        })}
      </div>

      <div className="grid gap-3 bg-surface-2/60 p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="grid gap-1">
            <h3 className="text-[13px] font-semibold">{fr ? "Dates particulières" : "Date overrides"}</h3>
            <p className="text-[13px] text-muted-foreground">{fr ? "Un congé, un jour férié, des horaires spéciaux : ces dates remplacent la semaine type." : "Time off, a holiday, special hours: these dates replace the weekly hours."}</p>
          </div>
          <AddOverridePopover locale={locale} timeZone={availability.timeZone} weekStartsOn={weekStartsOn} taken={overrides.map((o) => o.date)} onAdd={addOverrides} />
        </div>
        {overrides.length === 0 ? (
          <p className="text-[13px] text-muted-foreground">{fr ? "Aucune date particulière." : "No date overrides."}</p>
        ) : (
          <ul aria-label={fr ? "Dates particulières" : "Date overrides"} className="grid gap-2">
            {overrides.map((o) => {
              const open = o.ranges.length > 0;
              const label = dateLabel(o.date);
              return (
                <li key={o.date} className="grid gap-2 rounded-lg bg-surface-1 p-3 @[34rem]:grid-cols-[minmax(0,180px)_minmax(0,1fr)_auto] @[34rem]:items-start">
                  <div className="grid gap-1.5">
                    <p className="text-[13px] font-medium first-letter:uppercase">{label}</p>
                    <label className="flex cursor-pointer items-center gap-2 text-[12px] text-muted-foreground">
                      <DaySwitch
                        size="sm"
                        checked={open}
                        onCheckedChange={(c) =>
                          setOverrides((availability.overrides ?? []).map((x) => (x.date === o.date ? { ...x, ranges: c ? [{ ...DEFAULT_RANGE }] : [] } : x)))
                        }
                      />
                      {fr ? "Horaires spéciaux" : "Special hours"}
                    </label>
                  </div>
                  {open ? (
                    <RangesEditor
                      ranges={o.ranges}
                      issues={issues.overrides[o.date] ?? []}
                      onChange={(r) => setOverrides((availability.overrides ?? []).map((x) => (x.date === o.date ? { ...x, ranges: r } : x)))}
                      locale={locale}
                      minuteStep={minuteStep}
                      context={label}
                    />
                  ) : (
                    <p className="flex h-9 items-center text-[13px] text-muted-foreground">{fr ? "Indisponible toute la journée" : "Unavailable all day"}</p>
                  )}
                  <IconButton
                    label={fr ? `Retirer ${label}` : `Remove ${label}`}
                    onClick={() => {
                      setOverrides((availability.overrides ?? []).filter((x) => x.date !== o.date));
                      announce(fr ? `${label} retiré.` : `${label} removed.`);
                    }}
                    className="justify-self-end"
                  >
                    {Icons.trash()}
                  </IconButton>
                </li>
              );
            })}
          </ul>
        )}
      </div>
      {issues.count > 0 && (
        <p role="status" className="px-5 py-3 text-[13px] text-destructive shadow-[inset_0_1px_0_var(--border)]">
          {fr
            ? `${issues.count} plage${issues.count > 1 ? "s" : ""} à corriger avant d'enregistrer.`
            : `${issues.count} range${issues.count > 1 ? "s" : ""} to fix before saving.`}
        </p>
      )}
    </section>
  );
}

/* ---------------------------------------------------------------- pieces */

function DaySwitch({ size = "md", ...props }: React.ComponentProps<typeof Switch.Root> & { size?: "sm" | "md" }) {
  const sm = size === "sm";
  return (
    <Switch.Root
      {...props}
      className={cn(
        "relative inline-flex shrink-0 cursor-pointer items-center rounded-full bg-input p-0.5 transition-colors duration-200 data-checked:bg-primary motion-reduce:transition-none",
        FOCUS_RING,
        sm ? "h-4 w-7" : "h-5 w-9",
      )}
    >
      <Switch.Thumb
        className={cn(
          "block rounded-full bg-background shadow-sm transition-transform duration-200 motion-reduce:transition-none",
          sm ? "size-3 data-checked:translate-x-3" : "size-4 data-checked:translate-x-4",
        )}
      />
    </Switch.Root>
  );
}

/** A native time list: fast to use with the keyboard and on phones. */
export function TimeSelect({
  value,
  onChange,
  label,
  locale,
  step = 15,
  from = 0,
  to = 1440,
  invalid,
  describedBy,
  className,
}: {
  value: number;
  onChange: (minutes: number) => void;
  label: string;
  locale: CalendarLocale;
  step?: number;
  from?: number;
  to?: number;
  invalid?: boolean;
  describedBy?: string;
  className?: string;
}) {
  const options = React.useMemo(() => {
    const list: number[] = [];
    for (let m = from; m <= to; m += step) list.push(m);
    if (!list.includes(value)) list.push(value);
    return list.sort((a, b) => a - b);
  }, [from, to, step, value]);
  return (
    <select
      aria-label={label}
      aria-invalid={invalid || undefined}
      aria-describedby={describedBy}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      className={cn(FIELD, "h-9 w-[6.75rem] cursor-pointer px-2.5 tabular-nums [color-scheme:light] dark:[color-scheme:dark]", className)}
    >
      {options.map((m) => (
        <option key={m} value={m}>
          {minutesLabel(m, locale)}
        </option>
      ))}
    </select>
  );
}

function RangesEditor({
  ranges,
  issues,
  onChange,
  locale,
  minuteStep,
  context,
  extra,
}: {
  ranges: TimeRange[];
  issues: RangeIssue[];
  onChange: (ranges: TimeRange[]) => void;
  locale: CalendarLocale;
  minuteStep: number;
  /** Day name or date, read in field labels. */
  context: string;
  extra?: React.ReactNode;
}) {
  const fr = locale === "fr";
  const id = React.useId();
  const update = (i: number, patch: Partial<TimeRange>) => onChange(ranges.map((r, j) => (j === i ? { ...r, ...patch } : r)));
  const add = () => {
    const last = ranges.reduce((m, r) => Math.max(m, r.end), 0);
    const start = Math.min(last + 60, 1440 - 60);
    onChange([...ranges, { start, end: Math.min(start + 120, 1440) }]);
  };
  return (
    <ul className="grid gap-2">
      {ranges.map((r, i) => {
        const issue = issues.find((x) => x.index === i);
        const errorId = `${id}-${i}-error`;
        const message = issue
          ? issue.kind === "order"
            ? fr
              ? "La fin doit être après le début."
              : "The end must be after the start."
            : fr
              ? `Chevauche la plage ${rangeLabel(ranges[issue.with ?? 0], locale)}.`
              : `Overlaps ${rangeLabel(ranges[issue.with ?? 0], locale)}.`
          : null;
        const n = ranges.length > 1 ? (fr ? `, plage ${i + 1}` : `, range ${i + 1}`) : "";
        return (
          <li key={i} className="grid gap-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <TimeSelect
                value={r.start}
                onChange={(m) => update(i, { start: m })}
                label={fr ? `Début, ${context}${n}` : `Start, ${context}${n}`}
                locale={locale}
                step={minuteStep}
                to={1440 - minuteStep}
                invalid={Boolean(issue)}
                describedBy={issue ? errorId : undefined}
              />
              <span aria-hidden="true" className="text-muted-foreground">
                –
              </span>
              <TimeSelect
                value={r.end}
                onChange={(m) => update(i, { end: m })}
                label={fr ? `Fin, ${context}${n}` : `End, ${context}${n}`}
                locale={locale}
                step={minuteStep}
                from={minuteStep}
                invalid={Boolean(issue)}
                describedBy={issue ? errorId : undefined}
              />
              <IconButton
                label={fr ? `Retirer la plage ${rangeLabel(r, locale)}, ${context}` : `Remove ${rangeLabel(r, locale)}, ${context}`}
                onClick={() => onChange(ranges.filter((_, j) => j !== i))}
              >
                {Icons.trash()}
              </IconButton>
              {i === 0 && (
                <>
                  <IconButton label={fr ? `Ajouter une plage, ${context}` : `Add a range, ${context}`} onClick={add}>
                    {Icons.plus()}
                  </IconButton>
                  {extra}
                </>
              )}
            </div>
            {message && (
              <p id={errorId} className="text-[12px] text-destructive">
                {message}
              </p>
            )}
          </li>
        );
      })}
    </ul>
  );
}

const POPUP =
  "origin-(--transform-origin) rounded-xl bg-popover p-3 text-popover-foreground ring-1 ring-border outline-none transition-[opacity,scale] duration-150 data-ending-style:scale-[0.97] data-ending-style:opacity-0 data-starting-style:scale-[0.97] data-starting-style:opacity-0 motion-reduce:transition-none";

function CopyPopover({ locale, from, days, names, onApply }: { locale: CalendarLocale; from: WeekDay; days: WeekDay[]; names: string[]; onApply: (targets: WeekDay[]) => void }) {
  const fr = locale === "fr";
  const [open, setOpen] = React.useState(false);
  const [picked, setPicked] = React.useState<WeekDay[]>([]);
  const others = days.filter((d) => d !== from);
  const all = picked.length === others.length;
  const label = fr ? `Copier les horaires du ${names[from]}` : `Copy ${names[from]} hours`;
  return (
    <Popover.Root
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (o) setPicked([]);
      }}
    >
      <Popover.Trigger aria-label={label} title={label} className={cn("inline-flex size-8 cursor-pointer items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground", FOCUS_RING)}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="size-4">
          <rect x="8.5" y="8.5" width="11" height="11" rx="2" />
          <path d="M15.5 8.5V6.5a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h2" />
        </svg>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner side="bottom" align="end" sideOffset={6} className="z-50">
          <Popover.Popup aria-label={label} className={cn(POPUP, "grid w-56 gap-2")}>
            <p className="px-1 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">{fr ? "Copier vers" : "Copy to"}</p>
            <fieldset className="grid gap-0.5">
              <legend className="sr-only">{fr ? "Jours" : "Days"}</legend>
              <CheckRow checked={all} onChange={(c) => setPicked(c ? others : [])} label={fr ? "Tous les jours" : "Every day"} strong />
              {others.map((d) => (
                <CheckRow key={d} checked={picked.includes(d)} onChange={(c) => setPicked(c ? [...picked, d] : picked.filter((x) => x !== d))} label={names[d]} />
              ))}
            </fieldset>
            <button
              type="button"
              disabled={!picked.length}
              onClick={() => {
                onApply(picked);
                setOpen(false);
              }}
              className={cn("h-8 cursor-pointer rounded-md bg-primary text-[13px] font-medium text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50", FOCUS_RING)}
            >
              {fr ? "Appliquer" : "Apply"}
            </button>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}

function CheckRow({ checked, onChange, label, strong }: { checked: boolean; onChange: (checked: boolean) => void; label: string; strong?: boolean }) {
  return (
    <label className={cn("flex h-8 cursor-pointer items-center gap-2.5 rounded-md px-1.5 text-[13px] hover:bg-accent first-letter:uppercase", strong && "font-medium")}>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="size-4 cursor-pointer accent-[var(--primary)]" />
      <span className="first-letter:uppercase">{label}</span>
    </label>
  );
}

function AddOverridePopover({
  locale,
  timeZone,
  weekStartsOn,
  taken,
  onAdd,
}: {
  locale: CalendarLocale;
  timeZone: string;
  weekStartsOn?: WeekDay;
  taken: string[];
  onAdd: (keys: string[], ranges: TimeRange[]) => void;
}) {
  const fr = locale === "fr";
  const now = useNow();
  const [open, setOpen] = React.useState(false);
  const [range, setRange] = React.useState<DateRange | null>(null);
  const [kind, setKind] = React.useState<"off" | "hours">("off");
  const radioName = React.useId();
  const keys = React.useMemo(() => {
    if (!range) return [];
    const out: string[] = [];
    for (let d = dayStart(range.from, timeZone); d <= range.to && out.length < 366; d = shiftDays(d, 1, timeZone)) out.push(dayKey(d, timeZone));
    return out;
  }, [range, timeZone]);
  const label = fr ? "Ajouter des dates" : "Add dates";
  return (
    <Popover.Root
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (o) {
          setRange(null);
          setKind("off");
        }
      }}
    >
      <Popover.Trigger className={cn("inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md bg-surface-1 px-3 text-[13px] font-medium hover:bg-accent", FOCUS_RING)}>
        {Icons.plus()}
        {label}
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner side="bottom" align="end" sideOffset={6} className="z-50">
          <Popover.Popup aria-label={label} className={cn(POPUP, "grid w-[19rem] gap-3")}>
            <p className="text-[13px] text-muted-foreground">{fr ? "Choisis un jour (deux clics) ou une période." : "Pick a day (click it twice) or a period."}</p>
            <MiniCalendar
              mode="range"
              locale={locale}
              timeZone={timeZone}
              weekStartsOn={weekStartsOn}
              value={range}
              onChange={setRange}
              min={now ? dayStart(now, timeZone) : undefined}
              isMarked={(d) => taken.includes(dayKey(d, timeZone))}
              size="sm"
              className="justify-self-center"
            />
            <div role="radiogroup" aria-label={fr ? "Ces dates" : "These dates"} className="grid gap-0.5">
              {(
                [
                  ["off", fr ? "Indisponible toute la journée" : "Unavailable all day"],
                  ["hours", fr ? "Horaires spéciaux (à régler ensuite)" : "Special hours (set them next)"],
                ] as const
              ).map(([k, text]) => (
                <label key={k} className="flex h-8 cursor-pointer items-center gap-2.5 rounded-md px-1.5 text-[13px] hover:bg-accent">
                  <input type="radio" name={radioName} checked={kind === k} onChange={() => setKind(k)} className="size-4 cursor-pointer accent-[var(--primary)]" />
                  {text}
                </label>
              ))}
            </div>
            <ToolbarButton
              disabled={!keys.length}
              onClick={() => {
                onAdd(keys, kind === "off" ? [] : [{ ...DEFAULT_RANGE }]);
                setOpen(false);
              }}
              className="bg-primary text-primary-foreground hover:bg-[color-mix(in_oklab,var(--primary),black_12%)]"
            >
              {keys.length
                ? fr
                  ? `Ajouter ${keys.length} date${keys.length > 1 ? "s" : ""}`
                  : `Add ${keys.length} date${keys.length > 1 ? "s" : ""}`
                : label}
            </ToolbarButton>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
