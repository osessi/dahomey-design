"use client";

/**
 * Ghost Trail Line Chart, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";

export interface GhostPeriod {
  label: string;
  /** One value per day. Periods of different lengths are fine. */
  values: number[];
}

export interface GhostTrailLineChartProps extends Omit<
  React.ComponentPropsWithoutRef<"section">,
  "title"
> {
  theme?: "dark" | "light";
  title?: string;
  subtitle?: string;
  /** Newest first. The others stay behind the line as faint traces. */
  periods?: GhostPeriod[];
  /** Index of the period shown first. */
  defaultIndex?: number;
  /** Colour of the line and cells. */
  color?: string;
  /** Height of the plot, in px. */
  height?: number;
  /** Word after the value in the readout. */
  unit?: string;
  formatValue?: (value: number) => string;
  onPeriodChange?: (period: GhostPeriod) => void;
}

const PALETTES = {
  dark: {
    card: "var(--background)",
    border: "color-mix(in srgb, var(--foreground) 8%, transparent)",
    grid: "color-mix(in srgb, var(--foreground) 5%, transparent)",
    text: "var(--foreground)",
    sub: "var(--muted-foreground)",
    faint: "var(--muted-foreground)",
    empty: "var(--surface-2)",
    tip: "var(--surface-2)",
    tipShadow: "var(--foreground) 40%, transparent)",
    chip: "color-mix(in srgb, var(--foreground) 5%, transparent)",
    chipOn: "color-mix(in srgb, var(--foreground) 10%, transparent)",
    ring: "var(--foreground)",
    accent: "var(--brand-3)",
    glow: 0.8,
  },
  light: {
    card: "var(--surface-1)",
    border: "color-mix(in srgb, var(--foreground) 8%, transparent)",
    grid: "color-mix(in srgb, var(--foreground) 6%, transparent)",
    text: "var(--foreground)",
    sub: "var(--muted-foreground)",
    faint: "var(--muted-foreground)",
    empty: "var(--surface-2)",
    tip: "var(--surface-1)",
    tipShadow: "var(--foreground) 9%, transparent)",
    chip: "color-mix(in srgb, var(--foreground) 4%, transparent)",
    chipOn: "var(--surface-1)",
    ring: "var(--foreground)",
    accent: "var(--brand-3)",
    glow: 0.35,
  },
};

type Palette = (typeof PALETTES)["dark"];

const LEFT = 40;
const RIGHT = 8;
const TOP = 10;

/** A fixed, believable daily series: a trend, a weekly rhythm and integer noise, so server and client agree. */
function makeSeries(seed: number, length: number, base: number, rise: number) {
  const week = [0, 12, 18, 16, 10, -24, -30];
  const end = Date.UTC(2025, 11, 31);
  let state = seed;
  return Array.from({ length }, (_, i) => {
    state = (state * 9301 + 49297) % 233280;
    const noise = Math.round((state / 233280 - 0.5) * 34);
    const when = new Date(end - (length - 1 - i) * 86400000);
    return {
      date: when.toISOString().slice(0, 10),
      value: Math.round(
        (base + (rise * i) / length) *
          (1 + (week[when.getUTCDay()] + noise) / 100),
      ),
    };
  });
}

function mix(a: string, b: string, t: number) {
  const channels = (hex: string) =>
    [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const [x, y] = [channels(a), channels(b)];
  return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * t)).join(",")})`;
}

/** Five levels from the quartiles, so one huge day does not wash out the rest. */
function levels(values: number[]) {
  const sorted = [...values].sort((a, b) => a - b);
  const at = (p: number) => sorted[Math.floor(p * (sorted.length - 1))] ?? 0;
  const cuts = [at(0.2), at(0.45), at(0.7), at(0.9)];
  return values.map((v) => cuts.filter((c) => v > c).length);
}

const LEVEL_MIX = [0.12, 0.3, 0.52, 0.76, 1];

// Monotone cubic interpolation preserves local extrema and never overshoots the data.
function curve(points: [number, number][]) {
  if (points.length < 2) return "";
  const slopes = points
    .slice(1)
    .map((p, i) => (p[1] - points[i][1]) / (p[0] - points[i][0]));
  const tangents = points.map((_, i) =>
    i === 0
      ? slopes[0]
      : i === points.length - 1
        ? slopes[i - 1]
        : slopes[i - 1] * slopes[i] <= 0
          ? 0
          : (slopes[i - 1] + slopes[i]) / 2,
  );
  return (
    `M${points[0][0].toFixed(1)},${points[0][1].toFixed(1)}` +
    points
      .slice(1)
      .map((p, i) => {
        const prev = points[i];
        const dx = (p[0] - prev[0]) / 3;
        return `C${(prev[0] + dx).toFixed(1)},${(prev[1] + dx * tangents[i]).toFixed(1)} ${(p[0] - dx).toFixed(1)},${(p[1] - dx * tangents[i + 1]).toFixed(1)} ${p[0].toFixed(1)},${p[1].toFixed(1)}`;
      })
      .join("")
  );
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

/** The chart is drawn at its real width, so its text stays the same size on a phone. */
function useWidth(ref: React.RefObject<HTMLElement | null>) {
  const [width, setWidth] = React.useState(700);
  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) =>
      setWidth(Math.max(240, Math.round(entry.contentRect.width))),
    );
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return width;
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
    <div className="text-left sm:text-right">
      <p className="m-0 text-[18px] leading-[1.2] font-[510] tracking-[-0.018em] tabular-nums">
        {value}
      </p>
      <p
        className="m-0 mt-0.5 text-[12px] tracking-[-0.011em]"
        style={{ color: pal.sub }}
      >
        {label}
      </p>
    </div>
  );
}

function Legend({ pal, accent }: { pal: Palette; accent: string }) {
  return (
    <div
      className="flex items-center gap-1 text-[12px]"
      style={{ color: pal.sub }}
    >
      <span className="mr-1">Less</span>
      {LEVEL_MIX.map((t) => (
        <span
          key={t}
          className="size-2.5 rounded-[3px]"
          style={{ background: mix(pal.empty, accent, t) }}
        />
      ))}
      <span className="ml-1">More</span>
    </div>
  );
}

function Tip({
  x,
  y,
  width,
  pal,
  children,
}: {
  x: number;
  y: number;
  width: number;
  pal: Palette;
  children: React.ReactNode;
}) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute z-10 -translate-x-1/2 rounded-lg px-2.5 py-1.5 text-[12px] tracking-[-0.011em] whitespace-nowrap"
      style={{
        left: Math.max(92, Math.min(width - 92, x)),
        top: Math.max(0, y - 42),
        background: pal.tip,
        color: pal.sub,
        boxShadow: `inset 0 0 0 1px ${pal.border}, ${pal.tipShadow}`,
      }}
    >
      {children}
    </div>
  );
}

const CARD_FONT =
  '"Inter Variable", Inter, "SF Pro Display", -apple-system, BlinkMacSystemFont, sans-serif';

const DEFAULT_PERIODS: GhostPeriod[] = [
  { label: "Dec", values: makeSeries(7, 30, 520, 180).map((d) => d.value) },
  { label: "Nov", values: makeSeries(53, 30, 430, 90).map((d) => d.value) },
  { label: "Oct", values: makeSeries(91, 30, 470, -80).map((d) => d.value) },
  { label: "Sep", values: makeSeries(17, 30, 350, 60).map((d) => d.value) },
];
const FORMAT = (n: number) => Math.round(n).toLocaleString("en-US");

/** How long the line takes to change shape, and how long each ghost it drops takes to fade. */
const MORPH = 720;
const FADE = 900;

interface Ghost {
  values: number[];
  opacity: number;
}

const fit = (values: number[], length: number) =>
  Array.from({ length }, (_, i) => values[Math.min(i, values.length - 1)] ?? 0);

export function GhostTrailLineChart({
  theme: themeProp,
  title = "Daily sessions",
  subtitle = "Each month leaves a trace behind the one you are reading.",
  periods = DEFAULT_PERIODS,
  defaultIndex = 0,
  color,
  height = 200,
  unit = "sessions",
  formatValue = FORMAT,
  onPeriodChange,
  className,
  style,
  ...props
}: GhostTrailLineChartProps) {
  const theme = useMode(themeProp);
  const pal = PALETTES[theme];
  const accent = color ?? pal.accent;
  const reduce = useReducedMotion();
  const boxRef = React.useRef<HTMLDivElement>(null);
  const width = useWidth(boxRef);
  const [index, setIndex] = React.useState(defaultIndex);
  const period = periods[index] ?? periods[0];
  const count = Math.max(0, ...periods.map((p) => p.values.length));
  const target = React.useMemo(
    () => fit(period?.values ?? [], count),
    [period, count],
  );
  const [shown, setShown] = React.useState(target);
  const [ghosts, setGhosts] = React.useState<Ghost[]>([]);
  const [active, setActive] = React.useState<number | null>(null);
  const currentRef = React.useRef(target);

  // The line eases to its new shape and drops a copy of itself every few frames. Each copy fades on its own.
  React.useEffect(() => {
    const from = currentRef.current;
    if (from === target) return;
    if (reduce) {
      currentRef.current = target;
      const still = requestAnimationFrame(() => setShown(target));
      return () => cancelAnimationFrame(still);
    }
    let raf = 0;
    let start = 0;
    let dropped = 0;
    let trail: { values: number[]; born: number }[] = [];
    const frame = (now: number) => {
      start = start || now;
      const k = Math.min(1, (now - start) / MORPH);
      const e = 1 - Math.pow(1 - k, 3);
      const next = target.map(
        (v, i) => (from[i] ?? v) + (v - (from[i] ?? v)) * e,
      );
      currentRef.current = k < 1 ? next : target;
      if (k < 1 && now - dropped > 60) {
        dropped = now;
        trail.push({ values: next, born: now });
      }
      trail = trail.filter((g) => now - g.born < FADE);
      setShown(currentRef.current);
      setGhosts(
        trail.map((g) => ({
          values: g.values,
          opacity: 0.32 * (1 - (now - g.born) / FADE),
        })),
      );
      if (k < 1 || trail.length) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [target, reduce]);

  const max = Math.max(1, ...periods.flatMap((p) => p.values), ...shown) * 1.08;
  const span = width - LEFT - RIGHT;
  const x = (i: number) => LEFT + ((i + 0.5) / Math.max(1, count)) * span;
  const y = (v: number) => height - 2 - (v / max) * (height - TOP - 2);
  const path = (list: number[]) =>
    curve(list.map((v, i) => [x(i), y(v)] as [number, number]));
  const values = period?.values ?? [];
  const level = levels(target);
  const every = Math.max(1, Math.ceil(count / Math.floor(width / 72)));
  const days = Array.from({ length: count }, (_, i) => `Day ${i + 1}`);
  const total = values.reduce((n, v) => n + v, 0);
  const average = total / Math.max(1, values.length);
  const older = periods[index + 1];
  const before = older
    ? older.values.reduce((n, v) => n + v, 0) / Math.max(1, older.values.length)
    : 0;
  const change = before ? ((average - before) / before) * 100 : null;
  const current = active === null ? null : (target[active] ?? 0);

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
        <div className="flex gap-7">
          <Stat value={formatValue(average)} label="Daily average" pal={pal} />
          <Stat
            value={formatValue(Math.max(0, ...values))}
            label="Best day"
            pal={pal}
          />
          <Stat
            value={
              change === null
                ? "—"
                : `${change >= 0 ? "+" : "−"}${Math.abs(change).toFixed(1)}%`
            }
            label={older ? `vs ${older.label}` : "No earlier data"}
            pal={pal}
          />
        </div>
      </div>

      {!count ? (
        <p className="py-16 text-center text-sm" style={{ color: pal.sub }}>
          No data available.
        </p>
      ) : (
        <div
          ref={boxRef}
          className="relative mt-5 rounded-lg outline-none focus-visible:ring-2"
          tabIndex={0}
          role="group"
          aria-label={`${title}. Use left and right arrow keys to read each day.`}
          onPointerMove={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            const i = Math.floor(((e.clientX - r.left - LEFT) / span) * count);
            setActive(Math.max(0, Math.min(count - 1, i)));
          }}
          onPointerLeave={() => setActive(null)}
          onBlur={() => setActive(null)}
          onKeyDown={(e) => {
            if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
            e.preventDefault();
            const dir = e.key === "ArrowRight" ? 1 : -1;
            setActive((a) =>
              Math.max(0, Math.min(count - 1, (a ?? count) + dir)),
            );
          }}
        >
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="block w-full"
            style={{ height }}
            role="img"
            aria-label={`${period?.label}: daily average ${formatValue(average)} ${unit}`}
          >
            {[0, 0.5, 1].map((t) => (
              <g key={t}>
                <line
                  x1={LEFT}
                  x2={width - RIGHT}
                  y1={y(max * t)}
                  y2={y(max * t)}
                  stroke={pal.grid}
                />
                <text
                  x={LEFT - 8}
                  y={y(max * t) + 4}
                  textAnchor="end"
                  fontSize="11"
                  fill={pal.faint}
                >
                  {formatValue(max * t)}
                </text>
              </g>
            ))}
            {/* The other periods, fainter the further they are from the one on show. */}
            {periods.map((p, i) =>
              i === index ? null : (
                <path
                  key={p.label}
                  d={path(fit(p.values, count))}
                  fill="none"
                  stroke={pal.sub}
                  strokeWidth="1"
                  opacity={Math.max(0.1, 0.34 - Math.abs(i - index) * 0.08)}
                />
              ),
            )}
            {ghosts.map((g, i) => (
              <path
                key={i}
                d={path(g.values)}
                fill="none"
                stroke={accent}
                strokeWidth="1.25"
                opacity={g.opacity}
              />
            ))}
            <path
              d={path(shown)}
              fill="none"
              stroke={accent}
              strokeWidth="2"
              strokeLinecap="round"
            />
            {active !== null && current !== null && (
              <g>
                <line
                  x1={x(active)}
                  x2={x(active)}
                  y1={TOP}
                  y2={height}
                  stroke={pal.border}
                />
                {periods.map((p, i) =>
                  i === index ? null : (
                    <circle
                      key={p.label}
                      cx={x(active)}
                      cy={y(fit(p.values, count)[active])}
                      r="2"
                      fill={pal.sub}
                    />
                  ),
                )}
                <circle
                  cx={x(active)}
                  cy={y(current)}
                  r="3.5"
                  fill={accent}
                  stroke={pal.card}
                  strokeWidth="2"
                />
              </g>
            )}
          </svg>

          <div
            aria-hidden="true"
            className="mt-2 flex gap-[3px]"
            style={{ marginLeft: LEFT, marginRight: RIGHT }}
          >
            {target.map((v, i) => (
              <span
                key={i}
                className="h-3.5 min-w-0 flex-1 rounded-[3px] transition-colors duration-300"
                style={{
                  background: mix(pal.empty, accent, LEVEL_MIX[level[i]]),
                  boxShadow: active === i ? `0 0 0 1px ${pal.ring}` : undefined,
                }}
              />
            ))}
          </div>
          <div
            aria-hidden="true"
            className="relative mt-1.5 h-4 text-[11px]"
            style={{ color: pal.faint, marginLeft: LEFT, marginRight: RIGHT }}
          >
            {days.map(
              (date, i) =>
                i % every === 0 && (
                  <span
                    key={date}
                    className="absolute top-0 whitespace-nowrap"
                    style={{ left: `${(i / count) * 100}%` }}
                  >
                    {date}
                  </span>
                ),
            )}
          </div>

          {active !== null && current !== null && (
            <Tip x={x(active)} y={y(current)} width={width} pal={pal}>
              <span className="font-[510]" style={{ color: pal.text }}>
                {formatValue(current)} {unit}
              </span>{" "}
              on {period?.label} {active + 1}
            </Tip>
          )}
        </div>
      )}

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <div
          className="flex rounded-full p-0.5"
          style={{ background: pal.chip }}
          role="radiogroup"
          aria-label="Period"
        >
          {periods.map((p, i) => (
            <button
              key={p.label}
              type="button"
              role="radio"
              aria-checked={i === index}
              onClick={() => {
                setIndex(i);
                onPeriodChange?.(p);
              }}
              className="h-7 cursor-pointer rounded-full px-3 text-[13px] font-[510] tracking-[-0.011em] transition-colors outline-none focus-visible:ring-2"
              style={{
                background: i === index ? pal.chipOn : "transparent",
                color: i === index ? pal.text : pal.sub,
              }}
            >
              {p.label}
            </button>
          ))}
        </div>
        <Legend pal={pal} accent={accent} />
      </div>
    </section>
  );
}
