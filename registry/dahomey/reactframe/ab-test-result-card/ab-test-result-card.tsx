"use client";

/**
 * A/B Test Result Card, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";

export interface AbTestArm {
  visitors: number;
  conversions: number;
}

export interface AbTestMetric {
  id: string;
  label: string;
  control: AbTestArm;
  variant: AbTestArm;
  /** Running rate per day, in percent. Both lists should be the same length. */
  controlSeries: number[];
  variantSeries: number[];
}

export interface AbTestResultCardProps extends Omit<
  React.ComponentPropsWithoutRef<"section">,
  "title"
> {
  theme?: "dark" | "light";
  title?: string;
  hypothesis?: string;
  controlName?: string;
  variantName?: string;
  metrics?: AbTestMetric[];
  /** The confidence a result needs before it counts, in percent. */
  target?: number;
  /** Visitors the test planned for. */
  sampleGoal?: number;
  onShip?: (metric: AbTestMetric) => void;
}

const FONT =
  '"Inter Variable", Inter, "SF Pro Display", -apple-system, BlinkMacSystemFont, sans-serif';
const ACCENT = "var(--brand-2)";
const GREEN = "var(--brand-3)";
const RED = "var(--destructive)";

const PALETTES = {
  dark: {
    card: "var(--surface-1)",
    inset: "var(--surface-2)",
    border: "color-mix(in srgb, var(--foreground) 8%, transparent)",
    grid: "color-mix(in srgb, var(--foreground) 5%, transparent)",
    text: "var(--foreground)",
    soft: "var(--foreground)",
    sub: "var(--muted-foreground)",
    faint: "var(--muted-foreground)",
    control: "var(--muted-foreground)",
    chip: "color-mix(in srgb, var(--foreground) 5%, transparent)",
    tab: "color-mix(in srgb, var(--foreground) 8%, transparent)",
    btn: "var(--foreground)",
    btnText: "var(--background)",
  },
  light: {
    card: "var(--surface-1)",
    inset: "var(--background)",
    border: "color-mix(in srgb, var(--foreground) 10%, transparent)",
    grid: "color-mix(in srgb, var(--foreground) 6%, transparent)",
    text: "var(--foreground)",
    soft: "var(--foreground)",
    sub: "var(--muted-foreground)",
    faint: "var(--muted-foreground)",
    control: "var(--muted-foreground)",
    chip: "color-mix(in srgb, var(--foreground) 5%, transparent)",
    tab: "var(--surface-1)",
    btn: "var(--foreground)",
    btnText: "var(--background)",
  },
};

const DEFAULT_METRICS: AbTestMetric[] = [
  {
    id: "purchase",
    label: "Purchase",
    control: { visitors: 19240, conversions: 793 },
    variant: { visitors: 19180, conversions: 934 },
    controlSeries: [3.6, 4.4, 3.9, 4.3, 4.0, 4.2, 4.1, 4.2, 4.1, 4.1, 4.12, 4.12],
    variantSeries: [4.1, 4.3, 4.6, 4.5, 4.8, 4.7, 4.9, 4.8, 4.9, 4.85, 4.88, 4.87],
  },
  {
    id: "cart",
    label: "Add to cart",
    control: { visitors: 19240, conversions: 3210 },
    variant: { visitors: 19180, conversions: 3296 },
    controlSeries: [15.8, 17.2, 16.1, 16.9, 16.4, 16.8, 16.6, 16.7, 16.6, 16.7, 16.7, 16.68],
    variantSeries: [17.4, 16.3, 17.6, 16.8, 17.5, 17.0, 17.3, 17.1, 17.2, 17.2, 17.2, 17.18],
  },
  {
    id: "return",
    label: "Came back",
    control: { visitors: 793, conversions: 412 },
    variant: { visitors: 934, conversions: 478 },
    controlSeries: [48, 55, 50, 54, 51, 53, 52, 52.5, 51.8, 52.2, 52, 51.95],
    variantSeries: [54, 49, 53, 50, 52.5, 50.5, 51.8, 51, 51.5, 51.1, 51.3, 51.18],
  },
];

/** Drawn as SVG, because a tiny border-radius circle turns lumpy on 1x screens and fractional positions. */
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

/** Normal CDF, from the Abramowitz and Stegun approximation of erf. */
function normalCdf(z: number) {
  const x = Math.abs(z) / Math.SQRT2;
  const t = 1 / (1 + 0.3275911 * x);
  const poly =
    t *
    (0.254829592 +
      t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429))));
  const erf = 1 - poly * Math.exp(-x * x);
  return z >= 0 ? 0.5 * (1 + erf) : 0.5 * (1 - erf);
}

const round = (n: number, places = 2) => {
  const f = 10 ** places;
  return Math.round(n * f) / f;
};

/** A two-sided, two-proportion z-test, with the 95% interval as a change on the control. */
function analyse(metric: AbTestMetric) {
  const { control, variant } = metric;
  const a = control.conversions / control.visitors;
  const b = variant.conversions / variant.visitors;
  const pooled =
    (control.conversions + variant.conversions) /
    (control.visitors + variant.visitors);
  const pooledSe = Math.sqrt(
    pooled * (1 - pooled) * (1 / control.visitors + 1 / variant.visitors),
  );
  const se = Math.sqrt(
    (a * (1 - a)) / control.visitors + (b * (1 - b)) / variant.visitors,
  );
  const z = pooledSe ? (b - a) / pooledSe : 0;
  const confidence = (2 * normalCdf(Math.abs(z)) - 1) * 100;
  return {
    controlRate: round(a * 100),
    variantRate: round(b * 100),
    uplift: round(((b - a) / a) * 100, 1),
    low: round(((b - a - 1.96 * se) / a) * 100, 1),
    high: round(((b - a + 1.96 * se) / a) * 100, 1),
    confidence: round(Math.min(confidence, 99.9), 1),
  };
}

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

/** Eases a list of numbers to new values, so one switch moves every figure and line together. */
function useTween(target: number[], ms: number, off: boolean) {
  const [shown, setShown] = React.useState(target);
  const from = React.useRef(target);
  const key = target.join(",");
  React.useEffect(() => {
    const goal = key.split(",").map(Number);
    const start = from.current;
    if (off || start.length !== goal.length) {
      from.current = goal;
      const id = requestAnimationFrame(() => setShown(goal));
      return () => cancelAnimationFrame(id);
    }
    let raf = 0;
    const began = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - began) / ms);
      const e = 1 - (1 - p) ** 3;
      const next = goal.map((g, i) => start[i] + (g - start[i]) * e);
      from.current = next;
      setShown(next);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [key, ms, off]);
  return shown;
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

const signed = (n: number, places = 1) =>
  `${n >= 0 ? "+" : "−"}${Math.abs(n).toFixed(places)}%`;

export function AbTestResultCard({
  theme: themeProp,
  title = "Shorter checkout",
  hypothesis = "One page instead of three should lift completed orders.",
  controlName = "Three steps",
  variantName = "One page",
  metrics = DEFAULT_METRICS,
  target = 95,
  sampleGoal = 50000,
  onShip,
  className,
  style,
  ...rest
}: AbTestResultCardProps) {
  const theme = useMode(themeProp);
  const c = PALETTES[theme];
  const reduce = useReducedMotion();
  const [index, setIndex] = React.useState(0);
  const [hover, setHover] = React.useState<number | null>(null);
  const [chartRef, width] = useWidth<HTMLDivElement>(620);
  const metric = metrics[index] ?? metrics[0];
  const stats = React.useMemo(() => analyse(metric), [metric]);
  const days = metric.controlSeries.length;

  const values = useTween(
    [
      stats.controlRate,
      stats.variantRate,
      stats.uplift,
      stats.confidence,
      stats.low,
      stats.high,
      ...metric.controlSeries,
      ...metric.variantSeries,
    ],
    420,
    reduce,
  );
  const [controlRate, variantRate, uplift, confidence, low, high] = values;
  const controlLine = values.slice(6, 6 + days);
  const variantLine = values.slice(6 + days);

  const winner = stats.confidence >= target;
  const verdict = !winner
    ? { label: "Not conclusive yet", dot: c.faint }
    : stats.uplift > 0
      ? { label: `${variantName} wins`, dot: GREEN }
      : { label: `${controlName} wins`, dot: RED };
  const canShip = winner && stats.uplift > 0;

  // The chart. Drawn at its measured width, so nothing stretches on a phone.
  const H = 148;
  const left = 38;
  const top = 8;
  const bottom = H - 20;
  const all = [...controlLine, ...variantLine];
  const lo = Math.min(...all);
  const hi = Math.max(...all);
  const pad = (hi - lo) * 0.14 || 1;
  const yMin = lo - pad;
  const yMax = hi + pad;
  const x = (i: number) => round(left + (i / (days - 1)) * (width - left - 4), 1);
  const y = (v: number) =>
    round(bottom - ((v - yMin) / (yMax - yMin)) * (bottom - top), 1);
  const toPath = (line: number[]) =>
    line.map((v, i) => `${i ? "L" : "M"}${x(i)} ${y(v)}`).join(" ");
  const ticks = [yMax, (yMax + yMin) / 2, yMin];

  const pointAt = (clientX: number, el: HTMLElement) => {
    const box = el.getBoundingClientRect();
    const ratio = (clientX - box.left - left) / (box.width - left - 4);
    return Math.max(0, Math.min(days - 1, Math.round(ratio * (days - 1))));
  };

  // The interval strip. Zero stays in the middle, so a bar that crosses it reads as no clear change.
  const reach = Math.max(
    Math.abs(stats.low),
    Math.abs(stats.high),
    ...metrics.flatMap((m) => {
      const s = analyse(m);
      return [Math.abs(s.low), Math.abs(s.high)];
    }),
    1,
  );
  const at = (n: number) => round(50 + (n / reach) * 46, 2);

  const seen = metrics[0].control.visitors + metrics[0].variant.visitors;
  const progress = Math.min(100, round((seen / sampleGoal) * 100, 1));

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
      <header className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2 p-5 pb-4 @xl:p-6 @xl:pb-4">
        <div className="min-w-0 flex-1 basis-[240px]">
          <h3 className="m-0 text-[20px] leading-[26px] font-[590] tracking-[-0.018em]">
            {title}
          </h3>
          <p
            className="m-0 mt-1 text-[13px] leading-[20px] tracking-[-0.011em]"
            style={{ color: c.sub }}
          >
            {hypothesis}
          </p>
        </div>
        <p
          aria-live="polite"
          className="m-0 flex h-7 shrink-0 items-center gap-2 rounded-full px-3 text-[12.5px] font-[510] tracking-[-0.011em]"
          style={{ background: c.chip, color: c.soft }}
        >
          <Dot size={6} color={verdict.dot} />
          {verdict.label}
        </p>
      </header>

      <div className="px-5 @xl:px-6">
        <div
          role="group"
          aria-label="Metric"
          className="relative grid h-8 rounded-full p-0.5"
          style={{
            background: c.chip,
            gridTemplateColumns: `repeat(${metrics.length}, minmax(0, 1fr))`,
          }}
        >
          <span
            aria-hidden="true"
            className="absolute top-0.5 bottom-0.5 left-0.5 rounded-full motion-safe:transition-transform motion-safe:duration-300"
            style={{
              width: `calc((100% - 4px) / ${metrics.length})`,
              transform: `translateX(${index * 100}%)`,
              background: c.tab,
            }}
          />
          {metrics.map((m, i) => (
            <button
              key={m.id}
              type="button"
              aria-pressed={i === index}
              onClick={() => {
                setIndex(i);
                setHover(null);
              }}
              className="relative cursor-pointer truncate rounded-full border-0 bg-transparent px-2 text-[12.5px] font-[510] tracking-[-0.011em] outline-none focus-visible:ring-2 focus-visible:ring-brand-2 motion-safe:transition-colors motion-safe:duration-200"
              style={{ color: i === index ? c.text : c.sub }}
            >
              {m.label}
            </button>
          ))}
        </div>

        <dl className="m-0 mt-4 grid grid-cols-2 gap-x-4 gap-y-3 @xl:grid-cols-4">
          {[
            { label: controlName, value: `${controlRate.toFixed(2)}%`, dot: c.control },
            { label: variantName, value: `${variantRate.toFixed(2)}%`, dot: ACCENT },
            { label: "Change", value: signed(uplift) },
            { label: "Confidence", value: `${confidence.toFixed(1)}%` },
          ].map((s) => (
            <div key={s.label} className="min-w-0">
              <dt
                className="flex items-center gap-1.5 text-[12px] leading-[16px] tracking-[-0.005em]"
                style={{ color: c.sub }}
              >
                {s.dot && (
                  <Dot size={6} color={s.dot} />
                )}
                <span className="truncate">{s.label}</span>
              </dt>
              <dd className="m-0 mt-1 text-[22px] leading-[28px] font-[510] tracking-[-0.022em] tabular-nums">
                {s.value}
              </dd>
            </div>
          ))}
        </dl>

        <p
          className="m-0 mt-3 h-4 text-[12px] leading-[16px] tracking-[-0.005em] tabular-nums"
          style={{ color: c.sub }}
        >
          {hover === null
            ? "Daily running rate"
            : `Day ${hover + 1}: ${controlName} ${controlLine[hover].toFixed(2)}%, ${variantName} ${variantLine[hover].toFixed(2)}%`}
        </p>
        <div
          ref={chartRef}
          role="img"
          aria-label={`${metric.label}: ${controlName} ${stats.controlRate}%, ${variantName} ${stats.variantRate}%, ${stats.confidence}% confidence.`}
          className="mt-1 w-full touch-pan-y"
          style={{ height: H }}
          onPointerMove={(e) => setHover(pointAt(e.clientX, e.currentTarget))}
          onPointerLeave={() => setHover(null)}
        >
          <svg aria-hidden="true" width={width} height={H} className="block">
            {ticks.map((t, i) => (
              <g key={i}>
                <line
                  x1={left}
                  x2={width - 4}
                  y1={y(t)}
                  y2={y(t)}
                  stroke={c.grid}
                />
                <text
                  x={0}
                  y={y(t) + 4}
                  fontSize="11"
                  fill={c.faint}
                  style={{ fontVariantNumeric: "tabular-nums" }}
                >
                  {t.toFixed(t >= 10 ? 1 : 2)}
                </text>
              </g>
            ))}
            {hover !== null && (
              <line
                x1={x(hover)}
                x2={x(hover)}
                y1={top}
                y2={bottom}
                stroke={c.faint}
              />
            )}
            <path
              d={toPath(controlLine)}
              fill="none"
              stroke={c.control}
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <path
              d={toPath(variantLine)}
              fill="none"
              stroke={ACCENT}
              strokeWidth="2"
              strokeLinejoin="round"
            />
            {hover !== null && (
              <>
                <circle cx={x(hover)} cy={y(controlLine[hover])} r="3" fill={c.control} />
                <circle cx={x(hover)} cy={y(variantLine[hover])} r="3.5" fill={ACCENT} />
              </>
            )}
            <text x={left} y={H - 4} fontSize="11" fill={c.faint}>
              Day 1
            </text>
            <text x={width - 4} y={H - 4} fontSize="11" fill={c.faint} textAnchor="end">
              Day {days}
            </text>
          </svg>
        </div>

        <div className="mt-3">
          <div
            className="flex items-center justify-between text-[12px] leading-[16px] tracking-[-0.005em] tabular-nums"
            style={{ color: c.sub }}
          >
            <span>95% interval</span>
            <span>
              {signed(low)} to {signed(high)}
            </span>
          </div>
          <div aria-hidden="true" className="relative mt-2 h-3">
            <span
              className="absolute inset-x-0 top-1/2 h-px"
              style={{ background: c.border }}
            />
            <span
              className="absolute top-0 bottom-0 w-px"
              style={{ left: "50%", background: c.faint }}
            />
            <span
              className="absolute top-1/2 h-1 -translate-y-1/2 rounded-full"
              style={{
                left: `${at(low)}%`,
                width: `${Math.max(0, at(high) - at(low))}%`,
                background: canShip ? ACCENT : c.control,
              }}
            />
            <span
              className="absolute top-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2"
              style={{
                left: `${at(uplift)}%`,
                background: c.card,
                borderColor: canShip ? ACCENT : c.control,
              }}
            />
          </div>
        </div>
      </div>

      <footer
        className="mt-4 flex items-center justify-between gap-4 border-t px-5 py-3.5 @xl:px-6"
        style={{ borderColor: c.border }}
      >
        <div className="min-w-0 flex-1">
          <p
            className="m-0 truncate text-[12px] leading-[16px] tracking-[-0.005em] tabular-nums"
            style={{ color: c.sub }}
          >
            {seen.toLocaleString("en-US")} of {sampleGoal.toLocaleString("en-US")} visitors
          </p>
          <div
            aria-hidden="true"
            className="mt-1.5 h-1 max-w-[220px] overflow-hidden rounded-full"
            style={{ background: c.chip }}
          >
            <div
              className="h-full rounded-full"
              style={{ width: `${progress}%`, background: c.control }}
            />
          </div>
        </div>
        <button
          type="button"
          disabled={!canShip}
          onClick={() => onShip?.(metric)}
          className="h-9 w-[124px] shrink-0 cursor-pointer rounded-full border-0 text-[13px] font-[510] tracking-[-0.011em] outline-none focus-visible:ring-2 focus-visible:ring-brand-2 focus-visible:ring-offset-2 disabled:cursor-default motion-safe:transition-colors motion-safe:duration-200"
          style={{
            background: canShip ? c.btn : c.chip,
            color: canShip ? c.btnText : c.sub,
          }}
        >
          {canShip ? "Ship variant" : "Keep running"}
        </button>
      </footer>
    </section>
  );
}
