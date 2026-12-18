"use client";

/**
 * Launch Phase Timeline, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";

export interface PhaseGate {
  id: string;
  label: string;
  /** The reading now, e.g. "1.4%". */
  value: string;
  /** The limit it has to meet, e.g. "under 1%". */
  target: string;
  pass: boolean;
  /** The reading after checks run again. Leave out if it won't change. */
  recheck?: string;
}

export interface LaunchPhase {
  id: string;
  label: string;
  /** Who gets it, e.g. "Team only". */
  audience: string;
  /** Share of users, from 0 to 100. */
  rollout: number;
  /** Short date range, e.g. "16 to 20 Mar". */
  dates: string;
  gates: PhaseGate[];
}

export interface LaunchPhaseTimelineProps extends Omit<
  React.ComponentPropsWithoutRef<"section">,
  "title"
> {
  theme?: "dark" | "light";
  title?: string;
  subtitle?: string;
  /** In rollout order. */
  phases?: LaunchPhase[];
  /** Which phase is live at the start, from 0. */
  defaultPhase?: number;
  /** How long a check takes, in milliseconds. */
  checkMs?: number;
  onPromote?: (phase: LaunchPhase) => void;
  onRollBack?: (phase: LaunchPhase) => void;
}

const FONT =
  '"Inter Variable", Inter, "SF Pro Display", -apple-system, BlinkMacSystemFont, sans-serif';
const ACCENT = "var(--brand-2)";
const GREEN = "var(--brand-3)";
const ORANGE = "var(--primary)";
const RING = "outline-none focus-visible:ring-2 focus-visible:ring-brand-2";
const H = 176;
const TOP = 10;
const BASE = H - 22;
const LEFT = 38;
const RIGHT = 8;

const PALETTES = {
  dark: {
    bg: "var(--background)",
    cell: "var(--background)",
    picked: "var(--surface-1)",
    border: "color-mix(in srgb, var(--foreground) 8%, transparent)",
    grid: "color-mix(in srgb, var(--foreground) 5%, transparent)",
    text: "var(--foreground)",
    soft: "var(--foreground)",
    sub: "var(--muted-foreground)",
    faint: "var(--muted-foreground)",
    chip: "color-mix(in srgb, var(--foreground) 5%, transparent)",
    fill: 0.2,
    btn: "var(--foreground)",
    btnText: "var(--background)",
  },
  light: {
    bg: "var(--surface-1)",
    cell: "var(--surface-1)",
    picked: "var(--background)",
    border: "color-mix(in srgb, var(--foreground) 8%, transparent)",
    grid: "color-mix(in srgb, var(--foreground) 6%, transparent)",
    text: "var(--foreground)",
    soft: "var(--foreground)",
    sub: "var(--muted-foreground)",
    faint: "var(--muted-foreground)",
    chip: "color-mix(in srgb, var(--foreground) 4%, transparent)",
    fill: 0.14,
    btn: "var(--foreground)",
    btnText: "var(--background)",
  },
};

const DEFAULT_PHASES: LaunchPhase[] = [
  {
    id: "team",
    label: "Team",
    audience: "Our own staff",
    rollout: 1,
    dates: "2 to 6 Mar",
    gates: [
      {
        id: "crash",
        label: "No serious bugs",
        value: "0 open",
        target: "0 open",
        pass: true,
      },
      {
        id: "answers",
        label: "Answer quality",
        value: "91%",
        target: "over 85%",
        pass: true,
      },
    ],
  },
  {
    id: "beta",
    label: "Beta",
    audience: "Customers who opted in",
    rollout: 5,
    dates: "9 to 13 Mar",
    gates: [
      {
        id: "errors",
        label: "Error rate",
        value: "0.8%",
        target: "under 2%",
        pass: true,
      },
      {
        id: "answers",
        label: "Answer quality",
        value: "92%",
        target: "over 88%",
        pass: true,
      },
      {
        id: "feedback",
        label: "Positive feedback",
        value: "84%",
        target: "over 75%",
        pass: true,
      },
    ],
  },
  {
    id: "early",
    label: "Early",
    audience: "A quarter of all customers",
    rollout: 25,
    dates: "16 to 20 Mar",
    gates: [
      {
        id: "errors",
        label: "Error rate",
        value: "1.4%",
        target: "under 1%",
        pass: false,
        recheck: "0.7%",
      },
      {
        id: "answers",
        label: "Answer quality",
        value: "93%",
        target: "over 90%",
        pass: true,
      },
      {
        id: "cost",
        label: "Cost per reply",
        value: "$0.31",
        target: "under $0.40",
        pass: true,
      },
      {
        id: "tickets",
        label: "Support tickets",
        value: "+2%",
        target: "under +5%",
        pass: true,
      },
    ],
  },
  {
    id: "wide",
    label: "Wide",
    audience: "Most customers",
    rollout: 60,
    dates: "23 to 27 Mar",
    gates: [
      {
        id: "errors",
        label: "Error rate",
        value: "0.6%",
        target: "under 1%",
        pass: true,
      },
      {
        id: "answers",
        label: "Answer quality",
        value: "94%",
        target: "over 90%",
        pass: true,
      },
      {
        id: "cost",
        label: "Cost per reply",
        value: "$0.29",
        target: "under $0.40",
        pass: true,
      },
    ],
  },
  {
    id: "all",
    label: "All",
    audience: "All customers",
    rollout: 100,
    dates: "From 30 Mar",
    gates: [
      {
        id: "errors",
        label: "Error rate",
        value: "0.5%",
        target: "under 1%",
        pass: true,
      },
      {
        id: "load",
        label: "Peak load tested",
        value: "2.1x",
        target: "over 2x",
        pass: true,
      },
    ],
  },
];

const round = (n: number) => Math.round(n * 10) / 10;

function useReducedMotion() {
  return React.useSyncExternalStore(
    (callback) => {
      const query = window.matchMedia("(prefers-reduced-motion: reduce)");
      query.addEventListener("change", callback);
      return () => query.removeEventListener("change", callback);
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}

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

function Mark({ ok, color }: { ok: boolean; color: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      width="16"
      height="16"
      fill="none"
      className="block shrink-0"
    >
      <path
        d={ok ? "m3.5 8.5 3 3 6-7" : "M8 3.5v5.5M8 12v.01"}
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function LaunchPhaseTimeline({
  theme: themeProp,
  title = "Roll out the new support assistant",
  subtitle = "Each phase opens only when its checks pass.",
  phases = DEFAULT_PHASES,
  defaultPhase = 2,
  checkMs = 1100,
  onPromote,
  onRollBack,
  className,
  style,
  ...rest
}: LaunchPhaseTimelineProps) {
  const theme = useMode(themeProp);
  const c = PALETTES[theme];
  const reduce = useReducedMotion();
  const [live, setLive] = React.useState(defaultPhase);
  const [viewing, setViewing] = React.useState(defaultPhase);
  const [rechecked, setRechecked] = React.useState<string[]>([]);
  const [checking, setChecking] = React.useState(false);
  const [wrapRef, width] = useWidth<HTMLDivElement>(980);
  const timer = React.useRef(0);
  const uid = React.useId();

  const last = phases.length - 1;
  const current = phases[live];
  const next = phases[live + 1];
  const shown = phases[viewing];
  const isViewingLive = viewing === live;

  const gateOf = (phase: LaunchPhase, gate: PhaseGate) => {
    const fixed = rechecked.includes(phase.id) && gate.recheck;
    return {
      value: fixed ? (gate.recheck as string) : gate.value,
      pass: fixed ? true : gate.pass,
    };
  };
  const failing = current
    ? current.gates.filter((g) => !gateOf(current, g).pass).length
    : 0;
  const canPromote = Boolean(next) && failing === 0 && !checking;

  React.useEffect(() => () => window.clearTimeout(timer.current), []);

  // The rollout as steps: flat through a phase, then up to the next one.
  const span = width - LEFT - RIGHT;
  const colW = span / phases.length;
  const x = (i: number) => round(LEFT + i * colW);
  const y = (v: number) => round(BASE - (v / 100) * (BASE - TOP));
  const stepPath = (from: number, to: number) => {
    let d = `M${x(from)} ${y(phases[from]?.rollout ?? 0)}`;
    for (let i = from; i <= to; i += 1) {
      const v = y(phases[i].rollout);
      d += ` L${x(i)} ${v} L${x(i + 1)} ${v}`;
    }
    return d;
  };
  const line = stepPath(0, live);
  const area = `${line} L${x(live + 1)} ${BASE} L${x(0)} ${BASE} Z`;
  const planned = live < last ? stepPath(live, last) : "";

  const runChecks = () => {
    if (checking) return;
    setChecking(true);
    timer.current = window.setTimeout(
      () => {
        setChecking(false);
        if (current) {
          setRechecked((prev) =>
            prev.includes(current.id) ? prev : [...prev, current.id],
          );
        }
      },
      reduce ? 0 : checkMs,
    );
  };

  const promote = () => {
    if (!canPromote || !next) return;
    setLive(live + 1);
    setViewing(live + 1);
    onPromote?.(next);
  };

  const rollBack = () => {
    const back = phases[live - 1];
    if (!back) return;
    setLive(live - 1);
    setViewing(live - 1);
    onRollBack?.(back);
  };

  const status = !next
    ? { text: "Fully rolled out", color: GREEN }
    : failing
      ? {
          text: `${failing} ${failing === 1 ? "check is" : "checks are"} holding this phase`,
          color: ORANGE,
        }
      : { text: `Ready for ${next.label}`, color: GREEN };

  return (
    <section
      aria-label={title}
      className={`@container w-full ${className ?? ""}`}
      style={{ background: c.bg, color: c.text, fontFamily: FONT, ...style }}
      {...rest}
    >
      <div className="p-5 pb-3 @3xl:px-8 @3xl:pt-7">
        <div className="flex items-start justify-between gap-4">
          <header className="min-w-0">
            <h2 className="m-0 text-[24px] leading-[30px] font-[590] tracking-[-0.018em]">
              {title}
            </h2>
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
              {current?.rollout}%
            </p>
            <p
              className="m-0 mt-1.5 text-[13px] leading-[20px] tabular-nums"
              style={{ color: c.sub }}
            >
              Phase {live + 1} of {phases.length}
            </p>
          </div>
        </div>

        <div ref={wrapRef} className="mt-3 w-full" style={{ height: H }}>
          <svg
            role="img"
            aria-label={`${current?.rollout}% of users, ${current?.label} phase. ${phases.map((p) => `${p.label} ${p.rollout}%`).join(", ")}.`}
            width={width}
            height={H}
            className="block"
          >
            <defs>
              <linearGradient id={uid} x1="0" x2="0" y1="0" y2="1">
                <stop stopColor={ACCENT} stopOpacity={c.fill} />
                <stop offset="1" stopColor={ACCENT} stopOpacity={c.fill} />
              </linearGradient>
            </defs>
            {[0, 50, 100].map((t) => (
              <g key={t}>
                <line
                  x1={LEFT}
                  x2={width - RIGHT}
                  y1={y(t)}
                  y2={y(t)}
                  stroke={c.grid}
                />
                <text x={0} y={y(t) + 4} fontSize="11" fill={c.faint}>
                  {t}%
                </text>
              </g>
            ))}
            <path d={area} fill={`url(#${uid})`} />
            {planned && (
              <path
                d={planned}
                fill="none"
                stroke={c.faint}
                strokeWidth="1.5"
                strokeDasharray="3 4"
              />
            )}
            <path d={line} fill="none" stroke={ACCENT} strokeWidth="1.75" />
            <line
              x1={x(live + 1)}
              x2={x(live + 1)}
              y1={TOP}
              y2={BASE}
              stroke={c.faint}
            />
            {phases.map((p, i) => (
              <text
                key={p.id}
                x={round(x(i) + colW / 2)}
                y={H - 5}
                textAnchor="middle"
                fontSize="11"
                fill={i === live ? c.text : c.faint}
              >
                {width < 520 ? `${p.rollout}%` : p.dates}
              </text>
            ))}
          </svg>
        </div>
      </div>

      <div
        role="group"
        aria-label="Phases"
        className="grid gap-px border-y"
        style={{
          background: c.border,
          borderColor: c.border,
          gridTemplateColumns: `repeat(${phases.length}, minmax(0, 1fr))`,
        }}
      >
        {phases.map((p, i) => {
          const state = i < live ? "Done" : i === live ? "Live" : "Soon";
          const on = i === viewing;
          return (
            <button
              key={p.id}
              type="button"
              data-phase={p.id}
              aria-pressed={on}
              onClick={() => setViewing(i)}
              className="min-w-0 cursor-pointer border-0 px-2.5 py-3 text-left outline-none focus-visible:ring-2 focus-visible:ring-brand-2 focus-visible:ring-inset motion-safe:transition-colors motion-safe:duration-150 @3xl:px-5"
              style={{ background: on ? c.picked : c.cell }}
            >
              <span
                className="block truncate text-[13.5px] leading-[20px] font-[510] tracking-[-0.011em]"
                style={{ color: i > live ? c.sub : c.text }}
              >
                {p.label}
              </span>
              <span
                className="mt-0.5 flex items-center gap-1.5 text-[12px] leading-[16px] tracking-[-0.005em]"
                style={{ color: c.faint }}
              >
                <Dot
                  size={6}
                  color={i < live ? GREEN : i === live ? ACCENT : c.faint}
                />
                <span className="truncate">{state}</span>
              </span>
            </button>
          );
        })}
      </div>

      {/* Every phase shares one cell, so moving between them never changes the block's height. */}
      <div
        className="grid p-5 @3xl:px-8"
        style={{ gridTemplateColumns: "minmax(0, 1fr)" }}
      >
        {phases.map((p, i) => {
          const on = i === viewing;
          return (
            <div
              key={p.id}
              aria-hidden={!on}
              className={`min-w-0 [grid-area:1/1] ${on ? "visible" : "invisible"}`}
            >
              <p className="m-0 text-[15px] leading-[22px] font-[590] tracking-[-0.012em]">
                {p.audience}
              </p>
              <p
                className="m-0 text-[12.5px] leading-[18px] tracking-[-0.008em] tabular-nums"
                style={{ color: c.faint }}
              >
                {p.dates}, {p.rollout}% of users
              </p>
              <ul
                className="m-0 mt-3 grid list-none gap-x-8 p-0 @3xl:grid-cols-2"
                style={{ minHeight: 84 }}
              >
                {p.gates.map((g) => {
                  const reading = gateOf(p, g);
                  const pending = i > live;
                  return (
                    <li
                      key={g.id}
                      className="flex items-center gap-2.5 border-t py-2 text-[13px] leading-[20px] tracking-[-0.011em]"
                      style={{ borderColor: c.border }}
                    >
                      <Mark
                        ok={reading.pass}
                        color={
                          pending ? c.faint : reading.pass ? GREEN : ORANGE
                        }
                      />
                      <span
                        className="min-w-0 flex-1 truncate"
                        style={{ color: c.soft }}
                      >
                        {g.label}
                      </span>
                      <span
                        className="shrink-0 tabular-nums"
                        style={{ color: c.faint }}
                      >
                        {g.target}
                      </span>
                      <span
                        className="shrink-0 text-right font-[510] tabular-nums"
                        style={{
                          width: 52,
                          color: pending
                            ? c.faint
                            : reading.pass
                              ? c.text
                              : ORANGE,
                        }}
                      >
                        {pending ? "Waiting" : reading.value}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </div>

      <footer
        className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 border-t px-5 py-3.5 @3xl:px-8"
        style={{ borderColor: c.border }}
      >
        <p
          aria-live="polite"
          className="m-0 flex min-w-0 items-center gap-2 text-[13px] leading-[20px] font-[510] tracking-[-0.011em]"
        >
          <Dot size={8} color={checking ? ACCENT : status.color} />
          <span className="truncate">
            {checking
              ? "Running the checks"
              : isViewingLive
                ? status.text
                : `Viewing ${shown?.label}. ${current?.label} is live`}
          </span>
        </p>
        <div className="flex w-full justify-end gap-2 @2xl:w-auto">
          <button
            type="button"
            data-back=""
            disabled={live === 0 || checking}
            onClick={rollBack}
            className={`h-9 flex-1 cursor-pointer rounded-full border-0 px-3 text-[13px] leading-[20px] font-[510] tracking-[-0.011em] whitespace-nowrap disabled:cursor-default @2xl:flex-none ${RING}`}
            style={{
              background: c.chip,
              color: live === 0 ? c.faint : c.soft,
            }}
          >
            Roll back
          </button>
          <button
            type="button"
            data-check=""
            disabled={checking || !next}
            onClick={runChecks}
            className={`h-9 flex-1 cursor-pointer rounded-full border-0 px-3 text-[13px] leading-[20px] font-[510] tracking-[-0.011em] whitespace-nowrap disabled:cursor-default @2xl:flex-none ${RING}`}
            style={{
              background: c.chip,
              color: checking || !next ? c.faint : c.soft,
            }}
          >
            Run checks
          </button>
          <button
            type="button"
            data-promote=""
            disabled={!canPromote}
            onClick={promote}
            className={`h-9 flex-1 cursor-pointer rounded-full border-0 text-[13px] leading-[20px] font-[510] tracking-[-0.011em] whitespace-nowrap tabular-nums disabled:cursor-default @2xl:w-[128px] @2xl:flex-none ${RING}`}
            style={{
              background: canPromote ? c.btn : c.chip,
              color: canPromote ? c.btnText : c.faint,
            }}
          >
            {next ? `Open to ${next.rollout}%` : "All open"}
          </button>
        </div>
      </footer>
    </section>
  );
}
