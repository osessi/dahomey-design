"use client";

/**
 * Side by Side Runs, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";

export interface RunAttempt {
  id: string;
  name: string;
  /** How it was run, e.g. a model or a prompt. */
  setup: string;
  /** From 0 to 100. */
  score: number;
  /** In seconds. */
  seconds: number;
  /** In dollars. */
  cost: number;
  /** The result, or a short part of it. */
  output: string;
}

export interface SideBySideRunsProps extends Omit<
  React.ComponentPropsWithoutRef<"section">,
  "title"
> {
  theme?: "dark" | "light";
  title?: string;
  subtitle?: string;
  attempts?: RunAttempt[];
  onChoose?: (attempt: RunAttempt | null) => void;
}

const FONT =
  '"Inter Variable", Inter, "SF Pro Display", -apple-system, BlinkMacSystemFont, sans-serif';
const ACCENT = "var(--brand-2)";
const GREEN = "var(--brand-3)";
const RING = "outline-none focus-visible:ring-2 focus-visible:ring-brand-2";

const PALETTES = {
  dark: {
    card: "var(--background)",
    inset: "var(--surface-2)",
    border: "color-mix(in srgb, var(--foreground) 8%, transparent)",
    track: "color-mix(in srgb, var(--foreground) 10%, transparent)",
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
    inset: "var(--background)",
    border: "color-mix(in srgb, var(--foreground) 8%, transparent)",
    track: "color-mix(in srgb, var(--foreground) 10%, transparent)",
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

const DEFAULT_ATTEMPTS: RunAttempt[] = [
  {
    id: "a",
    name: "Attempt A",
    setup: "Large model, short prompt",
    score: 81,
    seconds: 42,
    cost: 0.18,
    output:
      "Your refund was declined because the order is past 30 days. Please contact us if you think that's wrong.",
  },
  {
    id: "b",
    name: "Attempt B",
    setup: "Large model, with policy",
    score: 94,
    seconds: 58,
    cost: 0.26,
    output:
      "Sorry about this. The order is past our 30-day window, but as a member you can have store credit today.",
  },
  {
    id: "c",
    name: "Attempt C",
    setup: "Small model, with policy",
    score: 88,
    seconds: 19,
    cost: 0.04,
    output:
      "Sorry, this order is past 30 days. You can still get store credit as a member. Shall I add it now?",
  },
];

const cost = (n: number) => `$${n.toFixed(2)}`;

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

export function SideBySideRuns({
  theme: themeProp,
  title = "Draft a refund reply",
  subtitle = "Three attempts at the same task.",
  attempts = DEFAULT_ATTEMPTS,
  onChoose,
  className,
  style,
  ...rest
}: SideBySideRunsProps) {
  const theme = useMode(themeProp);
  const c = PALETTES[theme];
  const [chosen, setChosen] = React.useState<string | null>(null);
  const [view, setView] = React.useState(attempts[0]?.id ?? "");
  const viewIndex = Math.max(
    0,
    attempts.findIndex((a) => a.id === view),
  );

  const bestScore = Math.max(...attempts.map((a) => a.score));
  const bestTime = Math.min(...attempts.map((a) => a.seconds));
  const bestCost = Math.min(...attempts.map((a) => a.cost));
  const lead = attempts.find((a) => a.id === chosen) ?? null;
  const top = attempts.find((a) => a.score === bestScore);

  const choose = (id: string | null) => {
    setChosen(id);
    onChoose?.(attempts.find((a) => a.id === id) ?? null);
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
      <div className="p-5 pb-4 @2xl:p-6 @2xl:pb-4">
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
              {(lead ?? top)?.score}
            </p>
            <p
              className="m-0 mt-1.5 text-[13px] leading-[20px]"
              style={{ color: c.sub }}
            >
              {lead ? `${lead.name}, chosen` : `${top?.name} scored highest`}
            </p>
          </div>
        </div>

        {/* Phones compare one attempt at a time. */}
        <div
          role="group"
          aria-label="Attempt"
          className="relative mt-3 grid h-8 rounded-full @2xl:hidden"
          style={{
            padding: 2,
            background: c.chip,
            gridTemplateColumns: `repeat(${attempts.length}, minmax(0, 1fr))`,
          }}
        >
          <span
            aria-hidden="true"
            className="absolute rounded-full motion-safe:transition-transform motion-safe:duration-300"
            style={{
              top: 2,
              bottom: 2,
              left: 2,
              width: `calc((100% - 4px) / ${attempts.length})`,
              transform: `translateX(${viewIndex * 100}%)`,
              background: c.tab,
            }}
          />
          {attempts.map((a) => (
            <button
              key={a.id}
              type="button"
              aria-pressed={a.id === view}
              onClick={() => setView(a.id)}
              className={`relative cursor-pointer truncate rounded-full border-0 bg-transparent px-2 text-[12.5px] leading-[18px] font-[510] tracking-[-0.011em] ${RING}`}
              style={{ color: a.id === view ? c.text : c.sub }}
            >
              {a.name}
            </button>
          ))}
        </div>
      </div>

      <div
        className="grid gap-2 px-3 @2xl:gap-3 @2xl:px-4"
        style={{ gridTemplateColumns: "minmax(0, 1fr)" }}
      >
        <div className="grid gap-2 @2xl:grid-cols-3 @2xl:gap-3">
          {attempts.map((a) => {
            const picked = chosen === a.id;
            const dim = chosen !== null && !picked;
            const stats = [
              {
                label: "Time",
                value: `${a.seconds}s`,
                best: a.seconds === bestTime,
              },
              { label: "Cost", value: cost(a.cost), best: a.cost === bestCost },
            ];
            return (
              <article
                key={a.id}
                data-attempt={a.id}
                className={`flex min-w-0 flex-col rounded-xl border p-4 [grid-area:1/1] motion-safe:transition-[opacity,border-color] motion-safe:duration-200 @2xl:[grid-area:auto] ${a.id === view ? "" : "invisible @2xl:visible"}`}
                style={{
                  background: c.inset,
                  borderColor: picked ? ACCENT : c.border,
                  opacity: dim ? 0.55 : 1,
                }}
              >
                <p className="m-0 text-[14px] leading-[20px] font-[590] tracking-[-0.012em]">
                  {a.name}
                </p>
                <p
                  className="m-0 truncate text-[12px] leading-[16px] tracking-[-0.005em]"
                  style={{ color: c.faint }}
                >
                  {a.setup}
                </p>

                <div className="mt-3 flex items-center gap-2.5">
                  <svg
                    aria-hidden="true"
                    width="100%"
                    height="4"
                    className="block min-w-0 flex-1"
                  >
                    <rect width="100%" height="4" rx="2" fill={c.track} />
                    <rect
                      width={`${a.score}%`}
                      height="4"
                      rx="2"
                      fill={a.score === bestScore ? ACCENT : c.sub}
                    />
                  </svg>
                  <span className="shrink-0 text-[13px] leading-[20px] font-[510] tabular-nums">
                    {a.score}
                  </span>
                </div>

                <dl className="m-0 mt-2 grid grid-cols-2 gap-x-3">
                  {stats.map((s) => (
                    <div key={s.label} className="min-w-0">
                      <dt
                        className="text-[12px] leading-[16px] tracking-[-0.005em]"
                        style={{ color: c.faint }}
                      >
                        {s.label}
                      </dt>
                      <dd className="m-0 flex items-center gap-1.5 text-[14px] leading-[20px] font-[510] tracking-[-0.011em] tabular-nums">
                        {s.value}
                        {s.best && <Dot size={6} color={GREEN} />}
                      </dd>
                    </div>
                  ))}
                </dl>

                <p
                  className="m-0 mt-3 text-[13px] leading-[20px] tracking-[-0.011em]"
                  style={{ color: c.soft }}
                >
                  {a.output}
                </p>

                <div className="mt-auto pt-3">
                  <button
                    type="button"
                    data-choose={a.id}
                    aria-pressed={picked}
                    onClick={() => choose(picked ? null : a.id)}
                    className={`h-9 w-full cursor-pointer rounded-full border-0 text-[13px] leading-[20px] font-[510] tracking-[-0.011em] ${RING}`}
                    style={{
                      background: picked ? c.btn : c.chip,
                      color: picked ? c.btnText : c.soft,
                    }}
                  >
                    {picked ? "Chosen" : "Choose this one"}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      <p
        aria-live="polite"
        className="m-0 flex items-center gap-2 px-5 py-3.5 text-[13px] leading-[20px] tracking-[-0.011em] @2xl:px-6"
        style={{ color: c.sub }}
      >
        <Dot size={6} color={GREEN} />
        <span className="truncate">
          {lead
            ? `${lead.name} goes forward. The others are set aside.`
            : "Green marks the best time and cost."}
        </span>
      </p>
    </section>
  );
}
