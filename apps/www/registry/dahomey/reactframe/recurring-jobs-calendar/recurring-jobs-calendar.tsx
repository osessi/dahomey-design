"use client";

/**
 * Recurring Jobs Calendar, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";

export interface RecurringJob {
  id: string;
  name: string;
  /** Short time, e.g. "02:00". */
  time: string;
  /** Plain wording, e.g. "Every weekday". */
  schedule: string;
  /** Days of the week it runs, with 0 as Monday. */
  weekdays?: number[];
  /** Dates of the month it runs. */
  dates?: number[];
  /** Past dates where it failed. */
  failedOn?: number[];
}

export interface RecurringJobsCalendarProps extends Omit<
  React.ComponentPropsWithoutRef<"section">,
  "title"
> {
  theme?: "dark" | "light";
  title?: string;
  year?: number;
  /** From 0 to 11. */
  month?: number;
  /** Today's date in that month. */
  today?: number;
  jobs?: RecurringJob[];
  onSelectDay?: (date: number) => void;
}

const FONT =
  '"Inter Variable", Inter, "SF Pro Display", -apple-system, BlinkMacSystemFont, sans-serif';
const ACCENT = "var(--brand-2)";
const RED = "var(--destructive)";
const GREEN = "var(--brand-3)";
const RING = "outline-none focus-visible:ring-2 focus-visible:ring-brand-2";
const COLORS = ["var(--brand-2)", "var(--primary)", "var(--muted-foreground)"];
const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const PALETTES = {
  dark: {
    card: "var(--background)",
    border: "color-mix(in srgb, var(--foreground) 8%, transparent)",
    text: "var(--foreground)",
    soft: "var(--foreground)",
    sub: "var(--muted-foreground)",
    faint: "var(--muted-foreground)",
    chip: "color-mix(in srgb, var(--foreground) 5%, transparent)",
    cell: "color-mix(in srgb, var(--foreground) 3%, transparent)",
    picked: "color-mix(in srgb, var(--brand-2) 16%, transparent)",
  },
  light: {
    card: "var(--surface-1)",
    border: "color-mix(in srgb, var(--foreground) 8%, transparent)",
    text: "var(--foreground)",
    soft: "var(--foreground)",
    sub: "var(--muted-foreground)",
    faint: "var(--muted-foreground)",
    chip: "color-mix(in srgb, var(--foreground) 4%, transparent)",
    cell: "color-mix(in srgb, var(--foreground) 2.5%, transparent)",
    picked: "color-mix(in srgb, var(--brand-2) 12%, transparent)",
  },
};

const DEFAULT_JOBS: RecurringJob[] = [
  {
    id: "sync",
    name: "Warehouse sync",
    time: "02:00",
    schedule: "Every weekday",
    weekdays: [0, 1, 2, 3, 4],
    failedOn: [9],
  },
  {
    id: "digest",
    name: "Weekly digest",
    time: "08:00",
    schedule: "Every Monday",
    weekdays: [0],
  },
  {
    id: "invoices",
    name: "Monthly invoices",
    time: "06:30",
    schedule: "On the 1st and 15th",
    dates: [1, 15],
  },
];

/** Drawn as SVG, because a tiny border-radius circle turns lumpy on 1x screens. */
function Dot({ size, color }: { size: number; color: string }) {
  const r = size / 2;
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className="block shrink-0"
    >
      <circle cx={r} cy={r} r={r} style={{ fill: color }} />
    </svg>
  );
}

export function RecurringJobsCalendar({
  theme: themeProp,
  title = "Scheduled runs",
  year = 2026,
  month = 2,
  today = 12,
  jobs = DEFAULT_JOBS,
  onSelectDay,
  className,
  style,
  ...rest
}: RecurringJobsCalendarProps) {
  const theme = useMode(themeProp);
  const c = PALETTES[theme];
  const [selected, setSelected] = React.useState(today);
  const [hidden, setHidden] = React.useState<string[]>([]);

  // UTC, so the grid is the same on the server and in every time zone.
  const days = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const offset = (new Date(Date.UTC(year, month, 1)).getUTCDay() + 6) % 7;
  const weekdayOf = (date: number) => (date - 1 + offset) % 7;
  const dates = Array.from({ length: days }, (_, i) => i + 1);

  const runsOn = (date: number) =>
    jobs.filter(
      (j) =>
        !hidden.includes(j.id) &&
        (j.weekdays?.includes(weekdayOf(date)) || j.dates?.includes(date)),
    );
  const total = dates.reduce((sum, d) => sum + runsOn(d).length, 0);
  const failed = dates.reduce(
    (sum, d) => sum + runsOn(d).filter((j) => j.failedOn?.includes(d)).length,
    0,
  );
  const colorOf = (job: RecurringJob) =>
    COLORS[jobs.indexOf(job) % COLORS.length];

  const stateOf = (job: RecurringJob, date: number) =>
    job.failedOn?.includes(date)
      ? { label: "Failed", color: RED }
      : date < today
        ? { label: "Done", color: GREEN }
        : date === today
          ? { label: "Today", color: ACCENT }
          : { label: "Scheduled", color: c.faint };

  const select = (date: number) => {
    setSelected(date);
    onSelectDay?.(date);
  };

  return (
    <section
      aria-label={title}
      className={`@container w-full rounded-xl border ${className ?? ""}`}
      style={{
        background: c.card,
        borderColor: c.border,
        color: c.text,
        fontFamily: FONT,
        ...style,
      }}
      {...rest}
    >
      <div className="p-5 pb-3 @2xl:p-6 @2xl:pb-3">
        <div className="flex items-start justify-between gap-4">
          <header className="min-w-0">
            <h3 className="m-0 text-[20px] leading-[26px] font-[590] tracking-[-0.012em]">
              {title}
            </h3>
            <p
              className="m-0 mt-1 text-[13px] leading-[20px] tracking-[-0.011em]"
              style={{ color: c.sub }}
            >
              {MONTHS[month]} {year}
            </p>
          </header>
          <div className="shrink-0 text-right">
            <p
              aria-live="polite"
              className="m-0 text-[32px] leading-[32px] font-[510] tracking-[-0.022em] tabular-nums"
            >
              {total}
            </p>
            <p
              className="m-0 mt-1.5 text-[13px] leading-[20px] tabular-nums"
              style={{ color: c.sub }}
            >
              Runs, {failed} failed
            </p>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {jobs.map((job) => {
            const off = hidden.includes(job.id);
            return (
              <button
                key={job.id}
                type="button"
                data-job={job.id}
                aria-pressed={!off}
                onClick={() =>
                  setHidden((h) =>
                    off ? h.filter((x) => x !== job.id) : [...h, job.id],
                  )
                }
                className={`flex h-7 cursor-pointer items-center gap-2 rounded-full border-0 px-3 text-[13px] leading-[20px] font-[510] tracking-[-0.011em] motion-safe:transition-opacity motion-safe:duration-150 ${RING}`}
                style={{
                  background: c.chip,
                  color: c.text,
                  opacity: off ? 0.45 : 1,
                }}
              >
                <Dot size={8} color={colorOf(job)} />
                {job.name}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid gap-x-6 @2xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <div className="min-w-0 px-4 pb-4 @2xl:pr-0 @2xl:pl-5">
          <div
            className="grid gap-1"
            style={{ gridTemplateColumns: "repeat(7, minmax(0, 1fr))" }}
          >
            {WEEKDAYS.map((d) => (
              <span
                key={d}
                className="py-1 text-center text-[11.5px] leading-[16px] tracking-[-0.005em]"
                style={{ color: c.faint }}
              >
                {d}
              </span>
            ))}
            {Array.from({ length: offset }, (_, i) => (
              <span key={`pad-${i}`} aria-hidden="true" />
            ))}
            {dates.map((date) => {
              const runs = runsOn(date);
              const on = date === selected;
              const bad = runs.some((j) => j.failedOn?.includes(date));
              return (
                <button
                  key={date}
                  type="button"
                  data-day={date}
                  aria-pressed={on}
                  aria-label={`${MONTHS[month]} ${date}, ${runs.length} runs`}
                  onClick={() => select(date)}
                  className={`flex cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border p-0 motion-safe:transition-colors motion-safe:duration-150 ${RING}`}
                  style={{
                    height: 46,
                    background: on ? c.picked : c.cell,
                    borderColor: on
                      ? ACCENT
                      : date === today
                        ? c.faint
                        : "transparent",
                  }}
                >
                  <span
                    className="text-[12.5px] leading-[16px] font-[510] tabular-nums"
                    style={{ color: date < today ? c.sub : c.text }}
                  >
                    {date}
                  </span>
                  <span className="flex gap-[3px]" style={{ height: 5 }}>
                    {runs.map((job) => (
                      <Dot
                        key={job.id}
                        size={5}
                        color={
                          bad && job.failedOn?.includes(date)
                            ? RED
                            : colorOf(job)
                        }
                      />
                    ))}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Every day shares one cell, so picking a date never changes the card's height. */}
        <div
          className="grid border-t p-5 @2xl:border-t-0 @2xl:border-l @2xl:pt-1"
          style={{
            borderColor: c.border,
            gridTemplateColumns: "minmax(0, 1fr)",
          }}
        >
          {dates.map((date) => {
            const on = date === selected;
            const runs = runsOn(date);
            return (
              <div
                key={date}
                aria-hidden={!on}
                className={`min-w-0 [grid-area:1/1] ${on ? "visible" : "invisible"}`}
              >
                <p className="m-0 text-[15px] leading-[22px] font-[590] tracking-[-0.012em]">
                  {MONTHS[month]} {date}
                </p>
                <p
                  className="m-0 text-[12.5px] leading-[18px] tracking-[-0.008em] tabular-nums"
                  style={{ color: c.faint }}
                >
                  {runs.length
                    ? `${runs.length} ${runs.length === 1 ? "run" : "runs"}`
                    : "Nothing scheduled"}
                </p>
                <ul
                  className="m-0 mt-3 list-none p-0"
                  style={{ minHeight: jobs.length * 54 }}
                >
                  {runs.map((job) => {
                    const state = stateOf(job, date);
                    return (
                      <li
                        key={job.id}
                        className="flex items-center gap-2.5 border-t py-2"
                        style={{ borderColor: c.border, height: 54 }}
                      >
                        <Dot size={8} color={colorOf(job)} />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[13px] leading-[20px] font-[510] tracking-[-0.011em]">
                            {job.name}
                          </span>
                          <span
                            className="block truncate text-[12px] leading-[16px] tracking-[-0.005em]"
                            style={{ color: c.faint }}
                          >
                            {job.time}, {job.schedule.toLowerCase()}
                          </span>
                        </span>
                        <span
                          className="shrink-0 text-[12.5px] leading-[18px] tracking-[-0.008em]"
                          style={{ color: state.color }}
                        >
                          {state.label}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
