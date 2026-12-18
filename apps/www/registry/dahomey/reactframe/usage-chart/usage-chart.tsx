"use client";

/**
 * Usage Chart Block, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export interface UsageSeries {
  id: string;
  label: string;
  color: string;
  /** One value per day so far this cycle. */
  values: number[];
}

export interface UsageMetric {
  id: string;
  label: string;
  unit: string;
  /** Plan limit for the whole cycle. */
  limit: number;
  /** Price per unit above the limit. */
  overagePrice?: number;
  series: UsageSeries[];
}

export interface UsageChartProps {
  title?: string;
  metrics?: UsageMetric[];
  /** First day of the billing cycle, YYYY-MM-DD. */
  cycleStart?: string;
  /** Days in the cycle. */
  cycleDays?: number;
  currency?: string;
  theme?: "dark" | "light";
  className?: string;
}

const PALETTES = {
  dark: { bg: "var(--background)", text: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 62%, transparent)", faint: "color-mix(in srgb, var(--foreground) 36%, transparent)", card: "var(--surface-1)", border: "color-mix(in srgb, var(--foreground) 9%, transparent)", chip: "color-mix(in srgb, var(--foreground) 6%, transparent)", grid: "color-mix(in srgb, var(--foreground) 6%, transparent)", ghost: "color-mix(in srgb, var(--foreground) 5%, transparent)", on: "var(--foreground)", onText: "var(--background)", amber: "var(--primary)", red: "var(--destructive)", green: "var(--brand-3)", tip: "var(--surface-2)", ring: "color-mix(in srgb, var(--foreground) 60%, transparent)" },
  light: { bg: "var(--background)", text: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 62%, transparent)", faint: "color-mix(in srgb, var(--foreground) 40%, transparent)", card: "var(--surface-1)", border: "color-mix(in srgb, var(--foreground) 9%, transparent)", chip: "color-mix(in srgb, var(--foreground) 5%, transparent)", grid: "color-mix(in srgb, var(--foreground) 6%, transparent)", ghost: "color-mix(in srgb, var(--foreground) 4%, transparent)", on: "var(--foreground)", onText: "var(--background)", amber: "var(--primary)", red: "var(--destructive)", green: "var(--brand-3)", tip: "var(--surface-1)", ring: "color-mix(in srgb, var(--foreground) 50%, transparent)" },
};

function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}
const gen = (seed: number, n: number, base: number, growth: number, weekendDip = 0.35) => {
  const r = rng(seed);
  return Array.from({ length: n }, (_, i) => {
    const weekday = (i + 6) % 7;
    const dip = weekday >= 5 ? 1 - weekendDip : 1;
    return Math.round(base * (1 + growth * (i / n)) * dip * (0.85 + r() * 0.3));
  });
};
const DAYS_SO_FAR = 22;
const DEFAULT_METRICS: UsageMetric[] = [
  {
    id: "requests",
    label: "API requests",
    unit: "requests",
    limit: 5_000_000,
    overagePrice: 0.00002,
    series: [
      { id: "search", label: "/search", color: "var(--primary)", values: gen(11, DAYS_SO_FAR, 92_000, 0.5) },
      { id: "events", label: "/events", color: "var(--primary)", values: gen(23, DAYS_SO_FAR, 64_000, 0.35) },
      { id: "users", label: "/users", color: "var(--brand-2)", values: gen(37, DAYS_SO_FAR, 30_000, 0.2) },
      { id: "other", label: "Other", color: "var(--muted-foreground)", values: gen(41, DAYS_SO_FAR, 14_000, 0.1) },
    ],
  },
  {
    id: "compute",
    label: "Compute",
    unit: "hours",
    limit: 1_200,
    overagePrice: 0.12,
    series: [
      { id: "workers", label: "Workers", color: "var(--brand-3)", values: gen(5, DAYS_SO_FAR, 24, 0.1, 0.1) },
      { id: "jobs", label: "Scheduled jobs", color: "var(--brand-2)", values: gen(9, DAYS_SO_FAR, 12, 0.05, 0.05) },
      { id: "preview", label: "Preview builds", color: "var(--primary)", values: gen(15, DAYS_SO_FAR, 8, 0.2, 0.6) },
    ],
  },
  {
    id: "bandwidth",
    label: "Bandwidth",
    unit: "GB",
    limit: 1_000,
    overagePrice: 0.08,
    series: [
      { id: "cdn", label: "CDN", color: "var(--brand-3)", values: gen(3, DAYS_SO_FAR, 22, 0.15) },
      { id: "api", label: "API responses", color: "var(--primary)", values: gen(7, DAYS_SO_FAR, 6, 0.1) },
    ],
  },
];

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
function dayLabel(start: string, offset: number) {
  const [y, m, d] = start.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d) + offset * 864e5);
  return `${dt.getUTCDate()} ${MONTHS[dt.getUTCMonth()]}`;
}
function compact(n: number) {
  if (n >= 1e6) return `${(n / 1e6).toFixed(n >= 1e7 ? 0 : 2)}M`;
  if (n >= 1e3) return `${(n / 1e3).toFixed(n >= 1e4 ? 0 : 1)}k`;
  return n.toLocaleString("en-US", { maximumFractionDigits: 1 });
}

export function UsageChart({ title = "Usage", metrics = DEFAULT_METRICS, cycleStart = "2026-10-10", cycleDays = 31, currency = "$", theme: themeProp, className }: UsageChartProps) {
  const theme = useMode(themeProp);
  const p = PALETTES[theme];
  const reduce = !!useReducedMotion();
  const uid = React.useId();
  const [metricId, setMetricId] = React.useState(metrics[0].id);
  const [hidden, setHidden] = React.useState<string[]>([]);
  const [hover, setHover] = React.useState<number | null>(null);
  const [view, setView] = React.useState<"daily" | "cumulative">("daily");

  const metric = metrics.find((m) => m.id === metricId) ?? metrics[0];
  const visible = metric.series.filter((s) => !hidden.includes(s.id));
  const days = metric.series[0]?.values.length ?? 0;
  const totals = Array.from({ length: days }, (_, i) => metric.series.reduce((s, x) => s + x.values[i], 0));
  const used = totals.reduce((a, b) => a + b, 0);
  const recent = totals.slice(-7);
  const avg = recent.reduce((a, b) => a + b, 0) / Math.max(1, recent.length);
  const projected = used + avg * (cycleDays - days);
  const overDay = (() => {
    let run = used;
    if (run >= metric.limit) return days - 1;
    for (let d = days; d < cycleDays; d++) {
      run += avg;
      if (run >= metric.limit) return d;
    }
    return null;
  })();
  const overage = Math.max(0, projected - metric.limit) * (metric.overagePrice ?? 0);
  const pctUsed = (used / metric.limit) * 100;
  const status = overDay !== null ? "over" : projected > metric.limit * 0.85 ? "close" : "ok";

  // Chart geometry
  const W = 720;
  const H = 220;
  const slot = W / cycleDays;
  const barW = Math.max(4, slot * 0.62);
  const cumulative = view === "cumulative";
  const cum: number[] = [];
  totals.forEach((t, i) => cum.push((cum[i - 1] ?? 0) + t));
  const visTotals = Array.from({ length: days }, (_, i) => visible.reduce((s, x) => s + x.values[i], 0));
  const maxDaily = Math.max(...totals, avg) * 1.15;
  const maxY = cumulative ? Math.max(metric.limit, projected) * 1.08 : maxDaily;
  const y = (v: number) => H - (v / maxY) * H;
  const limitY = y(metric.limit);
  const projLine = cumulative ? `M${(days - 0.5) * slot},${y(used)} L${(cycleDays - 0.5) * slot},${y(projected)}` : "";
  const cumLine = cum.map((v, i) => `${i ? "L" : "M"}${(i + 0.5) * slot},${y(v)}`).join(" ");

  const move = (e: React.PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const i = Math.floor(((e.clientX - r.left) / r.width) * cycleDays);
    setHover(i >= 0 && i < days ? i : null);
  };

  const ring = { ["--tw-ring-color" as string]: p.ring, ["--tw-ring-offset-color" as string]: p.card } as React.CSSProperties;
  const focus = "outline-none focus-visible:ring-2 focus-visible:ring-offset-2";
  const statusColor = status === "over" ? p.red : status === "close" ? p.amber : p.green;

  return (
    <section className={cn("@container w-full", className)} style={{ background: p.bg, color: p.text }}>
      <div className="mx-auto max-w-5xl px-4 py-10 @[640px]:px-6 @[640px]:py-14">
        <div className="rounded-xl border p-5 @[640px]:p-6" style={{ background: p.card, borderColor: p.border }}>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="m-0 text-[18px] font-semibold tracking-[-0.01em]">{title}</h2>
              <p className="m-0 mt-0.5 text-[12.5px]" style={{ color: p.faint }}>
                Cycle {dayLabel(cycleStart, 0)} – {dayLabel(cycleStart, cycleDays - 1)} · day {days} of {cycleDays}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <div role="radiogroup" aria-label="Metric" className="flex rounded-lg border p-0.5" style={{ borderColor: p.border }}>
                {metrics.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    role="radio"
                    aria-checked={metricId === m.id}
                    onClick={() => {
                      setMetricId(m.id);
                      setHidden([]);
                    }}
                    className={cn("relative h-7 cursor-pointer rounded-md border-0 bg-transparent px-2.5 text-[12.5px]", focus)}
                    style={{ color: metricId === m.id ? p.text : p.faint, ...ring }}
                  >
                    {metricId === m.id && <motion.span layoutId={`${uid}-metric`} className="absolute inset-0 rounded-md" style={{ background: p.chip }} transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 500, damping: 38 }} />}
                    <span className="relative">{m.label}</span>
                  </button>
                ))}
              </div>
              <div role="radiogroup" aria-label="Chart view" className="flex rounded-lg border p-0.5" style={{ borderColor: p.border }}>
                {(["daily", "cumulative"] as const).map((v) => (
                  <button key={v} type="button" role="radio" aria-checked={view === v} onClick={() => setView(v)} className={cn("relative h-7 cursor-pointer rounded-md border-0 bg-transparent px-2.5 text-[12.5px] capitalize", focus)} style={{ color: view === v ? p.text : p.faint, ...ring }}>
                    {view === v && <motion.span layoutId={`${uid}-view`} className="absolute inset-0 rounded-md" style={{ background: p.chip }} transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 500, damping: 38 }} />}
                    <span className="relative">{v}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Summary */}
          <div className="mt-5 grid gap-4 @[640px]:grid-cols-[1.3fr_1fr_1fr]">
            <div>
              <p className="m-0 text-[12px]" style={{ color: p.faint }}>
                Used this cycle
              </p>
              <p className="m-0 mt-1 text-[26px] leading-none font-semibold tracking-[-0.02em] tabular-nums">
                {compact(used)} <span className="text-[13px] font-normal tracking-normal" style={{ color: p.faint }}>/ {compact(metric.limit)} {metric.unit}</span>
              </p>
              <div className="mt-2.5 h-1.5 overflow-hidden rounded-full" style={{ background: p.chip }} role="progressbar" aria-label={`${metric.label} used`} aria-valuenow={Math.round(pctUsed)} aria-valuemin={0} aria-valuemax={100}>
                <motion.div className="h-full rounded-full" style={{ background: statusColor }} initial={false} animate={{ width: `${Math.min(100, pctUsed)}%` }} transition={{ duration: reduce ? 0 : 0.6 }} />
              </div>
            </div>
            <div>
              <p className="m-0 text-[12px]" style={{ color: p.faint }}>
                Projected by cycle end
              </p>
              <p className="m-0 mt-1 text-[18px] font-semibold tabular-nums" style={{ color: status === "ok" ? p.text : statusColor }}>
                {compact(projected)} <span className="text-[12px] font-normal" style={{ color: p.faint }}>{Math.round((projected / metric.limit) * 100)}%</span>
              </p>
            </div>
            <div>
              <p className="m-0 text-[12px]" style={{ color: p.faint }}>
                Estimated overage
              </p>
              <p className="m-0 mt-1 text-[18px] font-semibold tabular-nums" style={{ color: overage ? statusColor : p.text }}>
                {currency}
                {overage.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </p>
            </div>
          </div>

          <AnimatePresence initial={false} mode="wait">
            <motion.p key={`${metric.id}-${status}`} initial={reduce ? false : { opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0 }} className="m-0 mt-4 flex items-center gap-2 rounded-lg px-3 py-2 text-[12.5px]" style={{ background: p.chip, color: status === "ok" ? p.muted : statusColor }} role="status">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: statusColor }} aria-hidden="true" />
              {status === "over" ? `At the current pace you will pass your limit on ${dayLabel(cycleStart, overDay ?? 0)}.` : status === "close" ? "You are on track to use most of your limit this cycle." : "Comfortably within your plan limit."}
            </motion.p>
          </AnimatePresence>

          {/* Chart */}
          <div className="relative mt-5">
            <svg viewBox={`0 0 ${W} ${H}`} className="block h-[220px] w-full overflow-visible" preserveAspectRatio="none" onPointerMove={move} onPointerLeave={() => setHover(null)} role="img" aria-label={`${metric.label}: ${compact(used)} of ${compact(metric.limit)} ${metric.unit} used, projected ${compact(projected)}.`}>
              {[0.25, 0.5, 0.75, 1].map((g) => (
                <line key={g} x1="0" x2={W} y1={H * (1 - g)} y2={H * (1 - g)} stroke={p.grid} vectorEffect="non-scaling-stroke" />
              ))}
              {/* future slots */}
              {Array.from({ length: cycleDays - days }, (_, k) => (
                <rect key={k} x={(days + k) * slot + (slot - barW) / 2} y={cumulative ? H : y(avg)} width={barW} height={cumulative ? 0 : H - y(avg)} rx="2" fill={p.ghost} />
              ))}
              {!cumulative &&
                Array.from({ length: days }, (_, i) => {
                  let acc = 0;
                  return (
                    <g key={i} opacity={hover === null || hover === i ? 1 : 0.45}>
                      {visible.map((s) => {
                        const v = s.values[i];
                        const yTop = y(acc + v);
                        const h = H - y(v);
                        acc += v;
                        return <motion.rect key={s.id} x={i * slot + (slot - barW) / 2} width={barW} rx="1.5" fill={s.color} initial={false} animate={{ y: yTop, height: Math.max(0, h) }} transition={{ duration: reduce ? 0 : 0.45, delay: reduce ? 0 : i * 0.008 }} />;
                      })}
                    </g>
                  );
                })}
              {cumulative && (
                <>
                  <path d={`${cumLine} L${(days - 0.5) * slot},${H} L${0.5 * slot},${H} Z`} fill={p.chip} />
                  <motion.path key={metric.id} d={cumLine} fill="none" stroke={p.text} strokeWidth="2" vectorEffect="non-scaling-stroke" initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: reduce ? 0 : 0.4 }} />
                  <path d={projLine} fill="none" stroke={statusColor} strokeWidth="2" strokeDasharray="5 5" vectorEffect="non-scaling-stroke" />
                </>
              )}
              {(cumulative || metric.limit / cycleDays < maxY) && (
                <g>
                  <line x1="0" x2={W} y1={cumulative ? limitY : y(metric.limit / cycleDays)} y2={cumulative ? limitY : y(metric.limit / cycleDays)} stroke={p.red} strokeWidth="1.25" strokeDasharray="3 4" vectorEffect="non-scaling-stroke" />
                </g>
              )}
              {hover !== null && <rect x={hover * slot} y="0" width={slot} height={H} fill={p.ghost} />}
            </svg>
            <span className="pointer-events-none absolute right-0 -translate-y-full pb-0.5 text-[11px]" style={{ top: `${((cumulative ? limitY : y(metric.limit / cycleDays)) / H) * 100}%`, color: p.red }}>
              {cumulative ? `Limit ${compact(metric.limit)}` : `Daily budget ${compact(metric.limit / cycleDays)}`}
            </span>
            <AnimatePresence>
              {hover !== null && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.1 }} className="pointer-events-none absolute top-0 z-10 w-48 rounded-xl border p-3 text-[12px] " style={{ left: `clamp(0px, calc(${((hover + 0.5) / cycleDays) * 100}% - 96px), calc(100% - 192px))`, background: p.tip, borderColor: p.border }}>
                  <p className="m-0 mb-1.5 font-medium">{dayLabel(cycleStart, hover)}</p>
                  {cumulative ? (
                    <p className="m-0 flex justify-between tabular-nums">
                      <span style={{ color: p.muted }}>Total so far</span>
                      {compact(cum[hover])}
                    </p>
                  ) : (
                    <>
                      {visible.map((s) => (
                        <p key={s.id} className="m-0 flex items-center justify-between gap-2 py-0.5 tabular-nums">
                          <span className="flex items-center gap-1.5" style={{ color: p.muted }}>
                            <span className="h-2 w-2 rounded-sm" style={{ background: s.color }} />
                            {s.label}
                          </span>
                          {compact(s.values[hover])}
                        </p>
                      ))}
                      <p className="m-0 mt-1 flex justify-between border-t pt-1.5 font-medium tabular-nums" style={{ borderColor: p.border }}>
                        <span>Total</span>
                        {compact(visTotals[hover])}
                      </p>
                    </>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
            <div className="mt-2 flex justify-between text-[11px] tabular-nums" style={{ color: p.faint }}>
              <span>{dayLabel(cycleStart, 0)}</span>
              <span>Today · {dayLabel(cycleStart, days - 1)}</span>
              <span>{dayLabel(cycleStart, cycleDays - 1)}</span>
            </div>
          </div>

          {/* Legend */}
          <ul className="m-0 mt-4 flex list-none flex-wrap gap-2 p-0" aria-label="Series">
            {metric.series.map((s) => {
              const on = !hidden.includes(s.id);
              const share = (s.values.reduce((a, b) => a + b, 0) / used) * 100;
              return (
                <li key={s.id}>
                  <button type="button" aria-pressed={on} disabled={cumulative || (on && visible.length === 1)} onClick={() => setHidden((h) => (on ? [...h, s.id] : h.filter((x) => x !== s.id)))} className={cn("flex h-8 cursor-pointer items-center gap-2 rounded-full border px-3 text-[12.5px] disabled:cursor-default", focus)} style={{ borderColor: p.border, background: on ? p.chip : "transparent", color: on ? p.text : p.faint, ...ring }}>
                    <span className="h-2.5 w-2.5 rounded-sm" style={{ background: on ? s.color : "transparent", border: `1.5px solid ${s.color}` }} aria-hidden="true" />
                    {s.label}
                    <span className="tabular-nums" style={{ color: p.faint }}>
                      {share.toFixed(0)}%
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}

export default UsageChart;
