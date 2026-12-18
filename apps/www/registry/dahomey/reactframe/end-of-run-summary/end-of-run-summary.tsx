"use client";

/**
 * End of Run Summary, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";

export type RunOutcome = "success" | "partial" | "failed";

export interface RunCost {
  id: string;
  label: string;
  /** In dollars. */
  amount: number;
}

export interface RunStat {
  label: string;
  value: string;
  /** Change against the last run, e.g. "-18%". */
  change?: string;
  /** Whether the change is a good thing. */
  better?: boolean;
}

export interface RunNote {
  id: string;
  text: string;
  detail: string;
}

export interface RunNoteGroup {
  id: string;
  label: string;
  notes: RunNote[];
}

export interface EndOfRunSummaryProps extends Omit<
  React.ComponentPropsWithoutRef<"section">,
  "title"
> {
  theme?: "dark" | "light";
  title?: string;
  outcome?: RunOutcome;
  /** One line saying how it ended. */
  verdict?: string;
  costs?: RunCost[];
  stats?: RunStat[];
  groups?: RunNoteGroup[];
  /** The main action, e.g. opening the pull request. */
  action?: { label: string; onClick?: () => void };
  onRunAgain?: () => void;
  onRate?: (useful: boolean | null) => void;
}

const FONT =
  '"Inter Variable", Inter, "SF Pro Display", -apple-system, BlinkMacSystemFont, sans-serif';
const RING = "outline-none focus-visible:ring-2 focus-visible:ring-brand-2";
const SERIES = ["var(--brand-2)", "var(--primary)", "var(--muted-foreground)", "var(--brand-3)"];
const BAR_H = 10;

const OUTCOMES: Record<RunOutcome, { label: string; color: string }> = {
  success: { label: "Finished", color: "var(--brand-3)" },
  partial: { label: "Finished with notes", color: "var(--primary)" },
  failed: { label: "Failed", color: "var(--destructive)" },
};

const PALETTES = {
  dark: {
    card: "var(--background)",
    border: "color-mix(in srgb, var(--foreground) 8%, transparent)",
    text: "var(--foreground)",
    soft: "var(--foreground)",
    sub: "var(--muted-foreground)",
    faint: "var(--muted-foreground)",
    chip: "color-mix(in srgb, var(--foreground) 5%, transparent)",
    tab: "color-mix(in srgb, var(--foreground) 8%, transparent)",
    btn: "var(--foreground)",
    btnText: "var(--background)",
  },
  light: {
    card: "var(--surface-1)",
    border: "color-mix(in srgb, var(--foreground) 8%, transparent)",
    text: "var(--foreground)",
    soft: "var(--foreground)",
    sub: "var(--muted-foreground)",
    faint: "var(--muted-foreground)",
    chip: "color-mix(in srgb, var(--foreground) 4%, transparent)",
    tab: "var(--surface-1)",
    btn: "var(--foreground)",
    btnText: "var(--background)",
  },
};

const DEFAULT_COSTS: RunCost[] = [
  { id: "patch", label: "Patch", amount: 0.31 },
  { id: "scout", label: "Scout", amount: 0.17 },
  { id: "review", label: "Review", amount: 0.12 },
];

const DEFAULT_STATS: RunStat[] = [
  { label: "Time", value: "12m 05s", change: "-18%", better: true },
  { label: "Steps", value: "27", change: "-4", better: true },
  { label: "Tokens", value: "81k", change: "+6%", better: false },
  { label: "Tests passing", value: "152 of 152", change: "+1", better: true },
];

const DEFAULT_GROUPS: RunNoteGroup[] = [
  {
    id: "changed",
    label: "Changed",
    notes: [
      {
        id: "api",
        text: "Moved invoices to the new billing API",
        detail: "6 files",
      },
      {
        id: "tax",
        text: "Rounded tax per line, as the old code did",
        detail: "2 files",
      },
      {
        id: "tests",
        text: "Added 4 tests for refund totals",
        detail: "1 file",
      },
    ],
  },
  {
    id: "look",
    label: "Needs a look",
    notes: [
      {
        id: "webhook",
        text: "Webhook retries are untested against live traffic",
        detail: "Before release",
      },
      {
        id: "old",
        text: "The old invoice tables can go after one billing cycle",
        detail: "Next month",
      },
    ],
  },
  {
    id: "skipped",
    label: "Skipped",
    notes: [
      {
        id: "docs",
        text: "Left the public API docs alone, as you asked",
        detail: "By request",
      },
    ],
  },
];

const round = (n: number) => Math.round(n * 100) / 100;

function useWidth<T extends HTMLElement>(fallback: number) {
  const ref = React.useRef<T>(null);
  const [width, setWidth] = React.useState(fallback);
  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      setWidth(Math.round(entry.contentRect.width));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, width] as const;
}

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

function Thumb({ down }: { down?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      width="16"
      height="16"
      fill="none"
      className="block"
      style={{ transform: down ? "rotate(180deg)" : undefined }}
    >
      <path
        d="M5 7v6.5H3a.5.5 0 0 1-.5-.5V7.5A.5.5 0 0 1 3 7h2Zm0 0 2.6-4.7a1 1 0 0 1 1.9.5V6h3.1a1 1 0 0 1 1 1.2l-.9 5.5a1 1 0 0 1-1 .8H5"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function EndOfRunSummary({
  theme: themeProp,
  title = "Move invoices to the new billing API",
  outcome = "partial",
  verdict = "The work is done, with two things to check.",
  costs = DEFAULT_COSTS,
  stats = DEFAULT_STATS,
  groups = DEFAULT_GROUPS,
  action = { label: "Open pull request" },
  onRunAgain,
  onRate,
  className,
  style,
  ...rest
}: EndOfRunSummaryProps) {
  const theme = useMode(themeProp);
  const c = PALETTES[theme];
  const state = OUTCOMES[outcome];
  const [focus, setFocus] = React.useState<string | null>(null);
  const [tab, setTab] = React.useState(groups[0]?.id ?? "");
  const [rating, setRating] = React.useState<boolean | null>(null);
  const [barRef, width] = useWidth<HTMLDivElement>(780);

  const total = round(costs.reduce((sum, x) => sum + x.amount, 0));
  const picked = costs.find((x) => x.id === focus);
  const tabIndex = Math.max(
    0,
    groups.findIndex((g) => g.id === tab),
  );

  // The cost bar, drawn at its real width with a 2px gap between parts.
  const gap = 2;
  const usable = width - gap * Math.max(costs.length - 1, 0);
  const parts: (RunCost & { x: number; w: number; color: string })[] = [];
  for (const [i, cost] of costs.entries()) {
    const previous = parts[parts.length - 1];
    parts.push({
      ...cost,
      x: previous ? round(previous.x + previous.w + gap) : 0,
      w: round(total ? (cost.amount / total) * usable : 0),
      color: SERIES[i % SERIES.length],
    });
  }

  const rate = (value: boolean) => {
    const next = rating === value ? null : value;
    setRating(next);
    onRate?.(next);
  };

  const secondary = `h-9 cursor-pointer rounded-full border-0 px-4 text-[13px] leading-[20px] font-[510] tracking-[-0.011em] whitespace-nowrap ${RING}`;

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
      <div className="p-5 pb-4 @2xl:p-6 @2xl:pb-4">
        <div className="flex items-start justify-between gap-4">
          <header className="min-w-0">
            <p
              className="m-0 flex items-center gap-2 text-[13px] leading-[20px] font-[510] tracking-[-0.011em]"
              style={{ color: c.soft }}
            >
              <Dot size={8} color={state.color} />
              {state.label}
            </p>
            <h3 className="m-0 mt-1 text-[20px] leading-[26px] font-[590] tracking-[-0.012em]">
              {title}
            </h3>
            <p
              className="m-0 mt-1 text-[13px] leading-[20px] tracking-[-0.011em]"
              style={{ color: c.sub }}
            >
              {verdict}
            </p>
          </header>
          <div className="shrink-0 text-right">
            <p className="m-0 text-[32px] leading-[32px] font-[510] tracking-[-0.022em] tabular-nums">
              ${(picked ? picked.amount : total).toFixed(2)}
            </p>
            <p
              className="m-0 mt-1.5 text-[13px] leading-[20px]"
              style={{ color: c.sub }}
            >
              {picked ? `${picked.label}'s share` : "Total cost"}
            </p>
          </div>
        </div>

        <div ref={barRef} className="mt-4 w-full" style={{ height: BAR_H }}>
          <svg
            role="img"
            aria-label={`Cost by bot: ${costs.map((x) => `${x.label} $${x.amount.toFixed(2)}`).join(", ")}.`}
            width={width}
            height={BAR_H}
            className="block"
          >
            {parts.map((part) => (
              <rect
                key={part.id}
                x={part.x}
                y={0}
                width={part.w}
                height={BAR_H}
                rx="3"
                fill={part.color}
                opacity={!focus || focus === part.id ? 1 : 0.3}
                className="motion-safe:transition-opacity motion-safe:duration-150"
              />
            ))}
          </svg>
        </div>
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {parts.map((part) => (
            <button
              key={part.id}
              type="button"
              data-cost={part.id}
              aria-pressed={focus === part.id}
              onClick={() => setFocus(focus === part.id ? null : part.id)}
              className={`flex h-7 cursor-pointer items-center gap-2 rounded-full border-0 px-3 text-[13px] leading-[20px] font-[510] tracking-[-0.011em] motion-safe:transition-opacity motion-safe:duration-150 ${RING}`}
              style={{
                background: c.chip,
                color: c.text,
                opacity: !focus || focus === part.id ? 1 : 0.45,
              }}
            >
              <Dot size={8} color={part.color} />
              {part.label}
              <span className="tabular-nums" style={{ color: c.sub }}>
                ${part.amount.toFixed(2)}
              </span>
            </button>
          ))}
        </div>
      </div>

      <dl
        className="m-0 grid grid-cols-2 gap-x-4 gap-y-3 border-t px-5 py-4 @2xl:grid-cols-4 @2xl:px-6"
        style={{ borderColor: c.border }}
      >
        {stats.map((s) => (
          <div key={s.label} className="min-w-0">
            <dt
              className="truncate text-[12px] leading-[16px] tracking-[-0.005em]"
              style={{ color: c.faint }}
            >
              {s.label}
            </dt>
            <dd className="m-0 mt-0.5 flex items-baseline gap-1.5 tabular-nums">
              <span className="truncate text-[16px] leading-[22px] font-[510] tracking-[-0.014em]">
                {s.value}
              </span>
              {s.change && (
                <span
                  className="shrink-0 text-[12px] leading-[16px] tracking-[-0.005em]"
                  style={{ color: s.better ? "var(--brand-3)" : "var(--primary)" }}
                >
                  {s.change.replace("-", "−")}
                </span>
              )}
            </dd>
          </div>
        ))}
      </dl>

      <div
        className="border-t px-5 pt-4 @2xl:px-6"
        style={{ borderColor: c.border }}
      >
        <div
          role="group"
          aria-label="Notes"
          className="relative grid h-8 rounded-full p-0.5"
          style={{
            background: c.chip,
            gridTemplateColumns: `repeat(${groups.length}, minmax(0, 1fr))`,
          }}
        >
          <span
            aria-hidden="true"
            className="absolute rounded-full motion-safe:transition-transform motion-safe:duration-300"
            style={{
              top: 2,
              bottom: 2,
              left: 2,
              width: `calc((100% - 4px) / ${groups.length})`,
              transform: `translateX(${tabIndex * 100}%)`,
              background: c.tab,
            }}
          />
          {groups.map((g) => (
            <button
              key={g.id}
              type="button"
              data-tab={g.id}
              aria-pressed={g.id === tab}
              onClick={() => setTab(g.id)}
              className={`relative cursor-pointer truncate rounded-full border-0 bg-transparent px-2 text-[12.5px] leading-[18px] font-[510] tracking-[-0.011em] tabular-nums motion-safe:transition-colors motion-safe:duration-200 ${RING}`}
              style={{ color: g.id === tab ? c.text : c.sub }}
            >
              {g.label} {g.notes.length}
            </button>
          ))}
        </div>

        {/* Every list shares one cell, so changing tab never changes the card's height. */}
        <div
          className="mt-2 grid"
          style={{ gridTemplateColumns: "minmax(0, 1fr)" }}
        >
          {groups.map((g) => {
            const on = g.id === tab;
            return (
              <ul
                key={g.id}
                aria-hidden={!on}
                className={`m-0 list-none p-0 [grid-area:1/1] motion-safe:transition-opacity motion-safe:duration-200 ${on ? "visible opacity-100" : "invisible opacity-0"}`}
              >
                {g.notes.map((note) => (
                  <li
                    key={note.id}
                    className="flex items-center justify-between gap-4 py-1.5 text-[13.5px] leading-[20px] tracking-[-0.011em]"
                  >
                    <span
                      className="min-w-0 truncate"
                      style={{ color: c.soft }}
                    >
                      {note.text}
                    </span>
                    <span
                      className="shrink-0 text-[12.5px] leading-[18px]"
                      style={{ color: c.faint }}
                    >
                      {note.detail}
                    </span>
                  </li>
                ))}
              </ul>
            );
          })}
        </div>
      </div>

      <footer
        className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t px-5 py-3.5 @2xl:px-6"
        style={{ borderColor: c.border }}
      >
        <div className="flex items-center gap-1.5">
          <span
            className="mr-1 text-[13px] leading-[20px] tracking-[-0.011em]"
            style={{ color: c.sub }}
          >
            Useful run?
          </span>
          {[true, false].map((value) => (
            <button
              key={String(value)}
              type="button"
              data-rate={value ? "up" : "down"}
              aria-label={value ? "Yes" : "No"}
              aria-pressed={rating === value}
              onClick={() => rate(value)}
              className={`flex cursor-pointer items-center justify-center rounded-full border-0 motion-safe:transition-colors motion-safe:duration-150 ${RING}`}
              style={{
                width: 32,
                height: 32,
                background: rating === value ? c.btn : c.chip,
                color: rating === value ? c.btnText : c.sub,
              }}
            >
              <Thumb down={!value} />
            </button>
          ))}
        </div>
        <div className="flex w-full justify-end gap-2 @md:w-auto">
          <button
            type="button"
            onClick={onRunAgain}
            className={`${secondary} flex-1 @md:flex-none`}
            style={{ background: c.chip, color: c.soft }}
          >
            Run again
          </button>
          <button
            type="button"
            onClick={action.onClick}
            className={`${secondary} flex-1 @md:flex-none`}
            style={{ background: c.btn, color: c.btnText }}
          >
            {action.label}
          </button>
        </div>
      </footer>
    </section>
  );
}
