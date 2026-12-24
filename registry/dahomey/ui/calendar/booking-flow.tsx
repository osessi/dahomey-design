/*
 * BookingFlow: a complete appointment page in steps. The visitor picks a service (length and
 * price), optionally a person, a day and a time (listed in their own zone, which they can
 * change), gives their details, reviews, and confirms. The confirmation offers a calendar
 * file (.ics) built in the browser.
 *
 * Open hours come from an `Availability` (see availability-editor): the business's, or each
 * staff member's own. Booking itself is yours: `onBook` may be async; a thrown error is shown
 * and the visitor stays on the review step.
 */
"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { type Availability, ZoneSelect, slotsFor } from "./availability-editor";
import { type CalendarLocale, type WeekDay, dayKey, formatOffset, fromDayKey, isSameMonth, monthGrid, shiftDays, stepDate, weekStartFor, zoneOffset } from "./calendar-core";
import { fmt, formatDuration, formatTime, zoneCity } from "./calendar-i18n";
import { FIELD, FOCUS_RING, Icons, Rosette, ToolbarButton, useBrowserZone, useControllableState, useNow } from "./calendar-ui";
import { MiniCalendar } from "./mini-calendar";

export type BookingService = {
  id: string;
  name: string;
  /** Minutes. */
  duration: number;
  /** In the currency's main unit (XOF has no cents). */
  price: number;
  description?: string;
};

export type StaffMember = {
  id: string;
  name: string;
  role?: string;
  image?: string;
  /** Services this person does. Default: all. */
  serviceIds?: string[];
  /** Their own hours. Default: the business's. */
  availability?: Availability;
};

export type FlowBooking = {
  service: BookingService;
  /** The person, or null when there is no staff choice. With « no preference », the first one free. */
  staff: StaffMember | null;
  start: Date;
  end: Date;
  /** The visitor's zone. */
  timeZone: string;
  name: string;
  /** International form: `+229 0197000000` (code, a space, the digits typed). */
  phone: string;
  email: string;
  note: string;
};

export type BookingFlowProps = {
  business: { name: string; address?: string };
  /** Optional art for the header (a sector figure). Decorative, hidden on narrow widths. */
  illustration?: React.ReactNode;
  services: BookingService[];
  /** People to choose from. Without them the staff step is skipped. */
  staff?: StaffMember[];
  /** The business's open hours. */
  availability: Availability;
  /** Times already taken; with `staffId`, only for that person. */
  busy?: { start: Date; end: Date; staffId?: string }[];
  /** ISO 4217 code. Default "XOF". */
  currency?: string;
  /** No booking sooner than this, in minutes. Default 60. */
  minNoticeMinutes?: number;
  /** How far ahead one may book, in days. Default 60. */
  daysAhead?: number;
  /** Gap between start times, minutes. Default 30. */
  step?: number;
  /** The visitor's zone. Controlled; default: the browser's. */
  timeZone?: string;
  defaultTimeZone?: string;
  onTimeZoneChange?: (zone: string) => void;
  /** Country codes offered for the phone number. */
  phoneCodes?: string[];
  /** Default "+229" (Benin). */
  defaultPhoneCode?: string;
  /** Called on confirm. Throw (or reject) to show an error. */
  onBook?: (booking: FlowBooking) => void | Promise<void>;
  locale?: CalendarLocale;
  weekStartsOn?: WeekDay;
  className?: string;
};

type Step = "service" | "staff" | "slot" | "details" | "review" | "done";

const ANY = "__any__";
const TAG: Record<CalendarLocale, string> = { fr: "fr-FR", en: "en-US" };
const PHONE_CODES = ["+229", "+228", "+225", "+226", "+227", "+221", "+234", "+233", "+237", "+33", "+32", "+1"];

/** `15 000 F CFA` (fr) / `F CFA 15,000` (en). */
export function formatPrice(amount: number, currency: string, locale: CalendarLocale): string {
  return new Intl.NumberFormat(TAG[locale], { style: "currency", currency }).format(amount);
}

/* ------------------------------------------------------------------- ics */

/** RFC 5545 folding: lines of at most 75 octets, continued with a space. */
function fold(line: string): string {
  const enc = new TextEncoder();
  if (enc.encode(line).length <= 75) return line;
  const out: string[] = [];
  let current = "";
  let bytes = 0;
  for (const ch of line) {
    const size = enc.encode(ch).length;
    const limit = out.length ? 74 : 75;
    if (bytes + size > limit) {
      out.push(current);
      current = "";
      bytes = 0;
    }
    current += ch;
    bytes += size;
  }
  out.push(current);
  return out.join("\r\n ");
}

const icsText = (s: string) => s.replace(/\\/g, "\\\\").replace(/\r?\n/g, "\\n").replace(/[,;]/g, (c) => `\\${c}`);
const icsStamp = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

/** A valid one-event iCalendar file (RFC 5545): UTC times, escaped text, folded lines, CRLF. */
export function buildIcs(event: { title: string; start: Date; end: Date; location?: string; description?: string; uid?: string }, stamp = new Date()): string {
  const uid = event.uid ?? `${icsStamp(event.start)}-${Math.random().toString(36).slice(2, 10)}@dahomey`;
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Dahomey//Booking flow//FR",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${uid}`,
    `DTSTAMP:${icsStamp(stamp)}`,
    `DTSTART:${icsStamp(event.start)}`,
    `DTEND:${icsStamp(event.end)}`,
    `SUMMARY:${icsText(event.title)}`,
    ...(event.location ? [`LOCATION:${icsText(event.location)}`] : []),
    ...(event.description ? [`DESCRIPTION:${icsText(event.description)}`] : []),
    "STATUS:CONFIRMED",
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return `${lines.map(fold).join("\r\n")}\r\n`;
}

/* ------------------------------------------------------------------ flow */

export function BookingFlow({
  business,
  illustration,
  services,
  staff,
  availability,
  busy = [],
  currency = "XOF",
  minNoticeMinutes = 60,
  daysAhead = 60,
  step: slotStep = 30,
  timeZone,
  defaultTimeZone,
  onTimeZoneChange,
  phoneCodes = PHONE_CODES,
  defaultPhoneCode = "+229",
  onBook,
  locale = "fr",
  weekStartsOn,
  className,
}: BookingFlowProps) {
  const fr = locale === "fr";
  const now = useNow();
  const browser = useBrowserZone();
  const [zone, setZone] = useControllableState<string | undefined>(timeZone, defaultTimeZone, onTimeZoneChange as ((z: string | undefined) => void) | undefined);
  const viewer = zone ?? browser;
  const hasStaff = Boolean(staff?.length);
  const steps: Exclude<Step, "done">[] = hasStaff ? ["service", "staff", "slot", "details", "review"] : ["service", "slot", "details", "review"];

  const [stage, setStage] = React.useState<Step>("service");
  const [service, setService] = React.useState<BookingService | null>(null);
  const [staffId, setStaffId] = React.useState<string>(ANY);
  const [month, setMonth] = React.useState<Date>(() => new Date());
  const [pickedDay, setPickedDay] = React.useState<Date | null>(null);
  const [slot, setSlot] = React.useState<{ start: Date; staff: StaffMember | null } | null>(null);
  const [form, setForm] = React.useState({ name: "", code: defaultPhoneCode, phone: "", email: "", note: "" });
  const [touched, setTouched] = React.useState(false);
  const [pending, setPending] = React.useState(false);
  const [failure, setFailure] = React.useState<string | null>(null);
  const [booked, setBooked] = React.useState<FlowBooking | null>(null);
  const heading = React.useRef<HTMLHeadingElement>(null);
  const shown = React.useRef<Step>("service");

  React.useEffect(() => {
    // Move focus to the new step's heading, but not on first render.
    if (shown.current !== stage) heading.current?.focus();
    shown.current = stage;
  }, [stage]);

  const eligible = React.useMemo(() => (service && staff ? staff.filter((s) => !s.serviceIds || s.serviceIds.includes(service.id)) : []), [service, staff]);
  const candidates: (StaffMember | null)[] = hasStaff ? (staffId === ANY ? eligible : eligible.filter((s) => s.id === staffId)) : [null];

  /** Free times of a day, each with the person who takes it. */
  const freeOn = React.useCallback(
    (day: Date): { start: Date; staff: StaffMember | null }[] => {
      if (!service || !viewer || !now) return [];
      const map = new Map<number, StaffMember | null>();
      for (const person of candidates) {
        const av = person?.availability ?? availability;
        const taken = busy.filter((b) => !b.staffId || b.staffId === person?.id);
        for (const s of slotsFor(av, day, service.duration, viewer, { step: slotStep, busy: taken, now, minNoticeMinutes })) if (!map.has(s.getTime())) map.set(s.getTime(), person);
      }
      return [...map.entries()].sort((a, b) => a[0] - b[0]).map(([t, p]) => ({ start: new Date(t), staff: p }));
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [service, viewer, now, staffId, eligible, availability, busy, slotStep, minNoticeMinutes],
  );

  const openDays = React.useMemo(() => {
    const set = new Set<string>();
    if (!viewer || !now || stage !== "slot") return set;
    const limit = dayKey(shiftDays(now, daysAhead, viewer), viewer);
    for (const d of monthGrid(month, weekStartsOn ?? weekStartFor(locale), viewer).flat()) {
      if (!isSameMonth(d, month, viewer)) continue;
      const key = dayKey(d, viewer);
      if (key > limit) continue;
      if (freeOn(d).length) set.add(key);
    }
    return set;
  }, [viewer, now, stage, daysAhead, month, weekStartsOn, locale, freeOn]);

  const day = pickedDay ?? (viewer && openDays.size ? fromDayKey([...openDays].sort()[0], viewer) : null);
  const free = day ? freeOn(day) : [];

  const digits = form.phone.replace(/\D/g, "");
  const valid = {
    name: form.name.trim().length >= 2,
    phone: digits.length >= 6 && digits.length <= 15,
    email: form.email.trim() === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()),
  };

  if (!viewer) return <div className={cn("h-[560px] rounded-xl bg-surface-1", className)} aria-busy="true" />;

  const go = (s: Step) => {
    setFailure(null);
    setStage(s);
  };
  const index = stage === "done" ? steps.length : steps.indexOf(stage);
  const back = () => go(steps[Math.max(0, index - 1)]);
  const price = (p: number) => formatPrice(p, currency, locale);
  const end = slot && service ? new Date(slot.start.getTime() + service.duration * 60_000) : null;
  const when = slot && end ? `${fmt(slot.start, locale, viewer, { weekday: "long", day: "numeric", month: "long" })}, ${formatTime(slot.start, locale, viewer)} – ${formatTime(end, locale, viewer)}` : "";
  const zoneLabel = `${zoneCity(viewer)} (${formatOffset(zoneOffset(slot?.start ?? new Date(), viewer))})`;
  const chosenStaff = slot?.staff ?? (staffId !== ANY ? (staff?.find((s) => s.id === staffId) ?? null) : null);

  const LABELS: Record<Exclude<Step, "done">, string> = {
    service: fr ? "Prestation" : "Service",
    staff: fr ? "Personne" : "Person",
    slot: fr ? "Date et heure" : "Date & time",
    details: fr ? "Coordonnées" : "Details",
    review: fr ? "Vérification" : "Review",
  };

  const confirm = async () => {
    if (!service || !slot || !end) return;
    const booking: FlowBooking = {
      service,
      staff: hasStaff ? slot.staff : null,
      start: slot.start,
      end,
      timeZone: viewer,
      name: form.name.trim(),
      phone: `${form.code} ${digits}`,
      email: form.email.trim(),
      note: form.note.trim(),
    };
    setPending(true);
    setFailure(null);
    try {
      await onBook?.(booking);
      setBooked(booking);
      setStage("done");
    } catch {
      setFailure(
        fr
          ? "Le rendez-vous n'a pas pu être enregistré. Ce créneau vient peut-être d'être pris : réessaie ou choisis-en un autre."
          : "The appointment could not be saved. This time may have just been taken: try again or pick another one.",
      );
    } finally {
      setPending(false);
    }
  };

  const title = (text: string) => (
    <h3 ref={heading} tabIndex={-1} className="text-base font-semibold tracking-[-0.01em] outline-none">
      {text}
    </h3>
  );

  const backButton = index > 0 && stage !== "done" && (
    <ToolbarButton onClick={back} className="-ml-2 w-fit text-muted-foreground">
      {Icons.back()}
      {fr ? "Retour" : "Back"}
    </ToolbarButton>
  );

  const summary = service && stage !== "service" && stage !== "done" && (
    <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-muted-foreground">
      <span className="font-medium text-foreground">{service.name}</span>
      <span aria-hidden="true">·</span>
      <span>{formatDuration(service.duration, locale)}</span>
      <span aria-hidden="true">·</span>
      <span className="tabular-nums">{price(service.price)}</span>
      {hasStaff && index > 1 && (
        <>
          <span aria-hidden="true">·</span>
          <span>{chosenStaff ? (fr ? `avec ${chosenStaff.name}` : `with ${chosenStaff.name}`) : fr ? "première personne disponible" : "first available"}</span>
        </>
      )}
    </p>
  );

  return (
    <section aria-label={fr ? `Prendre rendez-vous : ${business.name}` : `Book an appointment: ${business.name}`} className={cn("@container overflow-hidden rounded-xl bg-surface-1 text-foreground", className)}>
      <header className="grid gap-4 p-5 pb-4 shadow-[inset_0_-1px_0_var(--border)]">
        <div className="flex items-center gap-4">
          {illustration && (
            <div aria-hidden="true" className="hidden h-16 w-20 shrink-0 @[34rem]:block [&_svg]:size-full">
              {illustration}
            </div>
          )}
          <div className="grid min-w-0 gap-0.5">
            <h2 className="text-xl font-semibold tracking-[-0.02em]">{business.name}</h2>
            {business.address && (
              <p className="flex items-center gap-1.5 text-[13px] text-muted-foreground">
                {Icons.pin("size-3.5")}
                {business.address}
              </p>
            )}
          </div>
        </div>
        {stage !== "done" && (
          <nav aria-label={fr ? "Étapes" : "Steps"}>
            <ol className="flex flex-wrap gap-x-1 gap-y-2">
              {steps.map((s, i) => {
                const current = s === stage;
                const doneStep = i < index;
                const content = (
                  <>
                    <span
                      aria-hidden="true"
                      className={cn(
                        "grid size-5 place-items-center rounded-full text-[11px] font-semibold tabular-nums",
                        current ? "bg-primary text-primary-foreground" : doneStep ? "bg-foreground text-background" : "bg-surface-3 text-muted-foreground",
                      )}
                    >
                      {i + 1}
                    </span>
                    <span className={cn(current ? "inline" : "hidden @[40rem]:inline")}>{LABELS[s]}</span>
                    <span className="sr-only">{current ? (fr ? " (étape en cours)" : " (current step)") : doneStep ? (fr ? " (faite)" : " (done)") : ""}</span>
                  </>
                );
                return (
                  <li key={s} aria-current={current ? "step" : undefined} className="flex items-center gap-1">
                    {doneStep ? (
                      <button type="button" onClick={() => go(s)} className={cn("flex h-7 cursor-pointer items-center gap-1.5 rounded-md px-1.5 text-[12px] font-medium text-muted-foreground hover:bg-accent hover:text-foreground", FOCUS_RING)}>
                        {content}
                      </button>
                    ) : (
                      <span className={cn("flex h-7 items-center gap-1.5 px-1.5 text-[12px] font-medium", current ? "text-foreground" : "text-muted-foreground")}>{content}</span>
                    )}
                    {i < steps.length - 1 && <span aria-hidden="true" className="h-px w-3 bg-border @[40rem]:w-5" />}
                  </li>
                );
              })}
            </ol>
          </nav>
        )}
      </header>

      <div className="grid gap-4 p-5">
        {backButton}
        {summary}

        {stage === "service" && (
          <>
            {title(fr ? "Choisis une prestation" : "Choose a service")}
            <ul className="grid gap-2 @[40rem]:grid-cols-2">
              {services.map((s) => (
                <li key={s.id}>
                  <button
                    type="button"
                    aria-pressed={service?.id === s.id}
                    onClick={() => {
                      if (service?.id !== s.id) {
                        setSlot(null);
                        setPickedDay(null);
                        setStaffId(ANY);
                      }
                      setService(s);
                      go(hasStaff ? "staff" : "slot");
                    }}
                    className={cn(
                      "grid h-full w-full cursor-pointer gap-1 rounded-lg bg-surface-2 p-4 text-left transition-colors hover:bg-surface-3 aria-pressed:bg-[color-mix(in_srgb,var(--primary)_12%,var(--surface-2,var(--background)))] motion-reduce:transition-none",
                      FOCUS_RING,
                    )}
                  >
                    <span className="flex items-baseline justify-between gap-3">
                      <span className="text-[14px] font-semibold">{s.name}</span>
                      <span className="shrink-0 text-[13px] font-semibold tabular-nums">{price(s.price)}</span>
                    </span>
                    <span className="flex items-center gap-1.5 text-[12px] text-muted-foreground">
                      {Icons.clock("size-3.5")}
                      {formatDuration(s.duration, locale)}
                    </span>
                    {s.description && <span className="text-[13px] leading-relaxed text-muted-foreground">{s.description}</span>}
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}

        {stage === "staff" && service && (
          <>
            {title(fr ? "Avec qui ?" : "With whom?")}
            <ul className="grid gap-2 @[40rem]:grid-cols-2">
              {[{ id: ANY, name: fr ? "Sans préférence" : "No preference", role: fr ? "La première personne disponible" : "The first person available" } as StaffMember, ...eligible].map((p) => (
                <li key={p.id}>
                  <button
                    type="button"
                    aria-pressed={staffId === p.id}
                    onClick={() => {
                      if (staffId !== p.id) {
                        setSlot(null);
                        setPickedDay(null);
                      }
                      setStaffId(p.id);
                      go("slot");
                    }}
                    className={cn(
                      "flex w-full cursor-pointer items-center gap-3 rounded-lg bg-surface-2 p-3 text-left transition-colors hover:bg-surface-3 aria-pressed:bg-[color-mix(in_srgb,var(--primary)_12%,var(--surface-2,var(--background)))] motion-reduce:transition-none",
                      FOCUS_RING,
                    )}
                  >
                    {p.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={p.image} alt="" className="size-10 rounded-full object-cover" />
                    ) : (
                      <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-full bg-surface-3 text-[13px] font-semibold">
                        {p.id === ANY ? Icons.users() : initials(p.name)}
                      </span>
                    )}
                    <span className="grid min-w-0">
                      <span className="truncate text-[14px] font-medium">{p.name}</span>
                      {p.role && <span className="truncate text-[12px] text-muted-foreground">{p.role}</span>}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}

        {stage === "slot" && service && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              {title(fr ? "Choisis un jour et une heure" : "Pick a day and a time")}
              <ZoneSelect value={viewer} onChange={(z) => setZone(z)} locale={locale} label={fr ? "Fuseau horaire" : "Time zone"} className="w-full @[34rem]:w-60" />
            </div>
            <div className="grid gap-5 @[40rem]:grid-cols-[auto_minmax(0,1fr)]">
              <div className="grid content-start justify-center gap-2">
                <MiniCalendar
                  locale={locale}
                  timeZone={viewer}
                  weekStartsOn={weekStartsOn}
                  value={day}
                  onChange={(d) => {
                    setPickedDay(d);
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
              <div className="grid content-start gap-2">
                <p className="text-[13px] font-semibold first-letter:uppercase" aria-live="polite">
                  {day ? fmt(day, locale, viewer, { weekday: "long", day: "numeric", month: "long" }) : fr ? "Choisis un jour" : "Pick a day"}
                  <span className="font-normal text-muted-foreground"> · {zoneLabel}</span>
                </p>
                {day && free.length === 0 && <p className="text-[13px] text-muted-foreground">{fr ? "Plus de créneau ce jour-là." : "No time left that day."}</p>}
                <ul aria-label={fr ? "Créneaux disponibles" : "Available times"} className="grid grid-cols-3 gap-1.5 @[28rem]:grid-cols-4 @[56rem]:grid-cols-5">
                  {free.map((s) => (
                    <li key={s.start.getTime()}>
                      <button
                        type="button"
                        aria-pressed={slot?.start.getTime() === s.start.getTime()}
                        aria-label={`${fmt(s.start, locale, viewer, { weekday: "long", day: "numeric", month: "long" })}, ${formatTime(s.start, locale, viewer)}${s.staff && staffId === ANY ? (fr ? `, avec ${s.staff.name}` : `, with ${s.staff.name}`) : ""}`}
                        onClick={() => {
                          setSlot(s);
                          go("details");
                        }}
                        className={cn(
                          "h-10 w-full cursor-pointer rounded-lg bg-[color-mix(in_srgb,var(--primary)_10%,transparent)] text-[13px] font-semibold text-[color-mix(in_srgb,var(--primary)_62%,var(--foreground))] tabular-nums transition-colors hover:bg-primary hover:text-primary-foreground aria-pressed:bg-primary aria-pressed:text-primary-foreground motion-reduce:transition-none",
                          FOCUS_RING,
                        )}
                      >
                        {formatTime(s.start, locale, viewer)}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </>
        )}

        {stage === "details" && (
          <form
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              setTouched(true);
              if (valid.name && valid.phone && valid.email) go("review");
            }}
            className="grid max-w-xl gap-4"
          >
            {title(fr ? "Tes coordonnées" : "Your details")}
            {when && <p className="text-[13px] font-medium first-letter:uppercase">{when}</p>}
            <Field label={fr ? "Nom complet" : "Full name"} error={touched && !valid.name ? (fr ? "Indique ton nom (deux lettres au moins)." : "Enter your name (two letters or more).") : null}>
              {(p) => <input {...p} autoComplete="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={cn(FIELD, "h-10 px-3")} />}
            </Field>
            <Field label={fr ? "Téléphone" : "Phone"} error={touched && !valid.phone ? (fr ? "Indique un numéro valide (6 à 15 chiffres)." : "Enter a valid number (6 to 15 digits).") : null}>
              {(p) => (
                <div className="flex gap-1.5">
                  <select
                    aria-label={fr ? "Indicatif du pays" : "Country code"}
                    value={form.code}
                    onChange={(e) => setForm({ ...form, code: e.target.value })}
                    className={cn(FIELD, "h-10 w-[5.5rem] shrink-0 cursor-pointer px-2 tabular-nums [color-scheme:light] dark:[color-scheme:dark]")}
                  >
                    {(phoneCodes.includes(form.code) ? phoneCodes : [form.code, ...phoneCodes]).map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                  <input {...p} type="tel" inputMode="tel" autoComplete="tel-national" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={cn(FIELD, "h-10 px-3 tabular-nums")} />
                </div>
              )}
            </Field>
            <Field label={fr ? "E-mail (facultatif)" : "Email (optional)"} error={touched && !valid.email ? (fr ? "Cette adresse e-mail n'est pas valide." : "This email address is not valid.") : null}>
              {(p) => <input {...p} type="email" autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={cn(FIELD, "h-10 px-3")} />}
            </Field>
            <Field label={fr ? "Une précision ? (facultatif)" : "Anything to add? (optional)"}>
              {(p) => <textarea {...p} rows={3} value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} className={cn(FIELD, "min-h-20 resize-y px-3 py-2.5")} />}
            </Field>
            <div className="flex justify-end">
              <PrimaryButton type="submit">{fr ? "Continuer" : "Continue"}</PrimaryButton>
            </div>
          </form>
        )}

        {stage === "review" && service && slot && (
          <div className="grid max-w-xl gap-4">
            {title(fr ? "Vérifie ton rendez-vous" : "Check your appointment")}
            <dl className="grid gap-0 rounded-xl bg-surface-2 text-[13px]">
              {(
                [
                  [fr ? "Prestation" : "Service", `${service.name} · ${formatDuration(service.duration, locale)}`, "service"],
                  ...(hasStaff ? [[fr ? "Avec" : "With", slot.staff?.name ?? "", "staff"]] : []),
                  [fr ? "Quand" : "When", when, "slot"],
                  [fr ? "Fuseau" : "Time zone", zoneLabel, "slot"],
                  [fr ? "Prix" : "Price", price(service.price), null],
                  [fr ? "Nom" : "Name", form.name.trim(), "details"],
                  [fr ? "Téléphone" : "Phone", `${form.code} ${form.phone.trim()}`, "details"],
                  ...(form.email.trim() ? [[fr ? "E-mail" : "Email", form.email.trim(), "details"]] : []),
                  ...(form.note.trim() ? [[fr ? "Précision" : "Note", form.note.trim(), "details"]] : []),
                ] as [string, string, Step | null][]
              ).map(([k, v, target], i) => (
                <div key={`${k}-${i}`} className="grid grid-cols-[96px_minmax(0,1fr)_auto] items-center gap-2 px-4 py-2.5 [&+&]:shadow-[inset_0_1px_0_var(--border)]">
                  <dt className="text-muted-foreground">{k}</dt>
                  <dd className="font-medium break-words first-letter:uppercase">{v}</dd>
                  {target ? (
                    <button type="button" onClick={() => go(target)} aria-label={fr ? `Modifier : ${k}` : `Change: ${k}`} className={cn("cursor-pointer rounded-sm text-[12px] font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline", FOCUS_RING)}>
                      {fr ? "Modifier" : "Change"}
                    </button>
                  ) : (
                    <span />
                  )}
                </div>
              ))}
            </dl>
            {failure && (
              <p role="alert" className="text-[13px] text-destructive">
                {failure}
              </p>
            )}
            <div className="flex justify-end">
              <PrimaryButton onClick={confirm} disabled={pending} aria-busy={pending || undefined}>
                {pending ? (fr ? "Confirmation…" : "Confirming…") : fr ? "Confirmer le rendez-vous" : "Confirm appointment"}
              </PrimaryButton>
            </div>
          </div>
        )}

        {stage === "done" && booked && (
          <div className="mx-auto grid w-full max-w-md justify-items-center gap-4 py-8 text-center">
            <Rosette size={52} />
            <h3 ref={heading} tabIndex={-1} className="text-xl font-semibold tracking-[-0.02em] outline-none">
              {fr ? "Rendez-vous confirmé" : "Appointment confirmed"}
            </h3>
            <p className="text-[13px] text-muted-foreground">
              {fr ? `À bientôt, ${booked.name.split(/\s+/)[0]}. Garde ce récapitulatif.` : `See you soon, ${booked.name.split(/\s+/)[0]}. Keep this summary.`}
            </p>
            <dl className="grid w-full gap-2 rounded-xl bg-surface-2 p-4 text-left text-[13px]">
              {[
                [fr ? "Quoi" : "What", `${booked.service.name} · ${price(booked.service.price)}`],
                ...(booked.staff ? [[fr ? "Avec" : "With", booked.staff.name]] : []),
                [fr ? "Quand" : "When", when],
                [fr ? "Fuseau" : "Time zone", zoneLabel],
                ...(business.address ? [[fr ? "Où" : "Where", `${business.name}, ${business.address}`]] : []),
              ].map(([k, v]) => (
                <div key={k} className="grid grid-cols-[88px_minmax(0,1fr)] gap-2">
                  <dt className="text-muted-foreground">{k}</dt>
                  <dd className="font-medium first-letter:uppercase">{v}</dd>
                </div>
              ))}
            </dl>
            <div className="flex flex-wrap justify-center gap-2">
              <a
                href={`data:text/calendar;charset=utf-8,${encodeURIComponent(
                  buildIcs({
                    title: `${booked.service.name} · ${business.name}`,
                    start: booked.start,
                    end: booked.end,
                    location: business.address ? `${business.name}, ${business.address}` : business.name,
                    description: [booked.staff ? (fr ? `Avec ${booked.staff.name}` : `With ${booked.staff.name}`) : "", `${fr ? "Prix" : "Price"} : ${price(booked.service.price)}`, booked.note]
                      .filter(Boolean)
                      .join("\n"),
                  }),
                )}`}
                download={fr ? "rendez-vous.ics" : "appointment.ics"}
                className={cn("inline-flex h-9 items-center gap-2 rounded-md bg-surface-2 px-3.5 text-[13px] font-medium hover:bg-surface-3", FOCUS_RING)}
              >
                {Icons.calendar()}
                {fr ? "Ajouter à mon agenda" : "Add to my calendar"}
              </a>
              <ToolbarButton
                className="h-9"
                onClick={() => {
                  setSlot(null);
                  setPickedDay(null);
                  setTouched(false);
                  setBooked(null);
                  go("service");
                }}
              >
                {fr ? "Prendre un autre rendez-vous" : "Book another appointment"}
              </ToolbarButton>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

const initials = (name: string) =>
  name
    .split(/\s+/)
    .map((w) => w.charAt(0))
    .slice(0, 2)
    .join("")
    .toUpperCase();

function PrimaryButton({ className, ...props }: React.ComponentProps<"button">) {
  return (
    <button
      type="button"
      className={cn(
        "inline-flex h-10 cursor-pointer items-center rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground transition-colors hover:bg-[color-mix(in_oklab,var(--primary),black_12%)] disabled:cursor-progress disabled:opacity-70 motion-reduce:transition-none",
        FOCUS_RING,
        className,
      )}
      {...props}
    />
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
