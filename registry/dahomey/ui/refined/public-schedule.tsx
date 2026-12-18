"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { seatTone, sessionsInMonth } from "@/components/dahomey/refined/kit-core";
import { ArrowRight, FOCUS, Mark } from "@/components/dahomey/refined/refined-ui";

export type ScheduleSession = {
  id: string;
  title: string;
  category: string;
  /** ISO date-time of the start. */
  start: string;
  /** « 2 jours », « 3 h ». */
  duration: string;
  /** « Cotonou », « En ligne ». */
  place: string;
  remote?: boolean;
  seats: number;
  seatsLeft: number;
  href: string;
};

const TEXT = {
  fr: {
    prev: "Mois précédent",
    next: "Mois suivant",
    filter: "Thèmes",
    all: "Tous",
    days: "Jours du mois",
    remote: "À distance",
    onsite: "Sur place",
    left: (n: number) => `${n} places`,
    few: (n: number) => `Plus que ${n} place${n > 1 ? "s" : ""}`,
    full: "Complet",
    book: "S'inscrire",
    wait: "Liste d'attente",
    none: "Aucune session ce mois-ci pour ce thème.",
    count: (n: number) => `${n} session${n > 1 ? "s" : ""}`,
    seats: (left: number, total: number) => `${left} places libres sur ${total}`,
    goTo: (d: string) => `Aller au ${d}`,
  },
  en: {
    prev: "Previous month",
    next: "Next month",
    filter: "Topics",
    all: "All",
    days: "Days of the month",
    remote: "Remote",
    onsite: "On site",
    left: (n: number) => `${n} seats`,
    few: (n: number) => `Only ${n} seat${n > 1 ? "s" : ""} left`,
    full: "Full",
    book: "Book",
    wait: "Waiting list",
    none: "No session this month for this topic.",
    count: (n: number) => `${n} session${n > 1 ? "s" : ""}`,
    seats: (left: number, total: number) => `${left} of ${total} seats free`,
    goTo: (d: string) => `Go to ${d}`,
  },
};

const dayKey = (iso: string) => iso.slice(0, 10);

/**
 * A public calendar of sessions for one month: a month switcher, topic filters, a strip of the
 * month's days where days with sessions are marked (and jump to their group), then the sessions
 * by day, each with its time, length, place (on site or remote), a seat gauge that turns to
 * « only 2 left » and « full », and a booking link (or the waiting list).
 */
export function PublicSchedule({
  sessions,
  defaultMonth,
  waitlistHref,
  locale = "fr",
  className,
}: {
  sessions: ScheduleSession[];
  /** The first month shown: { year, month } with month 0 = January; the first session's by default. */
  defaultMonth?: { year: number; month: number };
  /** Where « waiting list » goes for a full session. */
  waitlistHref?: (session: ScheduleSession) => string;
  locale?: "fr" | "en";
  className?: string;
}) {
  const t = TEXT[locale];
  const tag = locale === "fr" ? "fr-FR" : "en-GB";
  const first = sessions.map((s) => s.start).sort()[0];
  const [month, setMonth] = React.useState(
    () => defaultMonth ?? (first ? { year: new Date(first).getFullYear(), month: new Date(first).getMonth() } : { year: new Date().getFullYear(), month: new Date().getMonth() }),
  );
  const [topic, setTopic] = React.useState<string | null>(null);
  const id = React.useId();
  const topics = React.useMemo(() => [...new Set(sessions.map((s) => s.category))], [sessions]);
  const inMonth = sessionsInMonth(sessions, month.year, month.month).filter((s) => !topic || s.category === topic);
  const byDay = new Map<string, ScheduleSession[]>();
  for (const s of inMonth) byDay.set(dayKey(s.start), [...(byDay.get(dayKey(s.start)) ?? []), s]);
  const daysInMonth = new Date(month.year, month.month + 1, 0).getDate();
  const title = new Date(month.year, month.month, 1).toLocaleDateString(tag, { month: "long", year: "numeric" });
  const shift = (d: number) => setMonth((m) => ({ year: m.year + Math.floor((m.month + d) / 12), month: (((m.month + d) % 12) + 12) % 12 }));
  const iso = (day: number) => `${month.year}-${String(month.month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

  const jump = (key: string) => {
    const el = document.getElementById(`${id}-${key}`);
    el?.scrollIntoView({ block: "nearest", behavior: "smooth" });
    el?.focus({ preventScroll: true });
  };

  return (
    <div className={cn("grid grid-cols-[minmax(0,1fr)] gap-4 text-foreground", className)}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-label={t.prev}
            onClick={() => shift(-1)}
            className={cn("grid size-8 place-items-center rounded-md text-muted-foreground hover:bg-[var(--surface-2,var(--muted))] hover:text-foreground", FOCUS)}
          >
            <svg viewBox="0 0 16 16" aria-hidden="true" className="size-4">
              <path d="M10 3.5 5.5 8l4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <h3 aria-live="polite" className="min-w-[150px] text-center text-[17px] font-semibold tracking-[-0.02em] first-letter:uppercase">
            {title}
          </h3>
          <button
            type="button"
            aria-label={t.next}
            onClick={() => shift(1)}
            className={cn("grid size-8 place-items-center rounded-md text-muted-foreground hover:bg-[var(--surface-2,var(--muted))] hover:text-foreground", FOCUS)}
          >
            <svg viewBox="0 0 16 16" aria-hidden="true" className="size-4">
              <path d="M6 3.5 10.5 8 6 12.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <span className="ml-2 font-mono text-[11px] text-muted-foreground">{t.count(inMonth.length)}</span>
        </div>
        <div role="group" aria-label={t.filter} className="-mx-1 flex max-w-full gap-1.5 overflow-x-auto px-1 py-0.5">
          {[null, ...topics].map((c) => (
            <button
              key={c ?? "all"}
              type="button"
              aria-pressed={topic === c}
              onClick={() => setTopic(c)}
              className={cn(
                "h-7 shrink-0 rounded-full px-3 text-[12px]",
                topic === c ? "bg-foreground font-medium text-background" : "text-muted-foreground shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_14%,transparent)] hover:text-foreground",
                FOCUS,
              )}
            >
              {c ?? t.all}
            </button>
          ))}
        </div>
      </div>

      <nav aria-label={t.days} className="overflow-x-auto pb-1">
        <ol className="flex min-w-max gap-[3px]">
          {Array.from({ length: daysInMonth }, (_, i) => {
            const key = iso(i + 1);
            const has = byDay.has(key);
            const date = new Date(month.year, month.month, i + 1);
            const weekend = date.getDay() === 0 || date.getDay() === 6;
            return (
              <li key={key}>
                <button
                  type="button"
                  disabled={!has}
                  onClick={() => jump(key)}
                  aria-label={has ? t.goTo(date.toLocaleDateString(tag, { weekday: "long", day: "numeric", month: "long" })) : undefined}
                  aria-hidden={!has || undefined}
                  tabIndex={has ? 0 : -1}
                  className={cn(
                    "grid h-12 w-8 place-items-center content-center gap-1 rounded-md font-mono text-[11px] tabular-nums",
                    has
                      ? "bg-[var(--surface-2,var(--muted))] text-foreground hover:bg-[var(--surface-3,var(--muted))]"
                      : weekend
                        ? "text-[var(--faint,var(--muted-foreground))] opacity-60"
                        : "text-muted-foreground",
                    FOCUS,
                  )}
                >
                  {i + 1}
                  <span className={cn("size-1.5 rotate-45", has ? "bg-primary" : "bg-transparent")} />
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      {inMonth.length === 0 ? (
        <p className="rounded-xl py-10 text-center text-[13.5px] text-muted-foreground shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_9%,transparent)]">{t.none}</p>
      ) : (
        <ol className="grid grid-cols-[minmax(0,1fr)] divide-y divide-[color-mix(in_srgb,var(--foreground)_9%,transparent)] rounded-xl shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_10%,transparent)]">
          {[...byDay.entries()].map(([key, list]) => {
            const date = new Date(`${key}T12:00:00`);
            return (
              <li
                key={key}
                id={`${id}-${key}`}
                tabIndex={-1}
                className="grid grid-cols-[56px_minmax(0,1fr)] gap-3 p-3 outline-none focus-visible:bg-[var(--surface-2,var(--muted))] sm:grid-cols-[72px_minmax(0,1fr)] sm:p-4"
              >
                <div className="grid content-start justify-items-center text-center">
                  <span className="font-mono text-[10px] tracking-[0.1em] text-muted-foreground uppercase">{date.toLocaleDateString(tag, { weekday: "short" })}</span>
                  <span className="text-[26px] leading-tight font-semibold tracking-[-0.03em] tabular-nums">{date.getDate()}</span>
                </div>
                <ul className="grid grid-cols-[minmax(0,1fr)] min-w-0 gap-3">
                  {list.map((s) => {
                    const tone = seatTone(s.seatsLeft, s.seats);
                    const used = 1 - s.seatsLeft / Math.max(1, s.seats);
                    return (
                      <li key={s.id} className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
                        <div className="min-w-0">
                          <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-[10px] tracking-[0.08em] text-muted-foreground uppercase">
                            {s.category}
                            <Mark size={4} outline />
                            {new Date(s.start).toLocaleTimeString(tag, { hour: "2-digit", minute: "2-digit" })} · {s.duration}
                          </p>
                          <p className="mt-0.5 text-[14.5px] leading-snug font-semibold tracking-[-0.01em]">{s.title}</p>
                          <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-muted-foreground">
                            <span className="flex items-center gap-1.5">
                              <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3.5">
                                {s.remote ? (
                                  <path d="M2.5 4h11v6.5h-11zM6 13h4M8 10.5V13" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
                                ) : (
                                  <path d="M8 14s4.5-4.2 4.5-7.5a4.5 4.5 0 0 0-9 0C3.5 9.8 8 14 8 14zm0-6a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z" fill="none" stroke="currentColor" strokeWidth="1.3" />
                                )}
                              </svg>
                              {s.remote ? t.remote : t.onsite} · {s.place}
                            </span>
                            <span className="flex items-center gap-2" role="img" aria-label={t.seats(s.seatsLeft, s.seats)}>
                              <span aria-hidden="true" className="h-1 w-14 overflow-hidden rounded-full bg-[color-mix(in_srgb,var(--foreground)_12%,transparent)]">
                                <span className={cn("block h-full", tone === "full" ? "bg-muted-foreground" : tone === "few" ? "bg-destructive" : "bg-primary")} style={{ width: `${used * 100}%` }} />
                              </span>
                              <span aria-hidden="true" className={cn(tone === "few" && "font-medium text-destructive", tone === "full" && "font-medium text-foreground")}>
                                {tone === "full" ? t.full : tone === "few" ? t.few(s.seatsLeft) : t.left(s.seatsLeft)}
                              </span>
                            </span>
                          </p>
                        </div>
                        {tone === "full" ? (
                          waitlistHref ? (
                            <a
                              href={waitlistHref(s)}
                              className={cn(
                                "flex h-9 items-center justify-center rounded-lg px-3.5 text-[12.5px] font-medium shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_16%,transparent)] hover:bg-[var(--surface-2,var(--muted))]",
                                FOCUS,
                              )}
                            >
                              {t.wait}
                              <span className="sr-only"> : {s.title}</span>
                            </a>
                          ) : null
                        ) : (
                          <a
                            href={s.href}
                            className={cn("group flex h-9 items-center justify-center gap-1.5 rounded-lg bg-primary px-3.5 text-[12.5px] font-medium text-primary-foreground hover:opacity-90", FOCUS)}
                          >
                            {t.book}
                            <span className="sr-only"> : {s.title}</span>
                            <ArrowRight className="transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" />
                          </a>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
