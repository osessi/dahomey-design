/*
 * Booking: a public scheduling page. The visitor picks a length, a day with open times, a
 * time (shown in their own zone, which they can change), then gives their details and gets
 * a confirmation with a calendar file. Open hours are read in the host's zone.
 */
"use client";

import * as React from "react";
import { Select } from "@base-ui/react/select";
import { cn } from "@/lib/utils";
import {
  type WeeklyHours,
  availableSlots,
  dayKey,
  formatOffset,
  fromDayKey,
  isSameMonth,
  monthGrid,
  shiftDays,
  stepDate,
  weekStartFor,
  zoneOffset,
} from "./calendar-core";
import { fmt, formatDuration, formatTime, strings, zoneCity } from "./calendar-i18n";
import { type CalendarBaseProps, FIELD, FOCUS_RING, Icons, Rosette, ToolbarButton, useBrowserZone, useControllableState, useNow } from "./calendar-ui";
import { MiniCalendar } from "./mini-calendar";

export type BookingDetails = {
  start: Date;
  end: Date;
  duration: number;
  timeZone: string;
  name: string;
  email: string;
  notes: string;
};

export type BookingProps = Omit<CalendarBaseProps, "timeZone"> & {
  /** Who is met. */
  host: { name: string; role?: string; image?: string };
  /** The meeting's name. */
  title: string;
  description?: string;
  /** Where it happens: « Visio », an address… */
  location?: string;
  /** Lengths offered, in minutes. Default [30]. */
  durations?: number[];
  /** Open hours per weekday, in the host's zone. */
  hours: WeeklyHours;
  /** The host's IANA zone. */
  hostTimeZone: string;
  /** Times already taken. */
  busy?: { start: Date; end: Date }[];
  /** Days the host is away (`yyyy-MM-dd`, host's zone). */
  closedDays?: string[];
  /** No booking sooner than this, in minutes. Default 120. */
  minNoticeMinutes?: number;
  /** How far ahead one may book, in days. Default 60. */
  daysAhead?: number;
  /** Gap between start times. Default: the length. */
  step?: number;
  /** The visitor's zone. Controlled; default: the browser's. */
  timeZone?: string;
  defaultTimeZone?: string;
  onTimeZoneChange?: (zone: string) => void;
  /** Called on confirm. Throw (or reject) to show an error and stay on the form. */
  onBook?: (details: BookingDetails) => void | Promise<void>;
  className?: string;
};

/** Zones offered by default, around the world, Africa first. */
export const BOOKING_ZONES = [
  "Africa/Porto-Novo",
  "Africa/Lagos",
  "Africa/Abidjan",
  "Africa/Dakar",
  "Africa/Casablanca",
  "Africa/Cairo",
  "Africa/Nairobi",
  "Africa/Johannesburg",
  "Europe/London",
  "Europe/Paris",
  "Europe/Berlin",
  "Europe/Istanbul",
  "Asia/Dubai",
  "Asia/Kolkata",
  "Asia/Singapore",
  "Asia/Tokyo",
  "Australia/Sydney",
  "America/Sao_Paulo",
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "America/Los_Angeles",
  "America/Montreal",
  "Pacific/Auckland",
  "UTC",
];

export function Booking({
  host,
  title,
  description,
  location,
  durations = [30],
  hours,
  hostTimeZone,
  busy,
  closedDays,
  minNoticeMinutes = 120,
  daysAhead = 60,
  step,
  timeZone,
  defaultTimeZone,
  onTimeZoneChange,
  onBook,
  locale = "fr",
  weekStartsOn,
  className,
}: BookingProps) {
  const t = strings(locale);
  const fr = locale === "fr";
  const now = useNow(60_000);
  const browser = useBrowserZone();
  const [zone, setZone] = useControllableState<string | undefined>(timeZone, defaultTimeZone, onTimeZoneChange as ((z: string | undefined) => void) | undefined);
  const viewer = zone ?? browser;
  const [duration, setDuration] = React.useState(durations[0]);
  const [pickedDay, setDay] = React.useState<Date | null>(null);
  const [month, setMonth] = React.useState<Date>(() => new Date());
  const [slot, setSlot] = React.useState<Date | null>(null);
  const [stage, setStage] = React.useState<"pick" | "details" | "done">("pick");
  const [sending, setSending] = React.useState(false);
  const [failure, setFailure] = React.useState<string | null>(null);
  const [details, setDetails] = React.useState({ name: "", email: "", notes: "" });
  const [touched, setTouched] = React.useState(false);
  const firstField = React.useRef<HTMLInputElement>(null);
  const heading = React.useRef<HTMLHeadingElement>(null);

  const slotsFor = React.useCallback(
    (d: Date) =>
      viewer && now
        ? availableSlots({ day: d, hours, duration, step, busy, hostZone: hostTimeZone, viewerZone: viewer, now, minNoticeMinutes, closedDays })
        : [],
    [viewer, now, hours, duration, step, busy, hostTimeZone, minNoticeMinutes, closedDays],
  );

  // Which days of the shown month have open times.
  const openDays = React.useMemo(() => {
    const set = new Set<string>();
    if (!viewer || !now) return set;
    const limit = dayKey(shiftDays(now, daysAhead, viewer), viewer);
    for (const d of monthGrid(month, weekStartsOn ?? weekStartFor(locale), viewer).flat()) {
      if (!isSameMonth(d, month, viewer)) continue;
      const key = dayKey(d, viewer);
      if (key > limit) continue;
      if (slotsFor(d).length) set.add(key);
    }
    return set;
  }, [month, viewer, now, slotsFor, daysAhead, weekStartsOn, locale]);

  // Until the visitor picks one, the first open day of the month is shown.
  const day = pickedDay ?? (viewer && openDays.size ? fromDayKey([...openDays].sort()[0], viewer) : null);

  const slots = day && viewer ? slotsFor(day) : [];
  const valid = { name: details.name.trim().length > 1, email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(details.email.trim()) };

  React.useEffect(() => {
    if (stage === "details") firstField.current?.focus();
    if (stage === "done") heading.current?.focus();
  }, [stage]);

  const confirm = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (!slot || !viewer || !valid.name || !valid.email) return;
    setSending(true);
    setFailure(null);
    try {
      await onBook?.({ start: slot, end: new Date(slot.getTime() + duration * 60_000), duration, timeZone: viewer, ...details });
      setStage("done");
    } catch {
      setFailure(fr ? "La réservation n'a pas abouti. Ce créneau vient peut-être d'être pris : choisis-en un autre." : "The booking failed. This time may have just been taken: pick another one.");
    } finally {
      setSending(false);
    }
  };

  if (!viewer) return <div className={cn("h-[520px] rounded-xl bg-surface-1", className)} aria-busy="true" />;

  const when = slot ? `${fmt(slot, locale, viewer, { weekday: "long", day: "numeric", month: "long" })}, ${formatTime(slot, locale, viewer)} – ${formatTime(new Date(slot.getTime() + duration * 60_000), locale, viewer)}` : "";
  const zoneLabel = `${zoneCity(viewer)} (${formatOffset(zoneOffset(slot ?? new Date(), viewer))})`;

  const info = (
    <div
      className={cn(
        "grid content-start gap-4 p-5",
        stage === "pick" ? "@[40rem]:col-span-2 @[40rem]:shadow-[inset_0_-1px_0_var(--border)] @[56rem]:col-span-1 @[56rem]:shadow-[inset_-1px_0_0_var(--border)]" : "@[40rem]:shadow-[inset_-1px_0_0_var(--border)]",
      )}
    >
      <div className="flex items-center gap-3">
        {host.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={host.image} alt="" className="size-10 rounded-full object-cover" />
        ) : (
          <span aria-hidden="true" className="grid size-10 place-items-center rounded-full bg-[color-mix(in_srgb,var(--primary)_20%,transparent)] text-sm font-semibold">
            {host.name
              .split(/\s+/)
              .map((w) => w.charAt(0))
              .slice(0, 2)
              .join("")
              .toUpperCase()}
          </span>
        )}
        <div className="min-w-0">
          <p className="truncate text-[13px] font-medium">{host.name}</p>
          {host.role && <p className="truncate text-[12px] text-muted-foreground">{host.role}</p>}
        </div>
      </div>
      <div className="grid gap-1.5">
        <h2 className="text-xl font-semibold tracking-[-0.02em]">{title}</h2>
        {description && <p className="text-[13px] leading-relaxed text-muted-foreground">{description}</p>}
      </div>
      <ul className="grid gap-2 text-[13px]">
        <li className="flex items-center gap-2.5 text-muted-foreground">
          {Icons.clock()}
          {durations.length > 1 ? (
            <span role="radiogroup" aria-label={fr ? "Durée" : "Length"} className="flex flex-wrap gap-1">
              {durations.map((d) => (
                <button
                  key={d}
                  type="button"
                  role="radio"
                  aria-checked={d === duration}
                  disabled={stage !== "pick"}
                  onClick={() => {
                    setDuration(d);
                    setSlot(null);
                  }}
                  className={cn(
                    "h-7 cursor-pointer rounded-md bg-surface-2 px-2.5 text-[12px] font-medium text-muted-foreground transition-colors hover:text-foreground aria-checked:bg-foreground aria-checked:text-background disabled:cursor-default",
                    FOCUS_RING,
                  )}
                >
                  {formatDuration(d, locale)}
                </button>
              ))}
            </span>
          ) : (
            <span>{formatDuration(duration, locale)}</span>
          )}
        </li>
        {location && (
          <li className="flex items-center gap-2.5 text-muted-foreground">
            {Icons.video()}
            <span className="text-foreground">{location}</span>
          </li>
        )}
        <li className="flex items-center gap-2.5 text-muted-foreground">
          {Icons.globe()}
          <ZoneSelect value={viewer} onChange={(z) => setZone(z)} locale={locale} label={t.timeZone} disabled={stage === "done"} />
        </li>
      </ul>
      {stage === "details" && slot && (
        <div className="grid gap-1 rounded-lg bg-surface-2 p-3 text-[13px]">
          <span className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">{fr ? "Ton créneau" : "Your time"}</span>
          <span className="font-medium first-letter:uppercase">{when}</span>
        </div>
      )}
    </div>
  );

  return (
    <section aria-label={title} className={cn("@container overflow-hidden rounded-xl bg-surface-1 text-foreground", className)}>
      {stage === "pick" && (
        <div className="grid @[40rem]:grid-cols-[minmax(0,1fr)_210px] @[56rem]:grid-cols-[260px_minmax(0,1fr)_220px]">
          {info}
          <div className="grid content-start justify-center gap-2 p-5">
            <h3 className="text-[13px] font-semibold">{fr ? "Choisis un jour" : "Pick a day"}</h3>
            <MiniCalendar
              locale={locale}
              timeZone={viewer}
              weekStartsOn={weekStartsOn}
              value={day}
              onChange={(d) => {
                setDay(d);
                setSlot(null);
              }}
              month={month}
              onMonthChange={setMonth}
              isDisabled={(d) => !openDays.has(dayKey(d, viewer))}
              className="w-fit"
            />
            {openDays.size === 0 && now && (
              <p className="text-[13px] text-muted-foreground">
                {fr ? "Aucun créneau ce mois-ci." : "No time left this month."}{" "}
                <button type="button" onClick={() => setMonth(stepDate(month, "month", 1, viewer))} className={cn("cursor-pointer font-medium text-foreground underline underline-offset-4", FOCUS_RING)}>
                  {fr ? "Mois suivant" : "Next month"}
                </button>
              </p>
            )}
          </div>
          <div className="grid content-start gap-2 p-5 pt-0 @[40rem]:pt-5 @[40rem]:shadow-[inset_1px_0_0_var(--border)]">
            <h3 className="text-[13px] font-semibold first-letter:uppercase" aria-live="polite">
              {day ? fmt(day, locale, viewer, { weekday: "long", day: "numeric", month: "long" }) : fr ? "Choisis un jour" : "Pick a day"}
            </h3>
            {day && slots.length === 0 && <p className="text-[13px] text-muted-foreground">{fr ? "Plus de créneau ce jour-là." : "No time left that day."}</p>}
            <ul aria-label={fr ? "Créneaux disponibles" : "Available times"} className="grid max-h-[388px] grid-cols-3 gap-1.5 overflow-y-auto [scrollbar-width:thin] @[40rem]:grid-cols-1">
              {slots.map((s) => (
                <li key={s.getTime()}>
                  <button
                    type="button"
                    onClick={() => {
                      setSlot(s);
                      setStage("details");
                    }}
                    aria-label={`${fmt(s, locale, viewer, { weekday: "long", day: "numeric", month: "long" })}, ${formatTime(s, locale, viewer)}`}
                    className={cn(
                      "h-10 w-full cursor-pointer rounded-lg bg-[color-mix(in_srgb,var(--primary)_10%,transparent)] text-[13px] font-semibold text-[color-mix(in_srgb,var(--primary)_62%,var(--foreground))] tabular-nums transition-colors hover:bg-primary hover:text-primary-foreground motion-reduce:transition-none",
                      FOCUS_RING,
                    )}
                  >
                    {formatTime(s, locale, viewer)}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {stage === "details" && (
        <div className="grid @[40rem]:grid-cols-[260px_minmax(0,1fr)]">
          {info}
          <form onSubmit={confirm} noValidate className="grid content-start gap-4 p-5">
            <div className="flex items-center gap-2">
              <ToolbarButton onClick={() => setStage("pick")} className="-ml-2 text-muted-foreground">
                {Icons.back()}
                {fr ? "Retour" : "Back"}
              </ToolbarButton>
            </div>
            <h3 className="text-base font-semibold">{fr ? "Tes coordonnées" : "Your details"}</h3>
            <Field label={fr ? "Nom complet" : "Full name"} error={touched && !valid.name ? (fr ? "Indique ton nom." : "Enter your name.") : null}>
              {(props) => (
                <input ref={firstField} {...props} autoComplete="name" value={details.name} onChange={(e) => setDetails({ ...details, name: e.target.value })} className={cn(FIELD, "h-10 px-3")} />
              )}
            </Field>
            <Field label={fr ? "E-mail" : "Email"} error={touched && !valid.email ? (fr ? "Indique une adresse e-mail valide." : "Enter a valid email address.") : null}>
              {(props) => (
                <input {...props} type="email" autoComplete="email" value={details.email} onChange={(e) => setDetails({ ...details, email: e.target.value })} className={cn(FIELD, "h-10 px-3")} />
              )}
            </Field>
            <Field label={fr ? "Quelque chose à préparer ? (facultatif)" : "Anything to prepare? (optional)"}>
              {(props) => (
                <textarea {...props} rows={3} value={details.notes} onChange={(e) => setDetails({ ...details, notes: e.target.value })} className={cn(FIELD, "min-h-20 resize-y px-3 py-2.5")} />
              )}
            </Field>
            {failure && (
              <p role="alert" className="text-[13px] text-destructive">
                {failure}
              </p>
            )}
            <div className="flex items-center justify-end gap-2">
              <button
                type="submit"
                aria-busy={sending || undefined}
                disabled={sending}
                className={cn(
                  "inline-flex h-10 cursor-pointer items-center rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground transition-colors hover:bg-[color-mix(in_oklab,var(--primary),black_12%)] disabled:cursor-progress disabled:opacity-70",
                  FOCUS_RING,
                )}
              >
                {sending ? (fr ? "Réservation…" : "Booking…") : fr ? "Confirmer la réservation" : "Confirm booking"}
              </button>
            </div>
          </form>
        </div>
      )}

      {stage === "done" && slot && (
        <div className="mx-auto grid max-w-md justify-items-center gap-4 px-5 py-12 text-center">
          <Rosette size={52} />
          <h2 ref={heading} tabIndex={-1} className="text-xl font-semibold tracking-[-0.02em] outline-none">
            {fr ? "C'est réservé" : "You're booked"}
          </h2>
          <p className="text-[13px] text-muted-foreground">
            {fr ? `Une invitation part vers ${details.email}.` : `An invitation is on its way to ${details.email}.`}
          </p>
          <dl className="grid w-full gap-2 rounded-xl bg-surface-2 p-4 text-left text-[13px]">
            {[
              [fr ? "Quoi" : "What", `${title} · ${host.name}`],
              [fr ? "Quand" : "When", when],
              [t.timeZone, zoneLabel],
              ...(location ? [[fr ? "Où" : "Where", location]] : []),
            ].map(([k, v]) => (
              <div key={k} className="grid grid-cols-[88px_minmax(0,1fr)] gap-2">
                <dt className="text-muted-foreground">{k}</dt>
                <dd className="font-medium first-letter:uppercase">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="flex flex-wrap justify-center gap-2">
            <a
              href={icsHref({ title: `${title} · ${host.name}`, start: slot, end: new Date(slot.getTime() + duration * 60_000), location, description })}
              download="reservation.ics"
              className={cn("inline-flex h-9 items-center gap-2 rounded-md bg-surface-2 px-3.5 text-[13px] font-medium hover:bg-surface-3", FOCUS_RING)}
            >
              {Icons.calendar()}
              {fr ? "Ajouter à mon agenda" : "Add to my calendar"}
            </a>
            <ToolbarButton
              className="h-9"
              onClick={() => {
                setStage("pick");
                setSlot(null);
                setTouched(false);
              }}
            >
              {fr ? "Réserver un autre créneau" : "Book another time"}
            </ToolbarButton>
          </div>
        </div>
      )}
    </section>
  );
}

function Field({ label, error, children }: { label: string; error?: string | null; children: (props: { id: string; "aria-invalid"?: boolean; "aria-describedby"?: string }) => React.ReactNode }) {
  const id = React.useId();
  return (
    <div className="grid gap-1.5">
      <label htmlFor={id} className="text-[13px] font-medium">
        {label}
      </label>
      {children({ id, "aria-invalid": error ? true : undefined, "aria-describedby": error ? `${id}-error` : undefined })}
      {error && (
        <p id={`${id}-error`} className="text-[12px] text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

function ZoneSelect({ value, onChange, locale, label, disabled }: { value: string; onChange: (z: string) => void; locale: "fr" | "en"; label: string; disabled?: boolean }) {
  const zones = React.useMemo(() => {
    const list = BOOKING_ZONES.includes(value) ? BOOKING_ZONES : [value, ...BOOKING_ZONES];
    const now = new Date();
    return list
      .map((z) => ({ value: z, offset: zoneOffset(now, z), label: `${zoneCity(z)} (${formatOffset(zoneOffset(now, z))})` }))
      .sort((a, b) => a.offset - b.offset || a.label.localeCompare(b.label, locale));
  }, [value, locale]);
  return (
    <Select.Root value={value} items={zones} onValueChange={(v) => onChange(String(v))} disabled={disabled}>
      <Select.Trigger aria-label={label} className={cn("-ml-1 flex h-8 min-w-0 cursor-pointer items-center gap-1 rounded-md px-1 text-left text-foreground hover:bg-accent disabled:cursor-default disabled:hover:bg-transparent", FOCUS_RING)}>
        <Select.Value className="truncate" />
        <Select.Icon className="text-muted-foreground">{Icons.down("size-3.5")}</Select.Icon>
      </Select.Trigger>
      <Select.Portal>
        <Select.Positioner sideOffset={6} alignItemWithTrigger={false} className="z-50 outline-none">
          <Select.Popup className="max-h-[min(320px,var(--available-height))] min-w-56 origin-(--transform-origin) overflow-y-auto rounded-lg bg-popover p-1 text-popover-foreground ring-1 ring-border outline-none transition-[opacity,scale] duration-150 data-ending-style:scale-[0.97] data-ending-style:opacity-0 data-starting-style:scale-[0.97] data-starting-style:opacity-0 motion-reduce:transition-none">
            <Select.List>
              {zones.map((z) => (
                <Select.Item
                  key={z.value}
                  value={z.value}
                  className="flex h-8 cursor-pointer items-center justify-between gap-3 rounded-md px-2.5 text-[13px] outline-none select-none data-highlighted:bg-accent data-selected:font-semibold"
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

/** A one-event iCalendar file as a data URL. */
export function icsHref(e: { title: string; start: Date; end: Date; location?: string; description?: string }): string {
  const stamp = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/[,;]/g, (c) => `\\${c}`);
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Dahomey//Booking//FR",
    "BEGIN:VEVENT",
    `UID:${stamp(e.start)}-${Math.random().toString(36).slice(2)}@dahomey`,
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(e.start)}`,
    `DTEND:${stamp(e.end)}`,
    `SUMMARY:${esc(e.title)}`,
    ...(e.location ? [`LOCATION:${esc(e.location)}`] : []),
    ...(e.description ? [`DESCRIPTION:${esc(e.description)}`] : []),
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return `data:text/calendar;charset=utf-8,${encodeURIComponent(lines.join("\r\n"))}`;
}
