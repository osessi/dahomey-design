"use client";

/**
 * Orbit Radial Chart, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";

export interface OrbitRing {
  label: string;
  value: number;
  /** The value that closes the ring. */
  target: number;
}

export interface OrbitView {
  label: string;
  rings: OrbitRing[];
}

export interface OrbitRadialChartProps extends Omit<
  React.ComponentPropsWithoutRef<"section">,
  "title"
> {
  theme?: "dark" | "light";
  title?: string;
  subtitle?: string;
  /** Sets of rings to switch between. They should list the same rings in the same order. */
  views?: OrbitView[];
  /** Index of the view shown first. */
  defaultView?: number;
  /** Share of the target that counts as on track. */
  onTrackAt?: number;
  /** Colour of the rings. */
  color?: string;
  formatValue?: (value: number) => string;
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
    track: "color-mix(in srgb, var(--foreground) 5%, transparent)",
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
    track: "color-mix(in srgb, var(--foreground) 5%, transparent)",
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

const VIEWS: OrbitView[] = [
  {
    label: "This quarter",
    rings: [
      { label: "Activation", value: 86, target: 100 },
      { label: "Retention", value: 71, target: 80 },
      { label: "Expansion", value: 38, target: 60 },
      { label: "Referrals", value: 214, target: 500 },
      { label: "Reviews", value: 118, target: 150 },
    ],
  },
  {
    label: "Last quarter",
    rings: [
      { label: "Activation", value: 64, target: 100 },
      { label: "Retention", value: 66, target: 80 },
      { label: "Expansion", value: 47, target: 60 },
      { label: "Referrals", value: 142, target: 500 },
      { label: "Reviews", value: 61, target: 150 },
    ],
  },
];

const FORMAT = (n: number) => Math.round(n).toLocaleString("en-US");

const SIZE = 264;
const CENTRE = SIZE / 2;
const OUTER = 122;
const STEP = 19;
const THICK = 8;
/** Every satellite's lap divides into eight seconds, so they all meet up again. */
const LAPS = [8000, 4000, 8000, 4000, 8000, 4000];

const share = (r: OrbitRing) => Math.min(1, r.value / Math.max(1, r.target));

export function OrbitRadialChart({
  theme: themeProp,
  title = "Quarter goals",
  subtitle = "Each ring closes when its goal is met.",
  views = VIEWS,
  defaultView = 0,
  onTrackAt = 0.7,
  color,
  formatValue = FORMAT,
  className,
  style,
  ...props
}: OrbitRadialChartProps) {
  const theme = useMode(themeProp);
  const pal = PALETTES[theme];
  const accent = color ?? pal.accent;
  const reduce = useReducedMotion();
  const boxRef = React.useRef<HTMLDivElement>(null);
  const satelliteRefs = React.useRef<(SVGGElement | null)[]>([]);
  const [view, setView] = React.useState(defaultView);
  const [active, setActive] = React.useState<number | null>(null);
  const [seen, setSeen] = React.useState(false);
  const rings = (views[view] ?? views[0])?.rings ?? [];
  const count = rings.length;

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

  // The satellites turn on their own animations, so nothing re-renders while they go round.
  React.useEffect(() => {
    if (reduce) return;
    const runs = satelliteRefs.current.slice(0, count).map((el, i) =>
      el?.animate(
        [{ transform: "rotate(0deg)" }, { transform: "rotate(360deg)" }],
        {
          duration: LAPS[i % LAPS.length],
          iterations: Infinity,
          direction: i % 2 ? "reverse" : "normal",
        },
      ),
    );
    return () => runs.forEach((run) => run?.cancel());
  }, [reduce, count]);

  const overall = rings.reduce((n, r) => n + share(r), 0) / Math.max(1, count);
  const onTrack = rings.filter((r) => share(r) >= onTrackAt).length;
  const ring = active === null ? null : rings[active];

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
          <Stat
            value={`${Math.round(overall * 100)}%`}
            label="Overall"
            pal={pal}
          />
          <Stat value={String(onTrack)} label="On track" pal={pal} />
          <Stat value={String(count - onTrack)} label="Behind" pal={pal} />
        </div>
      </div>

      {!count ? (
        <p className="py-16 text-center text-sm" style={{ color: pal.sub }}>
          No data available.
        </p>
      ) : (
        <div
          ref={boxRef}
          className="mt-5 flex flex-col items-center gap-6 sm:flex-row sm:gap-10"
          onPointerLeave={() => setActive(null)}
        >
          <div
            className="relative shrink-0"
            style={{ width: SIZE, height: SIZE }}
          >
            <svg
              viewBox={`0 0 ${SIZE} ${SIZE}`}
              width={SIZE}
              height={SIZE}
              role="img"
              aria-label={rings
                .map((r) => `${r.label} ${Math.round(share(r) * 100)}%`)
                .join(", ")}
            >
              {rings.map((r, i) => {
                const radius = OUTER - i * STEP;
                const on = active === i;
                const dim = active !== null && !on;
                return (
                  <g key={r.label}>
                    <circle
                      cx={CENTRE}
                      cy={CENTRE}
                      r={radius}
                      fill="none"
                      stroke={pal.track}
                      strokeWidth={THICK}
                    />
                    <circle
                      cx={CENTRE}
                      cy={CENTRE}
                      r={radius}
                      fill="none"
                      stroke={accent}
                      strokeWidth={THICK}
                      strokeLinecap="round"
                      pathLength={100}
                      strokeDasharray={`${seen ? share(r) * 100 : 0} 100`}
                      transform={`rotate(-90 ${CENTRE} ${CENTRE})`}
                      className="motion-safe:transition-[stroke-dasharray,opacity] motion-safe:duration-700"
                      style={{
                        opacity: dim ? 0.3 : 1 - i * 0.12,
                        transitionTimingFunction:
                          "cubic-bezier(0.22, 1, 0.36, 1)",
                      }}
                    />
                    <g
                      ref={(el) => {
                        satelliteRefs.current[i] = el;
                      }}
                      style={{
                        transformBox: "view-box",
                        transformOrigin: "50% 50%",
                      }}
                    >
                      <circle
                        cx={CENTRE}
                        cy={CENTRE - radius}
                        r="2"
                        fill={pal.text}
                        opacity={dim ? 0.3 : 0.9}
                      />
                    </g>
                    {/* A wider invisible ring, so the thin one is easy to point at. */}
                    <circle
                      cx={CENTRE}
                      cy={CENTRE}
                      r={radius}
                      fill="none"
                      stroke="transparent"
                      strokeWidth={STEP}
                      pointerEvents="stroke"
                      onPointerEnter={() => setActive(i)}
                    />
                  </g>
                );
              })}
            </svg>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center"
            >
              <p className="m-0 text-[22px] leading-none font-[510] tracking-[-0.022em] tabular-nums">
                {Math.round((ring ? share(ring) : overall) * 100)}%
              </p>
              <p
                className="m-0 mt-1 text-[11px] tracking-[-0.011em]"
                style={{ color: pal.sub }}
              >
                {ring?.label ?? "Overall"}
              </p>
            </div>
          </div>

          <ul className="m-0 flex w-full min-w-0 flex-1 list-none flex-col gap-0.5 p-0">
            {rings.map((r, i) => {
              const on = active === i;
              return (
                <li key={r.label}>
                  <button
                    type="button"
                    onPointerEnter={() => setActive(i)}
                    onFocus={() => setActive(i)}
                    onBlur={() => setActive(null)}
                    className="flex h-10 w-full cursor-pointer items-center gap-3 rounded-lg px-2.5 text-left outline-none transition-colors focus-visible:ring-2"
                    style={{ background: on ? pal.chip : "transparent" }}
                  >
                    <span
                      className="size-2 shrink-0 rounded-full"
                      style={{ background: accent, opacity: 1 - i * 0.12 }}
                    />
                    <span
                      className="min-w-0 flex-1 truncate text-[13px] font-[510] tracking-[-0.011em]"
                      style={{ color: on ? pal.text : pal.soft }}
                    >
                      {r.label}
                    </span>
                    <span
                      className="text-[12px] tabular-nums"
                      style={{ color: pal.sub }}
                    >
                      {formatValue(r.value)} of {formatValue(r.target)}
                    </span>
                    <span className="w-9 text-right text-[13px] font-[510] tabular-nums">
                      {Math.round(share(r) * 100)}%
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <Pills
          label="View"
          options={views.map((v) => v.label)}
          value={view}
          onChange={setView}
          pal={pal}
        />
        <span className="text-[12px]" style={{ color: pal.sub }}>
          On track at {Math.round(onTrackAt * 100)}% of target
        </span>
      </div>
    </section>
  );
}
