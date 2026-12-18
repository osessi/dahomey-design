"use client";

/**
 * Goal vs Outcome Card, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";

export interface GoalResult {
  id: string;
  label: string;
  /** Shown after the numbers, e.g. "%". */
  unit?: string;
  target: number;
  /** Set when lower is better, such as a reply time. */
  lowerIsBetter?: boolean;
  /** The result for each period, in the same order as periods. */
  actual: number[];
  /** What happened, for each period. */
  notes: string[];
}

export interface GoalVsOutcomeCardProps extends Omit<
  React.ComponentPropsWithoutRef<"section">,
  "title"
> {
  theme?: "dark" | "light";
  title?: string;
  subtitle?: string;
  periods?: string[];
  goals?: GoalResult[];
}

const FONT =
  '"Inter Variable", Inter, "SF Pro Display", -apple-system, BlinkMacSystemFont, sans-serif';
const ACCENT = "var(--brand-2)";
const GREEN = "var(--brand-3)";
const ORANGE = "var(--primary)";
const RING = "outline-none focus-visible:ring-2 focus-visible:ring-brand-2";
const ROW = 52;
const BAR_H = 8;

const PALETTES = {
  dark: {
    card: "var(--background)",
    border: "color-mix(in srgb, var(--foreground) 8%, transparent)",
    track: "color-mix(in srgb, var(--foreground) 8%, transparent)",
    text: "var(--foreground)",
    soft: "var(--foreground)",
    sub: "var(--muted-foreground)",
    faint: "var(--muted-foreground)",
    chip: "color-mix(in srgb, var(--foreground) 5%, transparent)",
    row: "color-mix(in srgb, var(--foreground) 5%, transparent)",
  },
  light: {
    card: "var(--surface-1)",
    border: "color-mix(in srgb, var(--foreground) 8%, transparent)",
    track: "color-mix(in srgb, var(--foreground) 8%, transparent)",
    text: "var(--foreground)",
    soft: "var(--foreground)",
    sub: "var(--muted-foreground)",
    faint: "var(--muted-foreground)",
    chip: "color-mix(in srgb, var(--foreground) 4%, transparent)",
    row: "color-mix(in srgb, var(--foreground) 4%, transparent)",
  },
};

const DEFAULT_PERIODS = ["This run", "Last run"];

const DEFAULT_GOALS: GoalResult[] = [
  {
    id: "solved",
    label: "Tickets solved",
    target: 400,
    actual: [436, 352],
    notes: [
      "Beat the goal after the new refund rules went live.",
      "Fell short because two sources were offline on Tuesday.",
    ],
  },
  {
    id: "reply",
    label: "First reply time",
    unit: " min",
    target: 30,
    lowerIsBetter: true,
    actual: [24, 41],
    notes: [
      "Replies sped up once drafts stopped waiting for review.",
      "Every draft waited for review, which added ten minutes.",
    ],
  },
  {
    id: "csat",
    label: "Customer rating",
    unit: "%",
    target: 92,
    actual: [89, 93],
    notes: [
      "Refund replies felt too short, and ratings dipped on those.",
      "Longer replies scored well, but took more time.",
    ],
  },
  {
    id: "cost",
    label: "Cost per ticket",
    unit: "¢",
    target: 12,
    lowerIsBetter: true,
    actual: [9, 14],
    notes: [
      "The smaller model handled most routine tickets.",
      "Everything went to the large model, so costs ran high.",
    ],
  },
];

const hit = (goal: GoalResult, value: number) =>
  goal.lowerIsBetter ? value <= goal.target : value >= goal.target;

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
      <circle
        cx={r}
        cy={r}
        r={r}
        className="motion-safe:transition-[fill] motion-safe:duration-200"
        style={{ fill: color }}
      />
    </svg>
  );
}

export function GoalVsOutcomeCard({
  theme: themeProp,
  title = "Support bot, March goals",
  subtitle = "What we asked for against what happened.",
  periods = DEFAULT_PERIODS,
  goals = DEFAULT_GOALS,
  className,
  style,
  ...rest
}: GoalVsOutcomeCardProps) {
  const theme = useMode(themeProp);
  const c = PALETTES[theme];
  const [period, setPeriod] = React.useState(0);
  const [selected, setSelected] = React.useState(goals[0]?.id ?? "");
  const [wrapRef, width] = useWidth<HTMLDivElement>(620);

  const met = goals.filter((g) => hit(g, g.actual[period] ?? 0)).length;
  const percent = goals.length ? Math.round((met / goals.length) * 100) : 0;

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
      <div className="p-5 pb-3 @xl:p-6 @xl:pb-3">
        <div className="flex items-start justify-between gap-4">
          <header className="min-w-0">
            <h3 className="m-0 text-[20px] leading-[26px] font-[590] tracking-[-0.012em]">
              {title}
            </h3>
            <p
              className="m-0 mt-1 text-[13px] leading-[20px] tracking-[-0.011em]"
              style={{ color: c.sub }}
            >
              {subtitle}
            </p>
          </header>
          <div className="shrink-0 text-right">
            <p
              aria-live="polite"
              className="m-0 text-[32px] leading-[32px] font-[510] tracking-[-0.022em] tabular-nums"
            >
              {percent}%
            </p>
            <p
              className="m-0 mt-1.5 text-[13px] leading-[20px] tabular-nums"
              style={{ color: c.sub }}
            >
              {met} of {goals.length} goals met
            </p>
          </div>
        </div>
        <div role="group" aria-label="Period" className="mt-3 flex gap-1.5">
          {periods.map((label, i) => {
            const on = i === period;
            return (
              <button
                key={label}
                type="button"
                data-period={i}
                aria-pressed={on}
                onClick={() => setPeriod(i)}
                className={`flex h-7 cursor-pointer items-center rounded-full border-0 px-3 text-[13px] leading-[20px] font-[510] tracking-[-0.011em] motion-safe:transition-colors motion-safe:duration-150 ${RING}`}
                style={{
                  background: on ? c.chip : "transparent",
                  color: on ? c.text : c.sub,
                }}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      <div ref={wrapRef} className="px-3 @xl:px-4">
        {goals.map((goal) => {
          const value = goal.actual[period] ?? 0;
          const ok = hit(goal, value);
          const on = selected === goal.id;
          const peak = Math.max(goal.target, ...goal.actual) * 1.15;
          const inner = Math.max(40, width - 20);
          const fill = Math.round((value / peak) * inner);
          const mark = Math.round((goal.target / peak) * inner);
          return (
            <button
              key={goal.id}
              type="button"
              data-goal={goal.id}
              aria-current={on ? "true" : undefined}
              onClick={() => setSelected(goal.id)}
              className={`block w-full cursor-pointer rounded-lg border-0 bg-transparent px-2.5 text-left motion-safe:transition-colors motion-safe:duration-150 ${RING}`}
              style={{
                height: ROW,
                background: on ? c.row : "transparent",
              }}
            >
              <span className="flex items-center justify-between gap-3 pt-2">
                <span className="flex min-w-0 items-center gap-2 text-[13.5px] leading-[20px] font-[510] tracking-[-0.011em]">
                  <Dot size={8} color={ok ? GREEN : ORANGE} />
                  <span className="truncate" style={{ color: c.text }}>
                    {goal.label}
                  </span>
                </span>
                <span
                  className="shrink-0 text-[13px] leading-[20px] tracking-[-0.011em] tabular-nums"
                  style={{ color: c.sub }}
                >
                  <span className="font-[510]" style={{ color: c.text }}>
                    {value}
                    {goal.unit}
                  </span>{" "}
                  of {goal.target}
                  {goal.unit}
                </span>
              </span>
              <svg
                aria-hidden="true"
                width={inner}
                height={14}
                className="mt-0.5 block"
              >
                <rect
                  y={3}
                  width={inner}
                  height={BAR_H}
                  rx="3"
                  fill={c.track}
                />
                <rect
                  y={3}
                  width={fill}
                  height={BAR_H}
                  rx="3"
                  fill={ok ? ACCENT : ORANGE}
                  className="motion-safe:transition-[width,fill] motion-safe:duration-300"
                />
                <line
                  x1={mark}
                  x2={mark}
                  y1={0}
                  y2={14}
                  stroke={c.text}
                  strokeWidth="1.5"
                />
              </svg>
            </button>
          );
        })}
      </div>

      {/* Every note shares one cell, so changing goal or period never changes the height. */}
      <div
        className="mt-3 grid border-t px-5 py-4 @xl:px-6"
        style={{
          borderColor: c.border,
          gridTemplateColumns: "minmax(0, 1fr)",
        }}
      >
        {goals.flatMap((goal) =>
          periods.map((label, i) => {
            const on = goal.id === selected && i === period;
            return (
              <p
                key={`${goal.id}-${label}`}
                aria-hidden={!on}
                className={`m-0 text-[13.5px] leading-[20px] tracking-[-0.011em] [grid-area:1/1] motion-safe:transition-opacity motion-safe:duration-200 ${on ? "visible opacity-100" : "invisible opacity-0"}`}
                style={{ color: c.soft }}
              >
                {goal.notes[i]}
              </p>
            );
          }),
        )}
      </div>
    </section>
  );
}
