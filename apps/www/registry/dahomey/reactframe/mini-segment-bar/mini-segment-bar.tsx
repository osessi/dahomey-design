"use client";

/**
 * Mini Segment Bar, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";

export interface SegmentStatus {
  id: string;
  label: string;
  /** Leave out for the empty cell colour, e.g. for "To do". */
  color?: string;
}

export interface SegmentRow {
  label: string;
  /** One entry per period: a count for each status id. */
  counts: Record<string, number>[];
}

export interface MiniSegmentBarProps extends Omit<
  React.ComponentPropsWithoutRef<"section">,
  "title"
> {
  theme?: "dark" | "light";
  title?: string;
  subtitle?: string;
  /** In the order the cells fill. The last one usually has no colour. */
  statuses?: SegmentStatus[];
  rows?: SegmentRow[];
  periods?: string[];
  /** Index of the period shown first. Defaults to the latest. */
  defaultPeriod?: number;
  /** The status counted as finished in the stats. */
  doneId?: string;
  /** The status counted as stuck in the stats. */
  stuckId?: string;
  onPeriodChange?: (period: string) => void;
}

const PALETTES = {
  dark: {
    card: "var(--background)",
    border: "color-mix(in srgb, var(--foreground) 8%, transparent)",
    text: "var(--foreground)",
    soft: "var(--foreground)",
    sub: "var(--muted-foreground)",
    faint: "var(--muted-foreground)",
    chip: "color-mix(in srgb, var(--foreground) 5%, transparent)",
    chipOn: "color-mix(in srgb, var(--foreground) 10%, transparent)",
    empty: "color-mix(in srgb, var(--foreground) 8%, transparent)",
    rowOn: "color-mix(in srgb, var(--foreground) 4%, transparent)",
  },
  light: {
    card: "var(--surface-1)",
    border: "color-mix(in srgb, var(--foreground) 8%, transparent)",
    text: "var(--foreground)",
    soft: "var(--foreground)",
    sub: "var(--muted-foreground)",
    faint: "var(--muted-foreground)",
    chip: "color-mix(in srgb, var(--foreground) 4%, transparent)",
    chipOn: "var(--surface-1)",
    empty: "color-mix(in srgb, var(--foreground) 8%, transparent)",
    rowOn: "color-mix(in srgb, var(--foreground) 3%, transparent)",
  },
};

type Palette = (typeof PALETTES)["dark"];

const CARD_FONT =
  '"Inter Variable", Inter, "SF Pro Display", -apple-system, BlinkMacSystemFont, sans-serif';
const RING = "outline-none focus-visible:ring-2 focus-visible:ring-brand-2";
const MAX_CELLS = 48;

const STATUSES: SegmentStatus[] = [
  { id: "done", label: "Done", color: "var(--brand-2)" },
  { id: "review", label: "In review", color: "var(--primary)" },
  { id: "blocked", label: "Blocked", color: "var(--primary)" },
  { id: "todo", label: "To do" },
];

const PERIODS = ["Sprint 22", "Sprint 23", "Sprint 24"];

const ROWS: SegmentRow[] = [
  {
    label: "Platform",
    counts: [
      { done: 22, review: 4, blocked: 1, todo: 3 },
      { done: 18, review: 6, blocked: 0, todo: 8 },
      { done: 9, review: 5, blocked: 2, todo: 16 },
    ],
  },
  {
    label: "Web app",
    counts: [
      { done: 26, review: 2, blocked: 0, todo: 2 },
      { done: 20, review: 5, blocked: 1, todo: 4 },
      { done: 14, review: 7, blocked: 0, todo: 13 },
    ],
  },
  {
    label: "Mobile",
    counts: [
      { done: 15, review: 3, blocked: 2, todo: 4 },
      { done: 12, review: 4, blocked: 3, todo: 7 },
      { done: 6, review: 3, blocked: 1, todo: 14 },
    ],
  },
  {
    label: "Design",
    counts: [
      { done: 17, review: 1, blocked: 0, todo: 2 },
      { done: 14, review: 3, blocked: 0, todo: 3 },
      { done: 11, review: 4, blocked: 0, todo: 7 },
    ],
  },
  {
    label: "Data",
    counts: [
      { done: 10, review: 2, blocked: 1, todo: 5 },
      { done: 9, review: 2, blocked: 2, todo: 6 },
      { done: 4, review: 2, blocked: 1, todo: 11 },
    ],
  },
  {
    label: "Support tools",
    counts: [
      { done: 12, review: 0, blocked: 0, todo: 2 },
      { done: 8, review: 3, blocked: 0, todo: 4 },
      { done: 5, review: 1, blocked: 0, todo: 10 },
    ],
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

function Stat({
  value,
  label,
  pal,
}: {
  value: string;
  label: string;
  pal: Palette;
}) {
  return (
    <div className="min-w-0 text-left sm:text-right">
      <p className="m-0 truncate text-[18px] leading-[1.2] font-[510] tracking-[-0.018em] tabular-nums">
        {value}
      </p>
      <p
        className="m-0 mt-0.5 text-[12px] tracking-[-0.011em] whitespace-nowrap"
        style={{ color: pal.sub }}
      >
        {label}
      </p>
    </div>
  );
}

export function MiniSegmentBar({
  theme: themeProp,
  title = "Sprint progress",
  subtitle = "One block per issue, filled in as work moves.",
  statuses = STATUSES,
  rows = ROWS,
  periods = PERIODS,
  defaultPeriod,
  doneId = "done",
  stuckId = "blocked",
  onPeriodChange,
  className,
  style,
  ...props
}: MiniSegmentBarProps) {
  const theme = useMode(themeProp);
  const pal = PALETTES[theme];
  const boxRef = React.useRef<HTMLUListElement>(null);
  const [period, setPeriod] = React.useState(
    defaultPeriod ?? Math.max(0, periods.length - 1),
  );
  const [row, setRow] = React.useState<number | null>(null);
  const [only, setOnly] = React.useState<string | null>(null);
  const [seen, setSeen] = React.useState(false);

  React.useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        setSeen(true);
      },
      { threshold: 0.2 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const colorOf = (id: string) =>
    statuses.find((s) => s.id === id)?.color ?? pal.empty;
  const totalOf = (counts: Record<string, number> | undefined) =>
    statuses.reduce((n, s) => n + Math.max(0, counts?.[s.id] ?? 0), 0);

  // One width for every period, so rows only fill and never stretch.
  const widest = Math.max(
    1,
    ...rows.flatMap((r) => r.counts.map((c) => totalOf(c))),
  );
  const cells = Math.min(MAX_CELLS, widest);
  const scale = cells / widest;

  const counts = rows.map((r) => r.counts[period] ?? {});
  const all = counts.reduce((n, c) => n + totalOf(c), 0);
  const done = counts.reduce((n, c) => n + (c[doneId] ?? 0), 0);
  const stuck = counts.reduce((n, c) => n + (c[stuckId] ?? 0), 0);

  /** Each row as a list of status ids, one per cell, in status order. */
  const cellsOf = (c: Record<string, number>) => {
    const out: string[] = [];
    const total = totalOf(c);
    const used = Math.round(total * scale);
    let carried = 0;
    statuses.forEach((s, i) => {
      const exact = (c[s.id] ?? 0) * scale;
      const n =
        i === statuses.length - 1
          ? used - out.length
          : Math.round(exact + carried);
      carried += exact - n;
      for (let k = 0; k < n && out.length < used; k += 1) out.push(s.id);
    });
    return out;
  };

  const readout =
    row === null
      ? `${done} of ${all} done across ${rows.length} teams in ${periods[period]}.`
      : `${rows[row].label}: ${statuses
          .map((s) => `${counts[row][s.id] ?? 0} ${s.label.toLowerCase()}`)
          .join(", ")}`;

  return (
    <section
      className={`w-full rounded-xl p-5 sm:p-6 ${className ?? ""}`}
      style={{
        background: pal.card,
        boxShadow: `inset 0 0 0 1px ${pal.border}`,
        color: pal.text,
        fontFamily: CARD_FONT,
        ...style,
      }}
      {...props}
    >
      <div className="flex flex-wrap items-start justify-between gap-x-8 gap-y-3">
        <div>
          <h3 className="m-0 text-[17px] leading-[1.33] font-[590] tracking-[-0.012em]">
            {title}
          </h3>
          <p
            className="m-0 mt-0.5 text-[13px] tracking-[-0.011em]"
            style={{ color: pal.sub }}
          >
            {subtitle}
          </p>
        </div>
        <div className="grid grid-cols-3 gap-7">
          <Stat
            value={all ? `${Math.round((done / all) * 100)}%` : "–"}
            label="Done"
            pal={pal}
          />
          <Stat
            value={String(stuck)}
            label={statuses.find((s) => s.id === stuckId)?.label ?? "Stuck"}
            pal={pal}
          />
          <Stat value={String(all)} label="Issues" pal={pal} />
        </div>
      </div>

      <ul
        ref={boxRef}
        className="m-0 mt-5 list-none p-0"
        aria-label={`${title}, ${periods[period]}`}
      >
        {rows.map((r, i) => {
          const c = counts[i];
          const list = cellsOf(c);
          const total = totalOf(c);
          const on = row === i;
          return (
            <li
              key={r.label}
              data-team={r.label}
              tabIndex={0}
              aria-label={`${r.label}: ${statuses.map((s) => `${c[s.id] ?? 0} ${s.label}`).join(", ")}`}
              onPointerEnter={() => setRow(i)}
              onPointerLeave={() => setRow(null)}
              onFocus={() => setRow(i)}
              onBlur={() => setRow(null)}
              className={`grid h-10 grid-cols-[84px_minmax(0,1fr)_44px] items-center gap-3 rounded-md px-2 sm:grid-cols-[120px_minmax(0,1fr)_56px] ${RING}`}
              style={{
                background: on ? pal.rowOn : "transparent",
                borderTop: i ? `1px solid ${pal.border}` : "none",
              }}
            >
              <span
                className="truncate text-[13px] leading-[20px] font-[510] tracking-[-0.011em]"
                style={{ color: row === null || on ? pal.text : pal.sub }}
              >
                {r.label}
              </span>
              <span
                aria-hidden="true"
                className="grid h-3.5"
                style={{
                  gridTemplateColumns: `repeat(${cells}, minmax(0, 1fr))`,
                  gap: cells > 36 ? 1.5 : 2,
                }}
              >
                {Array.from({ length: cells }, (_, k) => {
                  const id = list[k];
                  const filled = seen && id !== undefined;
                  const dim = only !== null && id !== only;
                  return (
                    <span
                      key={k}
                      className="block h-full rounded-[2px] motion-safe:transition-[background-color,opacity] motion-safe:duration-300"
                      style={{
                        background: filled ? colorOf(id) : "transparent",
                        boxShadow:
                          id === undefined
                            ? "none"
                            : `inset 0 0 0 1px ${pal.empty}`,
                        opacity: filled && dim ? 0.2 : 1,
                        transitionDelay: `${k * 12}ms`,
                      }}
                    />
                  );
                })}
              </span>
              <span
                className="text-right text-[12px] leading-[16px] tabular-nums"
                style={{ color: pal.sub }}
              >
                <span style={{ color: pal.text }}>{c[doneId] ?? 0}</span>/
                {total}
              </span>
            </li>
          );
        })}
      </ul>

      <p
        aria-live="polite"
        className="m-0 mt-2 h-5 truncate px-2 text-[12.5px] leading-[20px] tracking-[-0.008em]"
        style={{ color: row === null ? pal.sub : pal.soft }}
      >
        {readout}
      </p>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div
          className="flex rounded-full p-0.5"
          style={{ background: pal.chip }}
          role="radiogroup"
          aria-label="Sprint"
        >
          {periods.map((p, i) => (
            <button
              key={p}
              type="button"
              role="radio"
              aria-checked={i === period}
              data-period={p}
              onClick={() => {
                setPeriod(i);
                onPeriodChange?.(p);
              }}
              className={`h-7 cursor-pointer rounded-full border-0 px-3 text-[13px] font-[510] tracking-[-0.011em] whitespace-nowrap transition-colors ${RING}`}
              style={{
                background: i === period ? pal.chipOn : "transparent",
                color: i === period ? pal.text : pal.sub,
              }}
            >
              {p}
            </button>
          ))}
        </div>
        <div
          role="group"
          aria-label="Highlight a status"
          className="flex flex-wrap gap-1"
        >
          {statuses.map((s) => {
            const on = only === s.id;
            return (
              <button
                key={s.id}
                type="button"
                data-status={s.id}
                aria-pressed={on}
                onClick={() => setOnly(on ? null : s.id)}
                className={`flex h-7 cursor-pointer items-center gap-1.5 rounded-full border-0 px-2.5 text-[12px] leading-[16px] font-[510] whitespace-nowrap transition-colors ${RING}`}
                style={{
                  background: on ? pal.chipOn : "transparent",
                  color: only === null || on ? pal.soft : pal.faint,
                  boxShadow: on ? `inset 0 0 0 1px ${pal.border}` : "none",
                }}
              >
                <Dot size={7} color={s.color ?? pal.faint} />
                {s.label}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
