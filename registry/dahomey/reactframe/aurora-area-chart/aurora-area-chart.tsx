"use client";

/**
 * Aurora Area Chart, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";
import { motion, useReducedMotion } from "motion/react";

export interface AuroraSeries {
  label: string;
  values: number[];
  /** Leave it out to use the chart's own palette. */
  color?: string;
}

export interface AuroraAreaChartProps extends Omit<
  React.ComponentPropsWithoutRef<"section">,
  "title"
> {
  title?: string;
  subtitle?: string;
  theme?: "dark" | "light";
  labels?: string[];
  series?: AuroraSeries[];
  /** Height of the plot, in px. */
  height?: number;
  formatValue?: (value: number) => string;
}

const PALETTES = {
  dark: {
    bg: "var(--background)",
    border: "color-mix(in srgb, var(--foreground) 8%, transparent)",
    grid: "color-mix(in srgb, var(--foreground) 5%, transparent)",
    text: "var(--foreground)",
    sub: "var(--muted-foreground)",
    faint: "var(--muted-foreground)",
    chip: "color-mix(in srgb, var(--foreground) 5%, transparent)",
    tip: "var(--surface-2)",
    tipShadow: "var(--foreground) 40%, transparent)",
    series: ["var(--brand-2)", "var(--primary)", "var(--muted-foreground)"],
    fill: 0.2,
  },
  light: {
    bg: "var(--surface-1)",
    border: "color-mix(in srgb, var(--foreground) 8%, transparent)",
    grid: "color-mix(in srgb, var(--foreground) 6%, transparent)",
    text: "var(--foreground)",
    sub: "var(--muted-foreground)",
    faint: "var(--muted-foreground)",
    chip: "color-mix(in srgb, var(--foreground) 4%, transparent)",
    tip: "var(--surface-1)",
    tipShadow: "var(--foreground) 9%, transparent)",
    series: ["var(--brand-2)", "var(--primary)", "var(--muted-foreground)"],
    fill: 0.14,
  },
};

const LABELS = [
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

const SERIES: AuroraSeries[] = [
  {
    label: "Organic",
    values: [24, 38, 32, 54, 48, 65, 58, 78, 70, 88, 81, 104],
  },
  {
    label: "Referral",
    values: [14, 19, 30, 22, 38, 31, 46, 39, 56, 48, 63, 72],
  },
  { label: "Direct", values: [8, 15, 12, 24, 18, 33, 26, 42, 35, 49, 44, 58] },
];

const FORMAT = (n: number) => `${n.toLocaleString("en-US")}k`;

const LEFT = 44;
const RIGHT = 12;
const TOP = 12;
const BOTTOM = 26;

// Monotone cubic interpolation preserves local extrema and never overshoots the data.
function curve(points: [number, number][]) {
  if (!points.length) return "";
  if (points.length === 1) return `M${points[0].join(",")}`;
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
    `M${points[0].join(",")}` +
    points
      .slice(1)
      .map((p, i) => {
        const prev = points[i];
        const dx = (p[0] - prev[0]) / 3;
        return `C${prev[0] + dx},${prev[1] + dx * tangents[i]} ${p[0] - dx},${p[1] - dx * tangents[i + 1]} ${p.join(",")}`;
      })
      .join("")
  );
}

export function AuroraAreaChart({
  title = "Traffic by source",
  subtitle = "A year of momentum, one source at a time.",
  theme: themeProp,
  labels = LABELS,
  series = SERIES,
  height = 280,
  formatValue = FORMAT,
  className,
  style,
  ...props
}: AuroraAreaChartProps) {
  const theme = useMode(themeProp);
  const pal = PALETTES[theme];
  const id = React.useId().replace(/[^a-zA-Z0-9]/g, "");
  const reduced = useReducedMotion();
  const plotRef = React.useRef<HTMLDivElement>(null);
  const [width, setWidth] = React.useState(700);
  const [active, setActive] = React.useState<number | null>(null);
  const [hidden, setHidden] = React.useState<string[]>([]);

  // Drawn at the real width, so the axis text stays the same size on a phone.
  React.useEffect(() => {
    const el = plotRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) =>
      setWidth(Math.max(240, Math.round(entry.contentRect.width))),
    );
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const valid = series.filter(
    (s) =>
      s.values.length === labels.length &&
      s.values.every((v) => Number.isFinite(v) && v >= 0),
  );
  const colorOf = (s: AuroraSeries) =>
    s.color ?? pal.series[valid.indexOf(s) % pal.series.length];
  const visible = valid.filter((s) => !hidden.includes(s.label));
  const max = Math.max(1, ...visible.flatMap((s) => s.values)) * 1.15;
  const span = width - LEFT - RIGHT;
  const base = height - BOTTOM;
  const x = (i: number) =>
    LEFT + (labels.length <= 1 ? span / 2 : (i / (labels.length - 1)) * span);
  const y = (v: number) => base - (v / max) * (base - TOP);
  const index =
    active === null ? labels.length - 1 : Math.min(active, labels.length - 1);
  const total = visible.reduce((n, s) => n + (s.values[index] ?? 0), 0);
  const every = Math.max(1, Math.ceil(labels.length / Math.floor(width / 72)));

  return (
    <section
      className={`w-full rounded-xl p-5 sm:p-7 ${className ?? ""}`}
      style={{
        background: pal.bg,
        boxShadow: `inset 0 0 0 1px ${pal.border}`,
        color: pal.text,
        fontFamily:
          '"Inter Variable", Inter, "SF Pro Display", -apple-system, BlinkMacSystemFont, sans-serif',
        ...style,
      }}
      {...props}
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h3 className="m-0 text-[20px] leading-[1.33] font-[590] tracking-[-0.012em]">
            {title}
          </h3>
          <p
            className="m-0 mt-1 text-[13px] tracking-[-0.011em]"
            style={{ color: pal.sub }}
          >
            {subtitle}
          </p>
        </div>
        <div className="text-left sm:text-right">
          <p className="m-0 text-[32px] leading-none font-[510] tracking-[-0.022em] tabular-nums">
            {formatValue(total)}
          </p>
          <p className="m-0 mt-1.5 text-[13px]" style={{ color: pal.sub }}>
            {labels[index] ?? "No data"}, total visits
          </p>
        </div>
      </div>

      <div
        className="mt-5 flex flex-wrap gap-1.5"
        role="group"
        aria-label="Toggle traffic sources"
      >
        {valid.map((s) => {
          const off = hidden.includes(s.label);
          return (
            <button
              key={s.label}
              type="button"
              aria-pressed={!off}
              onClick={() =>
                setHidden((h) =>
                  off ? h.filter((v) => v !== s.label) : [...h, s.label],
                )
              }
              className="flex h-7 cursor-pointer items-center gap-2 rounded-full px-3 text-[13px] font-[510] tracking-[-0.011em] transition-opacity outline-none focus-visible:ring-2"
              style={{
                background: pal.chip,
                opacity: off ? 0.45 : 1,
              }}
            >
              <span
                className="size-2 rounded-full"
                style={{ background: colorOf(s) }}
              />
              {s.label}
              <span className="tabular-nums" style={{ color: pal.sub }}>
                {formatValue(s.values[index] ?? 0)}
              </span>
            </button>
          );
        })}
      </div>

      {!labels.length || !valid.length ? (
        <p className="py-16 text-center text-sm" style={{ color: pal.sub }}>
          No traffic data available.
        </p>
      ) : (
        <div
          ref={plotRef}
          className="relative mt-4 rounded-lg outline-none focus-visible:ring-2"
          tabIndex={0}
          role="group"
          aria-label="Traffic chart. Use left and right arrow keys to inspect months."
          onBlur={() => setActive(null)}
          onKeyDown={(e) => {
            if (
              ["ArrowLeft", "ArrowRight", "Home", "End", "Escape"].includes(
                e.key,
              )
            ) {
              e.preventDefault();
              setActive(
                e.key === "Escape"
                  ? null
                  : e.key === "Home"
                    ? 0
                    : e.key === "End"
                      ? labels.length - 1
                      : Math.max(
                          0,
                          Math.min(
                            labels.length - 1,
                            (active ?? 0) + (e.key === "ArrowRight" ? 1 : -1),
                          ),
                        ),
              );
            }
          }}
        >
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="block w-full"
            style={{ height }}
            role="img"
            aria-label={`${labels[index]}: ${visible.map((s) => `${s.label} ${formatValue(s.values[index] ?? 0)}`).join(", ")}`}
            onPointerLeave={() => setActive(null)}
            onPointerMove={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              setActive(
                Math.max(
                  0,
                  Math.min(
                    labels.length - 1,
                    Math.round(
                      ((e.clientX - r.left - LEFT) / span) *
                        (labels.length - 1),
                    ),
                  ),
                ),
              );
            }}
          >
            <defs>
              {valid.map((s, i) => (
                <linearGradient
                  key={s.label}
                  id={`${id}-fill-${i}`}
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop stopColor={colorOf(s)} stopOpacity={pal.fill} />
                  <stop offset="1" stopColor={colorOf(s)} stopOpacity={pal.fill} />
                </linearGradient>
              ))}
            </defs>
            {[0, 1, 2, 3, 4].map((i) => (
              <g key={i}>
                <line
                  x1={LEFT}
                  x2={width - RIGHT}
                  y1={y((max * i) / 4)}
                  y2={y((max * i) / 4)}
                  stroke={pal.grid}
                />
                <text
                  x={LEFT - 10}
                  y={y((max * i) / 4) + 4}
                  textAnchor="end"
                  fill={pal.faint}
                  fontSize="11"
                >
                  {formatValue(Math.round((max * i) / 4))}
                </text>
              </g>
            ))}
            {visible.map((s) => {
              const i = valid.indexOf(s);
              const line = curve(
                s.values.map((v, j) => [x(j), y(v)] as [number, number]),
              );
              return (
                <g key={s.label}>
                  <motion.path
                    d={`${line}L${x(labels.length - 1)},${base}L${x(0)},${base}Z`}
                    fill={`url(#${id}-fill-${i})`}
                    initial={{ opacity: reduced ? 1 : 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.8 }}
                  />
                  <motion.path
                    d={line}
                    fill="none"
                    stroke={colorOf(s)}
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    initial={{ pathLength: reduced ? 1 : 0 }}
                    whileInView={{ pathLength: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 1, ease: "easeOut" }}
                  />
                </g>
              );
            })}
            {labels.map(
              (label, i) =>
                i % every === 0 && (
                  <text
                    key={label}
                    x={x(i)}
                    y={height - 6}
                    textAnchor={i === 0 ? "start" : "middle"}
                    fontSize="11"
                    fill={pal.faint}
                  >
                    {label}
                  </text>
                ),
            )}
            {active !== null && (
              <g>
                <line
                  x1={x(index)}
                  x2={x(index)}
                  y1={TOP}
                  y2={base}
                  stroke={pal.border}
                />
                {visible.map((s) => (
                  <circle
                    key={s.label}
                    cx={x(index)}
                    cy={y(s.values[index] ?? 0)}
                    r="3.5"
                    fill={colorOf(s)}
                    stroke={pal.bg}
                    strokeWidth="2"
                  />
                ))}
              </g>
            )}
          </svg>

          {active !== null && visible.length > 0 && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-2 w-[148px] rounded-lg p-2.5 text-[12px] tracking-[-0.011em]"
              style={{
                left: x(index),
                transform: `translateX(${x(index) > width * 0.6 ? "calc(-100% - 12px)" : "12px"})`,
                background: pal.tip,
                boxShadow: `inset 0 0 0 1px ${pal.border}, ${pal.tipShadow}`,
              }}
            >
              <p className="m-0 mb-1.5 font-[510]">{labels[index]}</p>
              {visible.map((s) => (
                <p
                  key={s.label}
                  className="m-0 flex items-center gap-2 leading-[20px]"
                  style={{ color: pal.sub }}
                >
                  <span
                    className="size-1.5 rounded-full"
                    style={{ background: colorOf(s) }}
                  />
                  {s.label}
                  <span
                    className="ml-auto tabular-nums"
                    style={{ color: pal.text }}
                  >
                    {formatValue(s.values[index] ?? 0)}
                  </span>
                </p>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
