"use client";

/**
 * Marching Ants Line Chart, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";

export interface AntsPoint {
  /** ISO date, YYYY-MM-DD. */
  date: string;
  value: number;
}

export interface MarchingAntsLineChartProps extends Omit<
  React.ComponentPropsWithoutRef<"section">,
  "title"
> {
  theme?: "dark" | "light";
  title?: string;
  subtitle?: string;
  data?: AntsPoint[];
  /** How many of the last points are a forecast, drawn as a marching line. */
  forecast?: number;
  /** Range selected at the start, as first and last index. Pass null for none. */
  defaultRange?: [number, number] | null;
  /** Colour of the line, selection and cells. */
  color?: string;
  /** Height of the plot, in px. */
  height?: number;
  formatValue?: (value: number) => string;
  /** Called when the selection changes, with the selected points. */
  onRangeChange?: (points: AntsPoint[]) => void;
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

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const LEFT = 40;
const RIGHT = 8;
const TOP = 10;

function parse(date: string) {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

/** "Dec 3" */
function shortDate(date: string) {
  const d = parse(date);
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}`;
}

/** "Wed, Dec 3" */
function longDate(date: string) {
  return `${DAYS[parse(date).getUTCDay()]}, ${shortDate(date)}`;
}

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

const DEFAULT_DATA: AntsPoint[] = makeSeries(29, 60, 180, 150);
const FORMAT = (n: number) => Math.round(n).toLocaleString("en-US");

export function MarchingAntsLineChart({
  theme: themeProp,
  title = "Signups",
  subtitle = "Drag across the chart to measure a range.",
  data = DEFAULT_DATA,
  forecast = 12,
  defaultRange = [20, 36],
  color,
  height = 200,
  formatValue = FORMAT,
  onRangeChange,
  className,
  style,
  ...props
}: MarchingAntsLineChartProps) {
  const theme = useMode(themeProp);
  const pal = PALETTES[theme];
  const accent = color ?? pal.accent;
  const reduce = useReducedMotion();
  const boxRef = React.useRef<HTMLDivElement>(null);
  const width = useWidth(boxRef);
  const antsRef = React.useRef<SVGRectElement>(null);
  const trailRef = React.useRef<SVGPathElement>(null);
  const anchor = React.useRef<number | null>(null);
  const [range, setRange] = React.useState<[number, number] | null>(
    defaultRange,
  );
  const [hover, setHover] = React.useState<number | null>(null);

  const count = data.length;
  const values = data.map((d) => d.value);
  const max = Math.max(1, ...values) * 1.08;
  const span = width - LEFT - RIGHT;
  const cell = span / Math.max(1, count);
  const x = (i: number) => LEFT + (i + 0.5) * cell;
  const y = (v: number) => height - 2 - (v / max) * (height - TOP - 2);
  const split = Math.max(1, count - 1 - Math.max(0, forecast));
  const points = data.map((d, i) => [x(i), y(d.value)] as [number, number]);
  const actual = curve(points.slice(0, split + 1));
  const ahead = curve(points.slice(split));
  const level = levels(values);
  const every = Math.max(1, Math.ceil(count / Math.floor(width / 96)));

  const lo = range ? Math.min(range[0], range[1]) : 0;
  const hi = range ? Math.max(range[0], range[1]) : count - 1;
  const picked = data.slice(lo, hi + 1);
  const total = picked.reduce((n, d) => n + d.value, 0);
  const first = picked[0]?.value ?? 0;
  const last = picked[picked.length - 1]?.value ?? 0;
  const change = first ? ((last - first) / first) * 100 : 0;
  const point = hover === null ? null : data[hover];

  // Both marching lines run as compositor-friendly animations, with nothing re-rendering.
  React.useEffect(() => {
    if (reduce) return;
    const runs = [antsRef.current, trailRef.current].map((el) =>
      el?.animate([{ strokeDashoffset: 0 }, { strokeDashoffset: -12 }], {
        duration: 600,
        iterations: Infinity,
      }),
    );
    return () => runs.forEach((run) => run?.cancel());
  }, [reduce]);

  const indexAt = (clientX: number, el: Element) => {
    const r = el.getBoundingClientRect();
    const i = Math.floor((clientX - r.left - LEFT) / cell);
    return Math.max(0, Math.min(count - 1, i));
  };
  const commit = (next: [number, number] | null) => {
    setRange(next);
    if (!onRangeChange) return;
    if (!next) onRangeChange([]);
    else {
      const [a, b] = [Math.min(...next), Math.max(...next)];
      onRangeChange(data.slice(a, b + 1));
    }
  };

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
          <Stat value={formatValue(total)} label="Total" pal={pal} />
          <Stat
            value={formatValue(total / Math.max(1, picked.length))}
            label="Daily average"
            pal={pal}
          />
          <Stat
            value={`${change >= 0 ? "+" : "−"}${Math.abs(change).toFixed(1)}%`}
            label="Change"
            pal={pal}
          />
        </div>
      </div>

      {count < 2 ? (
        <p className="py-16 text-center text-sm" style={{ color: pal.sub }}>
          No data available.
        </p>
      ) : (
        <div
          ref={boxRef}
          className="relative mt-5 cursor-crosshair touch-pan-y rounded-lg outline-none select-none focus-visible:ring-2"
          tabIndex={0}
          role="group"
          aria-label={`${title}. Use the arrow keys to move the range, with Shift to resize it, and Escape to clear it.`}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            const i = indexAt(e.clientX, e.currentTarget);
            anchor.current = i;
            commit([i, i]);
          }}
          onPointerMove={(e) => {
            const i = indexAt(e.clientX, e.currentTarget);
            if (anchor.current === null) setHover(i);
            else {
              setHover(null);
              commit([anchor.current, i]);
            }
          }}
          onPointerUp={() => {
            // A plain click clears the range rather than leaving one day picked.
            if (range && range[0] === range[1]) commit(null);
            anchor.current = null;
          }}
          onPointerCancel={() => {
            anchor.current = null;
          }}
          onPointerLeave={() => setHover(null)}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              commit(null);
              return;
            }
            if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
            e.preventDefault();
            const dir = e.key === "ArrowRight" ? 1 : -1;
            const a = range ? lo : Math.floor(count / 3);
            const b = range ? hi : Math.floor(count / 2);
            if (e.shiftKey) {
              commit([a, Math.max(a + 1, Math.min(count - 1, b + dir))]);
            } else if (a + dir >= 0 && b + dir < count) {
              commit([a + dir, b + dir]);
            }
          }}
        >
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="block w-full"
            style={{ height }}
            role="img"
            aria-label={`${shortDate(data[lo].date)} to ${shortDate(data[hi].date)}: ${formatValue(total)} in total`}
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
            {/* Always mounted, so the marching animation keeps its element. */}
            <rect
              x={lo * cell + LEFT}
              y={TOP}
              width={(hi - lo + 1) * cell}
              height={height - TOP}
              fill={accent}
              fillOpacity={range ? 0.07 : 0}
            />
            <path
              d={actual}
              fill="none"
              stroke={accent}
              strokeWidth="1.75"
              strokeLinecap="round"
            />
            <path
              ref={trailRef}
              d={ahead}
              fill="none"
              stroke={accent}
              strokeWidth="1.75"
              strokeDasharray="6 6"
            />
            <line
              x1={x(split)}
              x2={x(split)}
              y1={TOP}
              y2={height}
              stroke={pal.border}
            />
            <text x={x(split) + 6} y={TOP + 10} fontSize="11" fill={pal.faint}>
              Forecast
            </text>
            <rect
              ref={antsRef}
              x={lo * cell + LEFT + 0.5}
              y={TOP + 0.5}
              width={Math.max(0, (hi - lo + 1) * cell - 1)}
              height={height - TOP - 1}
              rx="4"
              fill="none"
              stroke={pal.text}
              strokeWidth="1"
              strokeDasharray="6 6"
              opacity={range ? 0.9 : 0}
            />
            {point && hover !== null && (
              <circle
                cx={x(hover)}
                cy={y(point.value)}
                r="3.5"
                fill={accent}
                stroke={pal.card}
                strokeWidth="2"
              />
            )}
          </svg>

          <div
            aria-hidden="true"
            className="mt-2 flex gap-[3px]"
            style={{ marginLeft: LEFT, marginRight: RIGHT }}
          >
            {data.map((d, i) => (
              <span
                key={d.date}
                className="h-3.5 min-w-0 flex-1 rounded-[3px] transition-opacity duration-150"
                style={{
                  background: mix(pal.empty, accent, LEVEL_MIX[level[i]]),
                  opacity: !range || (i >= lo && i <= hi) ? 1 : 0.3,
                  boxShadow: hover === i ? `0 0 0 1px ${pal.ring}` : undefined,
                }}
              />
            ))}
          </div>
          <div
            aria-hidden="true"
            className="relative mt-1.5 h-4 text-[11px]"
            style={{ color: pal.faint, marginLeft: LEFT, marginRight: RIGHT }}
          >
            {data
              .map((d) => d.date)
              .map(
                (date, i) =>
                  i % every === 0 && (
                    <span
                      key={date}
                      className="absolute top-0 whitespace-nowrap"
                      style={{ left: `${(i / count) * 100}%` }}
                    >
                      {shortDate(date)}
                    </span>
                  ),
              )}
          </div>

          {point && hover !== null && (
            <Tip x={x(hover)} y={y(point.value)} width={width} pal={pal}>
              <span className="font-[510]" style={{ color: pal.text }}>
                {formatValue(point.value)}
              </span>{" "}
              on {longDate(point.date)}
              {hover > split ? ", forecast" : ""}
            </Tip>
          )}
        </div>
      )}

      <div
        className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[12px]"
        style={{ color: pal.sub }}
      >
        <span className="flex items-center gap-2">
          {count > 0 &&
            `${shortDate(data[lo].date)} – ${shortDate(data[hi].date)}, ${picked.length} days`}
          {/* Hidden rather than removed, so the row keeps its height. */}
          <button
            type="button"
            onClick={() => commit(null)}
            tabIndex={range ? 0 : -1}
            className={`h-6 cursor-pointer rounded-full px-2.5 text-[12px] font-[510] ${range ? "" : "invisible"}`}
            style={{ background: pal.chip, color: pal.text }}
          >
            Clear
          </button>
        </span>
        <Legend pal={pal} accent={accent} />
      </div>
    </section>
  );
}
