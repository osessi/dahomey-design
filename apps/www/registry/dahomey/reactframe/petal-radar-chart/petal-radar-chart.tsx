"use client";

/**
 * Petal Radar Chart, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";

export interface PetalView {
  label: string;
  /** One score per axis, from 0 to 100. */
  values: number[];
}

export interface PetalRadarChartProps extends Omit<
  React.ComponentPropsWithoutRef<"section">,
  "title"
> {
  theme?: "dark" | "light";
  title?: string;
  subtitle?: string;
  /** One name per petal, clockwise from the top. */
  axes?: string[];
  views?: PetalView[];
  /** Scores drawn as an outline behind every view. Pass null to hide it. */
  benchmark?: number[] | null;
  /** Name of the outline in the legend. */
  benchmarkLabel?: string;
  /** Index of the view shown first. */
  defaultView?: number;
  /** Colour of the petals. */
  color?: string;
}

const PALETTES = {
  dark: {
    card: "var(--background)",
    surface: "var(--surface-1)",
    border: "color-mix(in srgb, var(--foreground) 8%, transparent)",
    grid: "color-mix(in srgb, var(--foreground) 5%, transparent)",
    text: "var(--foreground)",
    soft: "var(--foreground)",
    sub: "var(--muted-foreground)",
    faint: "var(--muted-foreground)",
    tip: "var(--surface-2)",
    tipShadow: "var(--foreground) 40%, transparent)",
    chip: "color-mix(in srgb, var(--foreground) 5%, transparent)",
    chipOn: "color-mix(in srgb, var(--foreground) 10%, transparent)",
    accent: "var(--brand-2)",
  },
  light: {
    card: "var(--surface-1)",
    surface: "var(--background)",
    border: "color-mix(in srgb, var(--foreground) 8%, transparent)",
    grid: "color-mix(in srgb, var(--foreground) 6%, transparent)",
    text: "var(--foreground)",
    soft: "var(--foreground)",
    sub: "var(--muted-foreground)",
    faint: "var(--muted-foreground)",
    tip: "var(--surface-1)",
    tipShadow: "var(--foreground) 9%, transparent)",
    chip: "color-mix(in srgb, var(--foreground) 4%, transparent)",
    chipOn: "var(--surface-1)",
    accent: "var(--brand-2)",
  },
};

type Palette = (typeof PALETTES)["dark"];

const CARD_FONT =
  '"Inter Variable", Inter, "SF Pro Display", -apple-system, BlinkMacSystemFont, sans-serif';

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

function Pills({
  label,
  options,
  value,
  onChange,
  pal,
}: {
  label: string;
  options: string[];
  value: number;
  onChange: (index: number) => void;
  pal: Palette;
}) {
  return (
    <div
      className="flex rounded-full p-0.5"
      style={{ background: pal.chip }}
      role="radiogroup"
      aria-label={label}
    >
      {options.map((option, i) => (
        <button
          key={option}
          type="button"
          role="radio"
          aria-checked={i === value}
          onClick={() => onChange(i)}
          className="h-7 cursor-pointer rounded-full px-3 text-[13px] font-[510] tracking-[-0.011em] transition-colors outline-none focus-visible:ring-2"
          style={{
            background: i === value ? pal.chipOn : "transparent",
            color: i === value ? pal.text : pal.sub,
          }}
        >
          {option}
        </button>
      ))}
    </div>
  );
}

const AXES = [
  "Focus",
  "Delivery",
  "Quality",
  "Morale",
  "Autonomy",
  "Learning",
  "Teamwork",
  "Clarity",
];

const VIEWS: PetalView[] = [
  { label: "Engineering", values: [78, 84, 91, 66, 72, 58, 74, 62] },
  { label: "Design", values: [64, 70, 88, 82, 76, 80, 86, 74] },
  { label: "Product", values: [58, 76, 68, 72, 84, 66, 80, 90] },
];

const BENCHMARK = [70, 74, 78, 72, 70, 68, 76, 72];

const SIZE = 328;
const CENTRE = SIZE / 2;
const REACH = 98;

/** A petal pointing straight up, from the centre to its tip. */
function petal(length: number) {
  const w = length * 0.3;
  return `M0 0C${-w} ${-length * 0.32} ${-w} ${-length * 0.84} 0 ${-length}C${w} ${-length * 0.84} ${w} ${-length * 0.32} 0 0Z`;
}

export function PetalRadarChart({
  theme: themeProp,
  title = "Team health",
  subtitle = "Each petal is a score out of 100, against the company average.",
  axes = AXES,
  views = VIEWS,
  benchmark = BENCHMARK,
  benchmarkLabel = "Company average",
  defaultView = 0,
  color,
  className,
  style,
  ...props
}: PetalRadarChartProps) {
  const theme = useMode(themeProp);
  const pal = PALETTES[theme];
  const accent = color ?? pal.accent;
  const reduce = useReducedMotion();
  const boxRef = React.useRef<HTMLDivElement>(null);
  const [view, setView] = React.useState(defaultView);
  const [active, setActive] = React.useState<number | null>(null);
  const [seen, setSeen] = React.useState(false);
  const count = axes.length;
  const values = React.useMemo(
    () => (views[view] ?? views[0])?.values ?? [],
    [views, view],
  );
  const [shown, setShown] = React.useState<number[]>(() =>
    new Array<number>(count).fill(0),
  );
  const liveRef = React.useRef<number[]>(new Array<number>(count).fill(0));

  React.useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        setSeen(true);
      },
      { threshold: 0.2 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Petals open one after another the first time, and all ease together after that.
  React.useEffect(() => {
    if (!seen) return;
    const from = liveRef.current;
    const opening = from.every((v) => v === 0);
    let raf = 0;
    let start = 0;
    const frame = (now: number) => {
      start = start || now;
      const elapsed = now - start;
      let busy = false;
      const next = values.map((v, i) => {
        const delay = opening ? i * 70 : 0;
        const k = reduce
          ? 1
          : Math.max(0, Math.min(1, (elapsed - delay) / 750));
        if (k < 1) busy = true;
        const e = 1 - Math.pow(1 - k, 3);
        return (from[i] ?? 0) + (v - (from[i] ?? 0)) * e;
      });
      liveRef.current = next;
      setShown(next);
      if (busy) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [seen, values, reduce]);

  const angle = (i: number) => (i / Math.max(1, count)) * 360;
  const average =
    values.reduce((n, v) => n + v, 0) / Math.max(1, values.length);
  const high = values.indexOf(Math.max(...values));
  const low = values.indexOf(Math.min(...values));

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
          <Stat value={String(Math.round(average))} label="Score" pal={pal} />
          <Stat value={axes[high] ?? "—"} label="Strongest" pal={pal} />
          <Stat value={axes[low] ?? "—"} label="Weakest" pal={pal} />
        </div>
      </div>

      <div
        ref={boxRef}
        className="mt-3 flex flex-col items-center gap-4 sm:flex-row sm:gap-8"
        onPointerLeave={() => setActive(null)}
      >
        <svg
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          width={SIZE}
          height={SIZE}
          className="h-auto max-w-full shrink-0"
          role="img"
          aria-label={axes.map((a, i) => `${a} ${values[i] ?? 0}`).join(", ")}
        >
          {[0.25, 0.5, 0.75, 1].map((t) => (
            <circle
              key={t}
              cx={CENTRE}
              cy={CENTRE}
              r={REACH * t}
              fill="none"
              stroke={pal.grid}
            />
          ))}
          {axes.map((a, i) => {
            const on = active === i;
            const length = (REACH * (shown[i] ?? 0)) / 100;
            const turn = `translate(${CENTRE} ${CENTRE}) rotate(${angle(i)})`;
            const rad = ((angle(i) - 90) * Math.PI) / 180;
            const lx = Math.round(CENTRE + Math.cos(rad) * (REACH + 15));
            const ly = Math.round(CENTRE + Math.sin(rad) * (REACH + 15));
            const cos = Math.cos(rad);
            return (
              <g key={a} onPointerEnter={() => setActive(i)}>
                <path
                  d={petal(length)}
                  transform={turn}
                  fill={accent}
                  fillOpacity={active !== null && !on ? 0.28 : 0.82}
                  stroke={accent}
                  strokeWidth="1"
                  className="motion-safe:transition-[fill-opacity] motion-safe:duration-150"
                />
                {benchmark && (
                  <path
                    d={petal((REACH * (benchmark[i] ?? 0)) / 100)}
                    transform={turn}
                    fill="none"
                    stroke={pal.text}
                    strokeOpacity={active !== null && !on ? 0.15 : 0.45}
                    strokeWidth="1"
                    strokeDasharray="3 3"
                    pointerEvents="none"
                  />
                )}
                <text
                  x={lx}
                  y={ly + 4}
                  textAnchor={
                    Math.abs(cos) < 0.2 ? "middle" : cos > 0 ? "start" : "end"
                  }
                  fontSize="11"
                  fill={on ? pal.text : pal.sub}
                >
                  {a}
                </text>
              </g>
            );
          })}
        </svg>

        <ul className="m-0 grid w-full min-w-0 flex-1 list-none grid-cols-1 gap-0 p-0">
          {axes.map((a, i) => {
            const value = values[i] ?? 0;
            const delta = benchmark ? value - (benchmark[i] ?? 0) : null;
            return (
              <li key={a}>
                <button
                  type="button"
                  onPointerEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  onBlur={() => setActive(null)}
                  className="flex h-8 w-full cursor-pointer items-center gap-3 rounded-lg px-2.5 text-left transition-colors outline-none focus-visible:ring-2"
                  style={{
                    background: active === i ? pal.chip : "transparent",
                  }}
                >
                  <span
                    className="min-w-0 flex-1 truncate text-[13px] font-[510] tracking-[-0.011em]"
                    style={{ color: active === i ? pal.text : pal.soft }}
                  >
                    {a}
                  </span>
                  {delta !== null && (
                    <span
                      className="text-[12px] tabular-nums"
                      style={{ color: delta >= 0 ? pal.sub : pal.faint }}
                    >
                      {delta >= 0 ? "+" : "−"}
                      {Math.abs(delta)}
                    </span>
                  )}
                  <span className="w-7 text-right text-[13px] font-[510] tabular-nums">
                    {value}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <Pills
          label="Team"
          options={views.map((v) => v.label)}
          value={view}
          onChange={setView}
          pal={pal}
        />
        {benchmark && (
          <span
            className="flex items-center gap-2 text-[12px]"
            style={{ color: pal.sub }}
          >
            <span
              className="w-4 border-t border-dashed"
              style={{ borderColor: pal.sub }}
            />
            {benchmarkLabel}
          </span>
        )}
      </div>
    </section>
  );
}
