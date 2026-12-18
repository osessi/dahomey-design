"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { FOCUS } from "@/components/dahomey/refined/refined-ui";
import { clock, groupShuttles, type Arrival } from "@/components/dahomey/refined/screens-core";

const TEXT = {
  fr: {
    shuttles: (n: number) => (n === 1 ? "1 navette" : `${n} navettes`),
    people: (n: number) => (n === 1 ? "1 personne" : `${n} personnes`),
    wait: "Attente au plus",
    seats: "Places par navette",
    leaves: "Départ",
    timeline: "Arrivées de la journée",
    max: (n: number) => `${n} min`,
    longest: (n: number) => `attente la plus longue : ${n} min`,
    full: "pleine",
  },
  en: {
    shuttles: (n: number) => (n === 1 ? "1 shuttle" : `${n} shuttles`),
    people: (n: number) => (n === 1 ? "1 person" : `${n} people`),
    wait: "Wait at most",
    seats: "Seats per shuttle",
    leaves: "Leaves",
    timeline: "Arrivals of the day",
    max: (n: number) => `${n} min`,
    longest: (n: number) => `longest wait: ${n} min`,
    full: "full",
  },
};

/**
 * Airport or station pick-ups planned from the arrivals: each shuttle waits for its first rider
 * plus at most the chosen wait, takes up to its seats, and leaves when its last rider lands. A
 * line of the day shows every arrival as a tick and every shuttle as a band; the list under it
 * gives each shuttle's time, riders and flights. Change the wait or the seats and the plan is
 * worked out again (pure function `groupShuttles`). Times are minutes after midnight.
 */
export function TransferBoard({
  arrivals,
  place,
  waits = [20, 40, 60],
  defaultWait = 40,
  seatOptions = [4, 8, 14],
  defaultSeats = 8,
  from = 6 * 60,
  to = 24 * 60,
  locale = "fr",
  className,
}: {
  arrivals: Arrival[];
  /** Where the riders are picked up: « Aéroport de Cotonou ». */
  place?: string;
  waits?: number[];
  defaultWait?: number;
  seatOptions?: number[];
  defaultSeats?: number;
  /** The span of the day line, in minutes after midnight. */
  from?: number;
  to?: number;
  locale?: "fr" | "en";
  className?: string;
}) {
  const t = TEXT[locale];
  const uid = React.useId();
  const [wait, setWait] = React.useState(defaultWait);
  const [seats, setSeats] = React.useState(defaultSeats);
  const shuttles = React.useMemo(() => groupShuttles(arrivals, wait, seats), [arrivals, wait, seats]);
  const longest = Math.max(0, ...shuttles.map((s) => s.leaves - s.riders[0].at));
  const pos = (m: number) => `${((Math.min(to, Math.max(from, m)) - from) / (to - from)) * 100}%`;
  const hours = [];
  for (let h = Math.ceil(from / 60); h <= Math.floor(to / 60); h += 3) hours.push(h * 60);

  return (
    <div className={cn("@container w-full rounded-xl bg-[var(--surface-1,var(--card))] p-4 sm:p-5", className)}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          {place ? <p className="font-mono text-[10.5px] tracking-[0.06em] text-muted-foreground uppercase">{place}</p> : null}
          <p className="mt-0.5 text-[17px] font-semibold tracking-[-0.02em]">
            {t.shuttles(shuttles.length)} · {t.people(arrivals.length)}
          </p>
          <p className="font-mono text-[11px] text-muted-foreground">{t.longest(longest)}</p>
        </div>
        <div className="flex flex-wrap gap-4">
          <Segmented label={t.wait} id={`${uid}-w`} options={waits} value={wait} onChange={setWait} format={t.max} />
          <Segmented label={t.seats} id={`${uid}-s`} options={seatOptions} value={seats} onChange={setSeats} format={(n) => String(n)} />
        </div>
      </div>

      {/* The day line: arrivals as ticks, shuttles as bands. */}
      <figure className="mt-5" aria-label={t.timeline}>
        <div aria-hidden="true" className="relative h-12 rounded-md bg-[var(--surface-2,var(--muted))]">
          {hours.map((h) => (
            <span key={h} className="absolute inset-y-0 w-px bg-[color-mix(in_srgb,var(--foreground)_7%,transparent)]" style={{ left: pos(h) }} />
          ))}
          <span className="absolute inset-x-0 top-1/2 h-px bg-[color-mix(in_srgb,var(--foreground)_14%,transparent)]" />
          {shuttles.map((s, i) => (
            <span
              key={i}
              className="absolute top-1/2 h-6 -translate-y-1/2 rounded-[4px] bg-[color-mix(in_srgb,var(--primary)_20%,transparent)] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--primary)_70%,transparent)]"
              style={{ left: `calc(${pos(s.riders[0].at)} - 4px)`, width: `max(8px, calc(${pos(s.leaves)} - ${pos(s.riders[0].at)} + 8px))` }}
            />
          ))}
          {arrivals.map((a) => (
            <span key={a.id} className="absolute top-1/2 h-3 w-[2px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-foreground" style={{ left: pos(a.at) }} />
          ))}
        </div>
        <div aria-hidden="true" className="relative mt-1 h-4">
          {hours.map((h, i) => (
            <span
              key={h}
              className={cn(
                "absolute -translate-x-1/2 font-mono text-[10px] text-muted-foreground first:translate-x-0 last:-translate-x-full",
                i % 2 === 1 && "hidden @[480px]:inline",
              )}
              style={{ left: pos(h) }}
            >
              {clock(h)}
            </span>
          ))}
        </div>
      </figure>

      <ol className="mt-4 grid gap-2 @[620px]:grid-cols-2">
        {shuttles.map((s, i) => (
          <li key={i} className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 rounded-lg bg-[var(--surface-2,var(--muted))] p-3">
            <div className="grid content-start justify-items-start gap-0.5">
              <span className="font-mono text-[10px] tracking-[0.06em] text-muted-foreground uppercase">{t.leaves}</span>
              <span className="font-mono text-[18px] leading-none font-medium tabular-nums">{clock(s.leaves)}</span>
              <span className="mt-1 font-mono text-[10.5px] text-muted-foreground tabular-nums">
                {s.riders.length}/{seats}
                {s.riders.length === seats ? ` · ${t.full}` : ""}
              </span>
            </div>
            <ul className="grid gap-1 border-l border-[color-mix(in_srgb,var(--foreground)_12%,transparent)] pl-3">
              {s.riders.map((r) => (
                <li key={r.id} className="flex items-baseline gap-2 text-[12.5px]">
                  <span className="font-mono text-[11px] text-muted-foreground tabular-nums">{clock(r.at)}</span>
                  <span className="min-w-0 flex-1 truncate">{r.name}</span>
                  {r.flight ? <span className="font-mono text-[10.5px] text-muted-foreground">{r.flight}</span> : null}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </div>
  );
}

function Segmented({
  label,
  id,
  options,
  value,
  onChange,
  format,
}: {
  label: string;
  id: string;
  options: number[];
  value: number;
  onChange: (v: number) => void;
  format: (n: number) => string;
}) {
  const refs = React.useRef<(HTMLButtonElement | null)[]>([]);
  return (
    <div>
      <p id={id} className="mb-1 font-mono text-[10px] tracking-[0.06em] text-muted-foreground uppercase">
        {label}
      </p>
      <div role="radiogroup" aria-labelledby={id} className="flex gap-0.5 rounded-lg bg-[var(--surface-2,var(--muted))] p-0.5">
        {options.map((o, i) => (
          <button
            key={o}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={o === value}
            tabIndex={o === value ? 0 : -1}
            onClick={() => onChange(o)}
            onKeyDown={(e) => {
              const d = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
              if (!d) return;
              e.preventDefault();
              const j = (i + d + options.length) % options.length;
              onChange(options[j]);
              refs.current[j]?.focus();
            }}
            className={cn(
              "h-7 min-w-10 rounded-md px-2 font-mono text-[12px] tabular-nums transition-colors motion-reduce:transition-none",
              FOCUS,
              o === value
                ? "bg-[var(--surface-1,var(--card))] text-foreground shadow-[0_0_0_1px_color-mix(in_srgb,var(--foreground)_12%,transparent)]"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {format(o)}
          </button>
        ))}
      </div>
    </div>
  );
}
