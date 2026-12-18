"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Agenda } from "@/registry/dahomey/ui/calendar/agenda";
import { Booking } from "@/registry/dahomey/ui/calendar/booking";
import { type CalendarEvent, dayStart, shiftDays, weekDays } from "@/registry/dahomey/ui/calendar/calendar-core";
import { CalendarDay } from "@/registry/dahomey/ui/calendar/calendar-day";
import { CalendarMonth } from "@/registry/dahomey/ui/calendar/calendar-month";
import { useNow } from "@/registry/dahomey/ui/calendar/calendar-ui";
import { CalendarWeek } from "@/registry/dahomey/ui/calendar/calendar-week";
import { DatePicker } from "@/registry/dahomey/ui/calendar/date-picker";
import { DateRangePicker } from "@/registry/dahomey/ui/calendar/date-range-picker";
import { EventCalendar } from "@/registry/dahomey/ui/calendar/event-calendar";
import { EventDialog } from "@/registry/dahomey/ui/calendar/event-dialog";
import { MiniCalendar } from "@/registry/dahomey/ui/calendar/mini-calendar";
import { TimeGrid } from "@/registry/dahomey/ui/calendar/time-grid";
import { SAMPLE_CALENDARS, SAMPLE_HOURS, sampleEvents } from "./sample-events";

export type DemoSize = "full" | "card";

/** A live demo of one calendar item, with sample events around today. */
export function CalDemo({ slug, size = "full", locale = "fr" }: { slug: string; size?: DemoSize; locale?: "fr" | "en" }) {
  const now = useNow();
  const height = size === "card" ? "h-[420px]" : "h-[640px]";
  if (!now) return <div aria-busy="true" className={cn("rounded-xl bg-surface-1", slug.includes("picker") || slug === "event-dialog" ? "h-24" : height)} />;
  return <Demo slug={slug} size={size} now={now} locale={locale} />;
}

function Demo({ slug, size, now, locale }: { slug: string; size: DemoSize; now: Date; locale: "fr" | "en" }) {
  const [events, setEvents] = React.useState<CalendarEvent[]>(() => sampleEvents(now));
  const card = size === "card";
  const grid = card ? "h-[420px]" : "h-[620px]";
  const common = { locale, events, onEventsChange: setEvents };

  switch (slug) {
    case "event-calendar":
      return <EventCalendar {...common} calendars={SAMPLE_CALENDARS} defaultView="week" viewClassName={card ? "h-[460px]" : "h-[680px]"} />;
    case "calendar-month":
      return <CalendarMonth {...common} gridClassName={card ? "h-[420px]" : "h-[620px]"} />;
    case "calendar-week":
      return <CalendarWeek {...common} gridClassName={grid} />;
    case "calendar-day":
      return <CalendarDay {...common} days={card ? 1 : 3} gridClassName={grid} />;
    case "time-grid":
      return <TimeGridDemo events={events} setEvents={setEvents} now={now} locale={locale} className={grid} />;
    case "agenda":
      return <Agenda {...common} days={21} listClassName={card ? "max-h-[420px]" : "max-h-[620px]"} />;
    case "mini-calendar":
      return (
        <div className="flex flex-wrap items-start justify-center gap-6 rounded-xl bg-surface-1 p-5">
          <MiniCalendar locale={locale} defaultValue={now} isMarked={(d) => events.some((e) => !e.recurrence && dayStart(e.start).getTime() === dayStart(d).getTime())} />
          {!card && <MiniCalendar locale={locale} mode="range" numberOfMonths={2} defaultValue={{ from: shiftDays(dayStart(now), 2), to: shiftDays(dayStart(now), 9) }} />}
        </div>
      );
    case "date-picker":
      return (
        <div className="grid justify-items-start gap-2 rounded-xl bg-surface-1 p-5">
          <label className="text-[13px] font-medium" id="dp-demo-label">
            Échéance
          </label>
          <DatePicker locale={locale} aria-labelledby="dp-demo-label" clearable defaultValue={shiftDays(dayStart(now), 3)} />
        </div>
      );
    case "date-range-picker":
      return (
        <div className="grid justify-items-start gap-2 rounded-xl bg-surface-1 p-5">
          <label className="text-[13px] font-medium" id="drp-demo-label">
            Période
          </label>
          <DateRangePicker locale={locale} aria-labelledby="drp-demo-label" defaultValue={{ from: shiftDays(dayStart(now), -6), to: dayStart(now) }} />
        </div>
      );
    case "booking":
      return (
        <Booking
          locale={locale}
          host={{ name: "Afi Mensah", role: "Conseillère produit" }}
          title="Premier échange"
          description="Trente minutes pour comprendre ton besoin et voir si on peut t'aider."
          location="Visio"
          durations={[15, 30, 60]}
          hostTimeZone="Africa/Porto-Novo"
          hours={SAMPLE_HOURS}
          busy={events.filter((e) => !e.allDay && !e.recurrence)}
          onBook={() => new Promise((r) => setTimeout(r, 700))}
        />
      );
    case "event-dialog":
      return <DialogDemo events={events} setEvents={setEvents} locale={locale} />;
    default:
      return null;
  }
}

function TimeGridDemo({
  events,
  setEvents,
  now,
  locale,
  className,
}: {
  events: CalendarEvent[];
  setEvents: React.Dispatch<React.SetStateAction<CalendarEvent[]>>;
  now: Date;
  locale: "fr" | "en";
  className: string;
}) {
  const days = React.useMemo(() => weekDays(now, 1).slice(0, 5), [now]);
  return (
    <TimeGrid
      locale={locale}
      days={days}
      events={events}
      className={className}
      label="Semaine de travail"
      onCreate={(d) => setEvents((list) => [...list, { id: `n-${list.length}-${d.start.getTime()}`, title: "Nouvel événement", ...d, color: "primary" }])}
      onEventChange={(e) => setEvents((list) => list.map((x) => (x.id === e.id ? e : x)))}
    />
  );
}

function DialogDemo({
  events,
  setEvents,
  locale,
}: {
  events: CalendarEvent[];
  setEvents: React.Dispatch<React.SetStateAction<CalendarEvent[]>>;
  locale: "fr" | "en";
}) {
  const [open, setOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<CalendarEvent | null>(null);
  const shown = events.filter((e) => !e.allDay).slice(0, 4);
  return (
    <div className="grid gap-3 rounded-xl bg-surface-1 p-5">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            setEditing(null);
            setOpen(true);
          }}
          className="inline-flex h-9 cursor-pointer items-center rounded-md bg-primary px-3.5 text-[13px] font-medium text-primary-foreground hover:bg-[color-mix(in_oklab,var(--primary),black_12%)] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none"
        >
          Nouvel événement
        </button>
      </div>
      <ul className="grid gap-1" aria-label="Événements à modifier">
        {shown.map((e) => (
          <li key={e.id}>
            <button
              type="button"
              onClick={() => {
                setEditing(e);
                setOpen(true);
              }}
              className="flex h-9 w-full cursor-pointer items-center gap-2 rounded-md px-2.5 text-left text-[13px] hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
              <span className="text-muted-foreground">Modifier</span>
              <span className="truncate font-medium">{e.title}</span>
            </button>
          </li>
        ))}
      </ul>
      <EventDialog
        locale={locale}
        open={open}
        onOpenChange={setOpen}
        event={editing}
        colors={SAMPLE_CALENDARS}
        onSave={(ev) => setEvents((list) => (list.some((x) => x.id === ev.id) ? list.map((x) => (x.id === ev.id ? ev : x)) : [...list, ev]))}
        onDelete={(ev) => setEvents((list) => list.filter((x) => x.id !== ev.id))}
      />
    </div>
  );
}
