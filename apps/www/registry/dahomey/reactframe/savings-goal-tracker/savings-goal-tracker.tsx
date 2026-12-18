"use client";

/**
 * Savings Goal Tracker, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";
import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export interface SavingsGoal {
  id: string;
  name: string;
  emoji: string;
  target: number;
  history: number[]; // balance at the end of each past month, oldest first
  monthly: number;
  autoSave: boolean;
  color: string;
}

export interface SavingsGoalTrackerProps {
  goals?: SavingsGoal[];
  /** Month of the last history point, as YYYY-MM. */
  currentMonth?: string;
  currency?: string;
  onContribute?: (id: string, amount: number) => void;
  theme?: "dark" | "light";
  className?: string;
}

const PALETTES = {
  dark: { bg: "var(--background)", text: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 64%, transparent)", faint: "color-mix(in srgb, var(--foreground) 38%, transparent)", card: "var(--surface-1)", well: "color-mix(in srgb, var(--foreground) 4%, transparent)", border: "color-mix(in srgb, var(--foreground) 8%, transparent)", grid: "color-mix(in srgb, var(--foreground) 6%, transparent)", track: "color-mix(in srgb, var(--foreground) 8%, transparent)", on: "var(--foreground)", onText: "var(--background)", good: "var(--brand-3)", warn: "var(--primary)", ring: "color-mix(in srgb, var(--foreground) 60%, transparent)" },
  light: { bg: "var(--background)", text: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 64%, transparent)", faint: "color-mix(in srgb, var(--foreground) 42%, transparent)", card: "var(--surface-1)", well: "color-mix(in srgb, var(--foreground) 3%, transparent)", border: "color-mix(in srgb, var(--foreground) 9%, transparent)", grid: "color-mix(in srgb, var(--foreground) 6%, transparent)", track: "color-mix(in srgb, var(--foreground) 8%, transparent)", on: "var(--foreground)", onText: "var(--background)", good: "var(--brand-3)", warn: "var(--primary)", ring: "color-mix(in srgb, var(--foreground) 50%, transparent)" },
};
const GOALS: SavingsGoal[] = [
  { id: "emergency", name: "Emergency fund", emoji: "🛟", target: 6000, history: [2100, 2400, 2750, 3050, 3400, 3780], monthly: 350, autoSave: true, color: "var(--primary)" },
  { id: "japan", name: "Japan trip", emoji: "🗻", target: 3200, history: [300, 520, 700, 980, 1150, 1420], monthly: 200, autoSave: true, color: "var(--primary)" },
  { id: "laptop", name: "New laptop", emoji: "💻", target: 1800, history: [0, 0, 150, 260, 420, 610], monthly: 120, autoSave: false, color: "var(--brand-3)" },
];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const addMonths = (ym: string, n: number) => {
  const [y, m] = ym.split("-").map(Number);
  const t = y * 12 + (m - 1) + n;
  return { y: Math.floor(t / 12), m: t % 12 };
};
const label = (ym: string, n: number, withYear = false) => {
  const { y, m } = addMonths(ym, n);
  return withYear ? `${MONTHS[m]} ${y}` : MONTHS[m];
};

function Counter({ value, currency, reduce }: { value: number; currency: string; reduce: boolean }) {
  const mv = useMotionValue(value);
  const text = useTransform(mv, (v) => `${currency}${Math.round(v).toLocaleString("en-US")}`);
  React.useEffect(() => {
    if (reduce) {
      mv.set(value);
      return;
    }
    const c = animate(mv, value, { duration: 0.6, ease: [0.22, 1, 0.36, 1] });
    return () => c.stop();
  }, [value, reduce, mv]);
  return <motion.span>{text}</motion.span>;
}

export function SavingsGoalTracker({ goals: initial = GOALS, currentMonth = "2026-11", currency = "€", onContribute, theme: themeProp, className }: SavingsGoalTrackerProps) {
  const theme = useMode(themeProp);
  const p = PALETTES[theme];
  const reduce = !!useReducedMotion();
  const uid = React.useId();
  const [goals, setGoals] = React.useState(initial);
  const [active, setActive] = React.useState(initial[0]?.id ?? "");
  const [hover, setHover] = React.useState<number | null>(null);
  const [custom, setCustom] = React.useState("");
  const [cheer, setCheer] = React.useState<string | null>(null);
  const [chartW, setChartW] = React.useState(560);
  const chartRef = React.useRef<HTMLDivElement>(null);

  // Draw the chart at its real pixel width so labels stay readable on phones.
  React.useEffect(() => {
    const el = chartRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setChartW(Math.max(280, Math.round(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  React.useEffect(() => {
    if (!cheer) return;
    const t = setTimeout(() => setCheer(null), 2600);
    return () => clearTimeout(t);
  }, [cheer]);

  const g = goals.find((x) => x.id === active) ?? goals[0];
  const saved = g.history[g.history.length - 1];
  const pct = Math.min(1, saved / g.target);
  const left = Math.max(0, g.target - saved);
  const rate = g.autoSave ? g.monthly : 0;
  const monthsLeft = left === 0 ? 0 : rate > 0 ? Math.ceil(left / rate) : null;
  const money = (n: number) => `${currency}${Math.round(n).toLocaleString("en-US")}`;

  // Chart: past balances + projection to the target, one y-axis.
  const past = g.history.length;
  const futureN = monthsLeft === null ? 6 : Math.min(Math.max(monthsLeft, 1), 18);
  const proj = Array.from({ length: futureN }, (_, i) => Math.min(g.target, saved + rate * (i + 1)));
  const series = [...g.history, ...proj];
  const W = chartW;
  const H = chartW < 420 ? 180 : 200;
  const PAD = { l: 44, r: 12, t: 14, b: 26 };
  const maxY = Math.max(g.target * 1.08, ...series);
  const x = (i: number) => PAD.l + (i / (series.length - 1)) * (W - PAD.l - PAD.r);
  const y = (v: number) => PAD.t + (1 - v / maxY) * (H - PAD.t - PAD.b);
  const pastPath = g.history.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
  const projPath = [saved, ...proj].map((v, i) => `${i ? "L" : "M"}${x(past - 1 + i).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
  const area = `${pastPath} L${x(past - 1).toFixed(1)},${y(0)} L${x(0)},${y(0)} Z`;
  const ticks = [0, 0.5, 1].map((f) => Math.round((g.target * f) / 100) * 100);
  const step = Math.ceil(series.length / 7);

  const contribute = (amount: number) => {
    if (amount <= 0) return;
    const before = saved / g.target;
    setGoals((list) => list.map((x) => (x.id === g.id ? { ...x, history: [...x.history.slice(0, -1), x.history[x.history.length - 1] + amount] } : x)));
    onContribute?.(g.id, amount);
    const after = (saved + amount) / g.target;
    if (before < 1 && after >= 1) setCheer(`🎉 ${g.name} is fully funded!`);
    else if (before < 0.5 && after >= 0.5) setCheer(`Halfway there on ${g.name}`);
    else setCheer(`+${money(amount)} added to ${g.name}`);
  };
  const update = (patch: Partial<SavingsGoal>) => setGoals((list) => list.map((x) => (x.id === g.id ? { ...x, ...patch } : x)));

  const ring = { ["--tw-ring-color" as string]: p.ring, ["--tw-ring-offset-color" as string]: p.card } as React.CSSProperties;
  const focus = "outline-none focus-visible:ring-2 focus-visible:ring-offset-2";
  const onTrack = monthsLeft !== null;
  const hv = hover !== null ? (series[hover] ?? null) : null;

  return (
    <section className={cn("@container relative w-full", className)} style={{ background: p.bg, color: p.text }}>
      <div className="mx-auto max-w-5xl px-4 py-10 @[640px]:px-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="m-0 text-[22px] font-semibold tracking-[-0.01em]">Savings goals</h2>
            <p className="m-0 mt-1 text-[13.5px]" style={{ color: p.muted }}>
              {money(goals.reduce((a, x) => a + x.history[x.history.length - 1], 0))} saved across {goals.length} goals
            </p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 @[780px]:grid-cols-[260px_minmax(0,1fr)]">
          {/* Goal list */}
          <div role="tablist" aria-label="Goals" aria-orientation="vertical" className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] @[780px]:flex-col @[780px]:overflow-visible">
            {goals.map((x) => {
              const s = x.history[x.history.length - 1];
              const f = Math.min(1, s / x.target);
              const sel = x.id === g.id;
              return (
                <button key={x.id} type="button" role="tab" aria-selected={sel} aria-controls={`${uid}-panel`} onClick={() => (setActive(x.id), setHover(null))} className={cn("min-w-[200px] shrink-0 cursor-pointer rounded-xl border p-3 text-left @[780px]:min-w-0", focus)} style={{ borderColor: sel ? p.ring.replace(/[\d.]+\)$/, "0.4)") : p.border, background: sel ? p.well : p.card, color: p.text, ...ring }}>
                  <span className="flex items-center gap-2.5">
                    <span className="grid h-8 w-8 place-items-center rounded-lg text-[16px]" style={{ background: `color-mix(in srgb, ${x.color} 14.9%, transparent)` }} aria-hidden="true">
                      {x.emoji}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] font-medium">{x.name}</span>
                      <span className="block text-[11.5px] tabular-nums" style={{ color: p.faint }}>
                        {money(s)} of {money(x.target)}
                      </span>
                    </span>
                    <span className="text-[12px] font-medium tabular-nums">{Math.round(f * 100)}%</span>
                  </span>
                  <span className="mt-2.5 block h-1.5 overflow-hidden rounded-full" style={{ background: p.track }}>
                    <motion.span className="block h-full rounded-full" initial={false} animate={{ width: `${f * 100}%` }} transition={{ duration: reduce ? 0 : 0.6, ease: [0.22, 1, 0.36, 1] }} style={{ background: x.color }} />
                  </span>
                </button>
              );
            })}
          </div>

          {/* Detail */}
          <div id={`${uid}-panel`} role="tabpanel" className="rounded-xl border p-5" style={{ background: p.card, borderColor: p.border }}>
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="m-0 flex items-center gap-2 text-[13px]" style={{ color: p.muted }}>
                  <span aria-hidden="true">{g.emoji}</span> {g.name}
                </p>
                <p className="m-0 mt-1.5 text-[30px] leading-none font-semibold tracking-[-0.02em] tabular-nums">
                  <Counter value={saved} currency={currency} reduce={reduce} />
                  <span className="ml-1.5 text-[14px] font-normal" style={{ color: p.faint }}>
                    of {money(g.target)}
                  </span>
                </p>
                <p className="m-0 mt-2 flex items-baseline gap-1.5 text-[12.5px]" style={{ color: left === 0 ? p.good : onTrack ? p.text : p.warn }} aria-live="polite">
                  <span aria-hidden="true">{left === 0 ? "✓" : onTrack ? "●" : "▲"}</span>
                  {left === 0 ? "Goal reached" : onTrack ? `On track for ${label(currentMonth, monthsLeft!, true)} · ${monthsLeft} ${monthsLeft === 1 ? "month" : "months"} to go` : "No auto-save · turn it on to see a finish date"}
                </p>
              </div>
              <svg width="64" height="64" viewBox="0 0 64 64" className="shrink-0" role="img" aria-label={`${Math.round(pct * 100)}% funded`}>
                <circle cx="32" cy="32" r="27" fill="none" stroke={p.track} strokeWidth="6" />
                <motion.circle cx="32" cy="32" r="27" fill="none" stroke={g.color} strokeWidth="6" strokeLinecap="round" transform="rotate(-90 32 32)" initial={false} animate={{ pathLength: pct }} transition={{ duration: reduce ? 0 : 0.7, ease: [0.22, 1, 0.36, 1] }} />
                <text x="32" y="36" textAnchor="middle" fontSize="13" fontWeight="600" fill={p.text}>
                  {Math.round(pct * 100)}%
                </text>
              </svg>
            </div>

            {/* Chart */}
            <div ref={chartRef} className="relative mt-4">
              <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full touch-none" role="img" aria-label={`Balance from ${label(currentMonth, -(past - 1))} to ${label(currentMonth, 0)}, projected to reach ${money(g.target)}${onTrack ? ` in ${label(currentMonth, monthsLeft!, true)}` : ""}`} onPointerMove={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                const px = ((e.clientX - r.left) / r.width) * W;
                const i = Math.round(((px - PAD.l) / (W - PAD.l - PAD.r)) * (series.length - 1));
                setHover(i >= 0 && i < series.length ? i : null);
              }} onPointerLeave={() => setHover(null)}>
                {ticks.map((v) => (
                  <g key={v}>
                    <line x1={PAD.l} x2={W - PAD.r} y1={y(v)} y2={y(v)} stroke={p.grid} />
                    <text x={PAD.l - 8} y={y(v) + 3.5} textAnchor="end" fontSize="10" fill={p.faint}>
                      {v >= 1000 ? `${currency}${(v / 1000).toFixed(v % 1000 ? 1 : 0)}k` : `${currency}${v}`}
                    </text>
                  </g>
                ))}
                <line x1={PAD.l} x2={W - PAD.r} y1={y(g.target)} y2={y(g.target)} stroke={p.text} strokeOpacity="0.5" strokeDasharray="2 4" />
                <text x={W - PAD.r} y={y(g.target) - 5} textAnchor="end" fontSize="10" fill={p.muted}>
                  Goal {money(g.target)}
                </text>
                <motion.path key={`a-${g.id}`} d={area} fill={g.color} initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 0.12 }} transition={{ duration: 0.5 }} />
                <motion.path key={`p-${g.id}`} d={pastPath} fill="none" stroke={g.color} strokeWidth="2" strokeLinejoin="round" initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }} />
                <path d={projPath} fill="none" stroke={g.color} strokeWidth="2" strokeDasharray="5 5" strokeOpacity={rate ? 0.8 : 0.3} />
                <circle cx={x(past - 1)} cy={y(saved)} r="4.5" fill={g.color} stroke={p.card} strokeWidth="2" />
                {series.map((_, i) =>
                  (i % step === 0 && Math.abs(i - (past - 1)) >= Math.min(step, 2)) || i === past - 1 ? (
                    <text key={i} x={x(i)} y={H - 8} textAnchor="middle" fontSize="10" fill={i === past - 1 ? p.text : p.faint}>
                      {i === past - 1 ? "Now" : label(currentMonth, i - (past - 1))}
                    </text>
                  ) : null,
                )}
                {hover !== null && hv !== null && (
                  <g pointerEvents="none">
                    <line x1={x(hover)} x2={x(hover)} y1={PAD.t} y2={H - PAD.b} stroke={p.text} strokeOpacity="0.3" />
                    <circle cx={x(hover)} cy={y(hv)} r="4" fill={p.card} stroke={g.color} strokeWidth="2" />
                  </g>
                )}
              </svg>
              {hover !== null && hv !== null && (
                <div className="pointer-events-none absolute top-0 rounded-lg border px-2.5 py-1.5 text-[11.5px] whitespace-nowrap " style={{ left: `${(x(hover) / W) * 100}%`, transform: `translateX(${hover > series.length / 2 ? "-105%" : "5%"})`, background: p.card, borderColor: p.border }}>
                  <span style={{ color: p.faint }}>{label(currentMonth, hover - (past - 1), true)}</span>
                  <span className="ml-2 font-semibold tabular-nums">{money(hv)}</span>
                  <span className="ml-1.5" style={{ color: p.faint }}>
                    {hover >= past ? "projected" : hover === past - 1 ? "now" : ""}
                  </span>
                </div>
              )}
              <div className="mt-1 flex gap-4 text-[11px]" style={{ color: p.faint }}>
                <span className="flex items-center gap-1.5">
                  <span className="h-0.5 w-4 rounded" style={{ background: g.color }} /> Saved
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-4 border-t-2 border-dashed" style={{ borderColor: g.color }} /> Projected
                </span>
              </div>
            </div>

            {/* Actions */}
            <div className="mt-5 grid grid-cols-1 gap-4 border-t pt-4 @[560px]:grid-cols-2" style={{ borderColor: p.border }}>
              <div>
                <p className="m-0 text-[12.5px] font-medium">Add money</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {[50, 100, 250].map((n) => (
                    <button key={n} type="button" onClick={() => contribute(n)} className={cn("h-8 cursor-pointer rounded-lg border px-3 text-[12.5px] font-medium tabular-nums", focus)} style={{ borderColor: p.border, background: "transparent", color: p.text, ...ring }}>
                      +{money(n)}
                    </button>
                  ))}
                  <form
                    className="flex min-w-[130px] flex-1 items-center rounded-lg border focus-within:ring-2"
                    style={{ borderColor: p.border, ...ring }}
                    onSubmit={(e) => {
                      e.preventDefault();
                      contribute(Number(custom) || 0);
                      setCustom("");
                    }}
                  >
                    <input value={custom} onChange={(e) => setCustom(e.target.value.replace(/\D/g, "").slice(0, 6))} inputMode="numeric" placeholder="Other" aria-label="Other amount" className="h-8 min-w-0 flex-1 border-0 bg-transparent px-2.5 text-[12.5px] outline-none" style={{ color: p.text }} />
                    <button type="submit" disabled={!custom} className={cn("h-8 cursor-pointer rounded-r-lg border-0 bg-transparent px-2.5 text-[12px] font-medium disabled:opacity-30", focus)} style={{ color: p.text, ...ring }}>
                      Add
                    </button>
                  </form>
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span id={`${uid}-auto`} className="text-[12.5px] font-medium">
                    Auto-save on the 1st
                  </span>
                  <button type="button" role="switch" aria-checked={g.autoSave} aria-labelledby={`${uid}-auto`} onClick={() => update({ autoSave: !g.autoSave })} className={cn("relative h-6 w-11 shrink-0 cursor-pointer rounded-full border-0 transition-colors", focus)} style={{ background: g.autoSave ? p.good : p.track, ...ring }}>
                    <motion.span className="absolute top-0.5 h-5 w-5 rounded-full bg-surface-1 shadow" initial={false} animate={{ left: g.autoSave ? 22 : 2 }} transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 600, damping: 34 }} />
                  </button>
                </div>
                <div className="mt-2.5 flex items-center gap-3" style={{ opacity: g.autoSave ? 1 : 0.4 }}>
                  <input type="range" min={25} max={1000} step={25} value={g.monthly} disabled={!g.autoSave} onChange={(e) => update({ monthly: Number(e.target.value) })} aria-label="Monthly amount" aria-valuetext={`${money(g.monthly)} a month`} className="h-1 min-w-0 flex-1 cursor-pointer disabled:cursor-not-allowed" style={{ accentColor: g.color }} />
                  <span className="w-[86px] text-right text-[12.5px] tabular-nums">{money(g.monthly)}/mo</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <AnimatePresence>
        {cheer && (
          <motion.div key={cheer} role="status" initial={reduce ? false : { opacity: 0, y: 10, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={reduce ? undefined : { opacity: 0 }} className="pointer-events-none absolute bottom-5 left-1/2 z-10 -translate-x-1/2 rounded-full border px-3.5 py-1.5 text-[12.5px] whitespace-nowrap " style={{ background: p.card, borderColor: p.border }}>
            {cheer}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

export default SavingsGoalTracker;
