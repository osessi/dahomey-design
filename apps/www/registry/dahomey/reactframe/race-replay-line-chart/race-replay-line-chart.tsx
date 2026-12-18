"use client";

/**
 * Race Replay Line Chart, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";

export interface ReplaySeries {
  label: string;
  values: number[];
  /** Leave it out to use the chart's own palette. */
  color?: string;
}

export interface RaceReplayLineChartProps extends Omit<
  React.ComponentPropsWithoutRef<"section">,
  "title"
> {
  title?: string;
  subtitle?: string;
  theme?: "dark" | "light";
  labels?: string[];
  series?: ReplaySeries[];
  /** Length of one replay at 1× speed, in seconds. */
  duration?: number;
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
    surface: "var(--surface-1)",
    chip: "color-mix(in srgb, var(--foreground) 5%, transparent)",
    chipOn: "color-mix(in srgb, var(--foreground) 10%, transparent)",
    track: "color-mix(in srgb, var(--foreground) 8%, transparent)",
    thumb: "var(--foreground)",
    btn: "var(--foreground)",
    btnText: "var(--background)",
    accent: "var(--brand-2)",
    series: ["var(--brand-2)", "var(--foreground)", "var(--primary)"],
  },
  light: {
    bg: "var(--surface-1)",
    border: "color-mix(in srgb, var(--foreground) 8%, transparent)",
    grid: "color-mix(in srgb, var(--foreground) 6%, transparent)",
    text: "var(--foreground)",
    sub: "var(--muted-foreground)",
    faint: "var(--muted-foreground)",
    surface: "var(--background)",
    chip: "color-mix(in srgb, var(--foreground) 4%, transparent)",
    chipOn: "var(--surface-1)",
    track: "color-mix(in srgb, var(--foreground) 10%, transparent)",
    thumb: "var(--foreground)",
    btn: "var(--foreground)",
    btnText: "var(--background)",
    accent: "var(--brand-2)",
    series: ["var(--brand-2)", "var(--muted-foreground)", "var(--primary)"],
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

const SERIES: ReplaySeries[] = [
  {
    label: "Atlas",
    values: [12, 18, 26, 30, 36, 51, 64, 72, 85, 104, 128, 154],
  },
  {
    label: "Nova",
    values: [18, 27, 33, 41, 52, 63, 68, 79, 89, 98, 114, 132],
  },
  {
    label: "Orbit",
    values: [9, 16, 24, 35, 48, 58, 74, 83, 94, 108, 121, 143],
  },
];

const FORMAT = (n: number) => `$${Math.round(n)}k`;
const SPEEDS = [0.5, 1, 2, 4];

const LEFT = 44;
const RIGHT = 12;
const TOP = 12;
const BOTTOM = 26;

export function RaceReplayLineChart({
  title = "Revenue race",
  subtitle = "Replay the year and watch the lead change hands.",
  theme: themeProp,
  labels = LABELS,
  series = SERIES,
  duration = 12,
  height = 260,
  formatValue = FORMAT,
  className,
  style,
  ...props
}: RaceReplayLineChartProps) {
  const theme = useMode(themeProp);
  const pal = PALETTES[theme];
  const [progress, setProgress] = React.useState(1);
  const [playing, setPlaying] = React.useState(false);
  const progressRef = React.useRef(1);
  const [speed, setSpeed] = React.useState(1);
  const root = React.useRef<HTMLElement>(null);
  const plotRef = React.useRef<HTMLDivElement>(null);
  const [width, setWidth] = React.useState(700);
  const [onScreen, setOnScreen] = React.useState(false);
  const [tabVisible, setTabVisible] = React.useState(true);
  const sliderId = React.useId();

  React.useEffect(() => {
    progressRef.current = progress;
  }, [progress]);

  React.useEffect(() => {
    const node = root.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) =>
      setOnScreen(entry.isIntersecting),
    );
    observer.observe(node);
    const visibility = () => setTabVisible(!document.hidden);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);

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

  React.useEffect(() => {
    if (!playing || !onScreen || !tabVisible) return;
    let frame = 0;
    let last: number | null = null;
    const tick = (now: number) => {
      const delta = last === null ? 0 : Math.min(now - last, 100);
      last = now;
      const next = Math.min(
        1,
        progressRef.current +
          (delta / (Math.max(0.1, duration) * 1000)) * speed,
      );
      progressRef.current = next;
      setProgress(next);
      if (next < 1) frame = requestAnimationFrame(tick);
      else setPlaying(false);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, speed, duration, onScreen, tabVisible]);

  const valid = series.filter(
    (s) => s.values.length === labels.length && s.values.every(Number.isFinite),
  );
  const colorOf = (s: ReplaySeries) =>
    s.color ?? pal.series[valid.indexOf(s) % pal.series.length];
  const position = progress * Math.max(0, labels.length - 1);
  const index = Math.floor(position);
  const fraction = position - index;
  const value = (s: ReplaySeries) =>
    (s.values[index] ?? 0) +
    ((s.values[Math.min(index + 1, labels.length - 1)] ?? 0) -
      (s.values[index] ?? 0)) *
      fraction;
  const ranking = [...valid].sort((a, b) => value(b) - value(a));
  const leader = ranking[0];
  const min = Math.min(0, ...valid.flatMap((s) => s.values));
  const max = Math.max(min + 1, ...valid.flatMap((s) => s.values));
  const span = width - LEFT - RIGHT;
  const base = height - BOTTOM;
  const x = (p: number) => LEFT + (p / Math.max(1, labels.length - 1)) * span;
  const y = (v: number) => base - ((v - min) / (max - min)) * (base - TOP);
  const hasData = valid.length > 0 && labels.length > 0;
  const running = playing && progress < 1;
  const every = Math.max(1, Math.ceil(labels.length / Math.floor(width / 72)));

  return (
    <section
      ref={root}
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
            {labels[index] ?? "—"}
          </p>
          <p className="m-0 mt-1.5 text-[13px]" style={{ color: pal.sub }}>
            {leader
              ? `${leader.label} leads, ${formatValue(value(leader))}`
              : "No data"}
          </p>
        </div>
      </div>

      {!hasData ? (
        <p className="py-16 text-center text-sm" style={{ color: pal.sub }}>
          No replay data available.
        </p>
      ) : (
        <>
          <div ref={plotRef} className="mt-5">
            <svg
              viewBox={`0 0 ${width} ${height}`}
              className="block w-full"
              style={{ height }}
              role="img"
              aria-label={`${labels[index]}: ${ranking.map((s) => `${s.label} ${formatValue(value(s))}`).join(", ")}`}
            >
              {[0, 1, 2, 3, 4].map((i) => {
                const v = min + ((max - min) * i) / 4;
                return (
                  <g key={i}>
                    <line
                      x1={LEFT}
                      x2={width - RIGHT}
                      y1={y(v)}
                      y2={y(v)}
                      stroke={pal.grid}
                    />
                    <text
                      x={LEFT - 10}
                      y={y(v) + 4}
                      textAnchor="end"
                      fill={pal.faint}
                      fontSize="11"
                    >
                      {formatValue(v)}
                    </text>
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
                      fill={pal.faint}
                      fontSize="11"
                    >
                      {label}
                    </text>
                  ),
              )}
              <line
                x1={x(position)}
                x2={x(position)}
                y1={TOP}
                y2={base}
                stroke={pal.border}
              />
              {valid.map((s) => {
                const points = s.values
                  .slice(0, index + 1)
                  .map((v, i) => `${x(i)},${y(v)}`);
                points.push(`${x(position)},${y(value(s))}`);
                const lead = s === leader;
                return (
                  <g key={s.label}>
                    <polyline
                      points={s.values
                        .map((v, i) => `${x(i)},${y(v)}`)
                        .join(" ")}
                      fill="none"
                      stroke={colorOf(s)}
                      strokeWidth="1"
                      opacity="0.14"
                    />
                    {/* The line in front is drawn stronger, so the lead reads at a glance. */}
                    <polyline
                      points={points.join(" ")}
                      fill="none"
                      stroke={colorOf(s)}
                      strokeWidth={lead ? 2 : 1.5}
                      strokeLinejoin="round"
                      strokeLinecap="round"
                      opacity={lead ? 1 : 0.62}
                    />
                    <circle
                      cx={x(position)}
                      cy={y(value(s))}
                      r="3.5"
                      fill={colorOf(s)}
                      stroke={pal.bg}
                      strokeWidth="2"
                    />
                  </g>
                );
              })}
            </svg>
          </div>

          <ol
            className="m-0 mt-3 grid list-none gap-1.5 p-0 sm:grid-cols-3"
            aria-label="Current ranking"
          >
            {ranking.map((s, i) => (
              <li
                key={s.label}
                className="flex h-9 items-center gap-2 rounded-lg px-3 text-[13px] tracking-[-0.011em]"
                style={{
                  background: pal.surface,
                  boxShadow: `inset 0 0 0 1px ${pal.border}`,
                }}
              >
                <span className="tabular-nums" style={{ color: pal.faint }}>
                  {i + 1}
                </span>
                <span
                  className="size-2 rounded-full"
                  style={{ background: colorOf(s) }}
                />
                <span className="font-[510]">{s.label}</span>
                <span
                  className="ml-auto tabular-nums"
                  style={{ color: pal.sub }}
                >
                  {formatValue(value(s))}
                </span>
              </li>
            ))}
          </ol>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                if (progress >= 1) {
                  progressRef.current = 0;
                  setProgress(0);
                  setPlaying(true);
                } else setPlaying((p) => !p);
              }}
              className="flex h-8 min-w-[92px] cursor-pointer items-center justify-center gap-1.5 rounded-full px-3.5 text-[13px] font-[510] tracking-[-0.011em] transition-opacity hover:opacity-90"
              style={{ background: pal.btn, color: pal.btnText }}
            >
              <svg
                width="10"
                height="10"
                viewBox="0 0 10 10"
                fill="currentColor"
                aria-hidden="true"
              >
                {running ? (
                  <path d="M1.5 1h2.4v8H1.5zM6.1 1h2.4v8H6.1z" />
                ) : (
                  <path d="M2 1.1v7.8c0 .4.4.6.7.4l6-3.9c.3-.2.3-.6 0-.8l-6-3.9c-.3-.2-.7 0-.7.4Z" />
                )}
              </svg>
              {running ? "Pause" : progress >= 1 ? "Replay" : "Play"}
            </button>

            <div className="relative h-5 min-w-32 flex-1">
              <label htmlFor={sliderId} className="sr-only">
                Replay timeline
              </label>
              <input
                id={sliderId}
                type="range"
                min="0"
                max="1000"
                step="1"
                value={Math.round(progress * 1000)}
                onChange={(e) => {
                  setPlaying(false);
                  setProgress(Number(e.target.value) / 1000);
                }}
                aria-valuetext={`${labels[index] ?? ""}, ${Math.round(progress * 100)} percent`}
                className="peer absolute inset-0 z-10 m-0 size-full cursor-pointer opacity-0"
              />
              <span
                aria-hidden="true"
                className="absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 rounded-full"
                style={{ background: pal.track }}
              />
              <span
                aria-hidden="true"
                className="absolute top-1/2 left-0 h-[3px] -translate-y-1/2 rounded-full"
                style={{ width: `${progress * 100}%`, background: pal.accent }}
              />
              <span
                aria-hidden="true"
                className="absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full peer-focus-visible:ring-2"
                style={{
                  left: `${progress * 100}%`,
                  background: pal.thumb,
                }}
              />
            </div>

            <div
              className="flex rounded-full p-0.5"
              style={{ background: pal.chip }}
              role="radiogroup"
              aria-label="Playback speed"
            >
              {SPEEDS.map((s) => (
                <button
                  key={s}
                  type="button"
                  role="radio"
                  aria-checked={speed === s}
                  onClick={() => setSpeed(s)}
                  className="h-7 cursor-pointer rounded-full px-2.5 text-[12px] font-[510] tabular-nums transition-colors outline-none focus-visible:ring-2"
                  style={{
                    background: speed === s ? pal.chipOn : "transparent",
                    color: speed === s ? pal.text : pal.sub,
                  }}
                >
                  {s}×
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </section>
  );
}
