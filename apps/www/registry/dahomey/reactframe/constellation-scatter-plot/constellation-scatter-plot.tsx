"use client";

/**
 * Constellation Scatter Plot, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";

export interface StarPoint {
  label: string;
  /** Position on each axis. */
  x: number;
  y: number;
}

export interface Constellation {
  label: string;
  points: StarPoint[];
}

export interface ConstellationScatterPlotProps extends Omit<
  React.ComponentPropsWithoutRef<"section">,
  "title"
> {
  theme?: "dark" | "light";
  title?: string;
  subtitle?: string;
  groups?: Constellation[];
  xLabel?: string;
  yLabel?: string;
  /** Colour of the constellation in focus. */
  color?: string;
  /** Height of the plot, in px. */
  height?: number;
  formatX?: (value: number) => string;
  formatY?: (value: number) => string;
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
    line: "color-mix(in srgb, var(--foreground) 16%, transparent)",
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
    line: "color-mix(in srgb, var(--foreground) 18%, transparent)",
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
        left: Math.max(110, Math.min(width - 110, x)),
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

/** A loose cluster of accounts around a centre, from integer noise so server and client agree. */
function cluster(
  label: string,
  seed: number,
  count: number,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
): Constellation {
  let state = seed;
  const next = () => {
    state = (state * 9301 + 49297) % 233280;
    return state / 233280 - 0.5;
  };
  return {
    label,
    points: Array.from({ length: count }, (_, i) => ({
      label: `${label} account ${i + 1}`,
      x: Math.round(cx + next() * rx * 2),
      y: Math.round(cy + next() * ry * 2),
    })),
  };
}

const GROUPS: Constellation[] = [
  cluster("Scale", 23, 8, 76, 78, 16, 15),
  cluster("Growth", 67, 9, 50, 46, 16, 13),
  cluster("Starter", 11, 9, 22, 20, 15, 11),
  cluster("At risk", 89, 7, 76, 22, 14, 12),
];

const LEFT = 36;
const RIGHT = 12;
const TOP = 12;
const BOTTOM = 24;
/** Twinkles last two or four seconds, so they all line up again every four. */
const TWINKLES = [2000, 4000];

/** The shortest lines that join every star in a group, so a constellation never crosses itself much. */
function links(points: StarPoint[]) {
  if (points.length < 2) return [] as [number, number][];
  const joined = new Set([0]);
  const edges: [number, number][] = [];
  while (joined.size < points.length) {
    let best: [number, number] | null = null;
    let shortest = Infinity;
    for (const a of joined) {
      points.forEach((p, b) => {
        if (joined.has(b)) return;
        const d = Math.hypot(p.x - points[a].x, p.y - points[a].y);
        if (d < shortest) {
          shortest = d;
          best = [a, b];
        }
      });
    }
    if (!best) break;
    edges.push(best);
    joined.add(best[1]);
  }
  return edges;
}

export function ConstellationScatterPlot({
  theme: themeProp,
  title = "Accounts by health",
  subtitle = "Usage against revenue, joined up by segment.",
  groups = GROUPS,
  xLabel = "Usage",
  yLabel = "Revenue",
  color,
  height = 290,
  formatX = (n) => `${Math.round(n)}%`,
  formatY = (n) => `$${Math.round(n)}k`,
  className,
  style,
  ...props
}: ConstellationScatterPlotProps) {
  const theme = useMode(themeProp);
  const pal = PALETTES[theme];
  const accent = color ?? pal.accent;
  const reduce = useReducedMotion();
  const boxRef = React.useRef<HTMLDivElement>(null);
  const width = useWidth(boxRef);
  const starRefs = React.useRef<(SVGCircleElement | null)[]>([]);
  const [picked, setPicked] = React.useState(0);
  const [hover, setHover] = React.useState<{
    group: number;
    star: number;
  } | null>(null);

  const edges = React.useMemo(
    () => groups.map((g) => links(g.points)),
    [groups],
  );
  const all = groups.flatMap((g) => g.points);
  const maxX = Math.max(1, ...all.map((p) => p.x)) * 1.04;
  const maxY = Math.max(1, ...all.map((p) => p.y)) * 1.06;
  const span = width - LEFT - RIGHT;
  const base = height - BOTTOM;
  const x = (v: number) => LEFT + (v / maxX) * span;
  const y = (v: number) => base - (v / maxY) * (base - TOP);
  // Pointing at a star shows its group; otherwise the pill decides. The first pill shows everything.
  const focus = hover ? hover.group : picked - 1;
  const inFocus = focus < 0 ? all : (groups[focus]?.points ?? []);
  const avg = (list: number[]) =>
    list.reduce((n, v) => n + v, 0) / Math.max(1, list.length);
  const star = hover ? groups[hover.group]?.points[hover.star] : null;

  // Stars twinkle on their own animations, so nothing re-renders.
  React.useEffect(() => {
    if (reduce) return;
    const runs = starRefs.current.map((el, i) =>
      el?.animate([{ opacity: 0.08 }, { opacity: 0.34 }, { opacity: 0.08 }], {
        duration: TWINKLES[i % 2],
        delay: -((i * 370) % 2000),
        iterations: Infinity,
      }),
    );
    return () => runs.forEach((run) => run?.cancel());
  }, [reduce, all.length]);

  // Where each group's stars begin in the flat list of twinkling halos.
  const offsets = groups.map((_, i) =>
    groups.slice(0, i).reduce((n, g) => n + g.points.length, 0),
  );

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
            value={String(inFocus.length)}
            label={
              focus < 0 ? "Accounts" : (groups[focus]?.label ?? "Accounts")
            }
            pal={pal}
          />
          <Stat
            value={formatX(avg(inFocus.map((p) => p.x)))}
            label={`Average ${xLabel.toLowerCase()}`}
            pal={pal}
          />
          <Stat
            value={formatY(avg(inFocus.map((p) => p.y)))}
            label={`Average ${yLabel.toLowerCase()}`}
            pal={pal}
          />
        </div>
      </div>

      {!all.length ? (
        <p className="py-16 text-center text-sm" style={{ color: pal.sub }}>
          No data available.
        </p>
      ) : (
        <div
          ref={boxRef}
          className="relative mt-5"
          onPointerLeave={() => setHover(null)}
        >
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="block w-full"
            style={{ height }}
            role="img"
            aria-label={groups
              .map((g) => `${g.label}: ${g.points.length} accounts`)
              .join(", ")}
          >
            {[0, 0.5, 1].map((t) => (
              <g key={t}>
                <line
                  x1={LEFT}
                  x2={width - RIGHT}
                  y1={y(maxY * t)}
                  y2={y(maxY * t)}
                  stroke={pal.grid}
                />
                <text
                  x={LEFT - 8}
                  y={y(maxY * t) + 4}
                  textAnchor="end"
                  fontSize="11"
                  fill={pal.faint}
                >
                  {formatY(maxY * t)}
                </text>
                <text
                  x={x(maxX * t)}
                  y={height - 6}
                  textAnchor={t === 0 ? "start" : t === 1 ? "end" : "middle"}
                  fontSize="11"
                  fill={pal.faint}
                >
                  {formatX(maxX * t)}
                </text>
              </g>
            ))}
            {groups.map((g, gi) => {
              const on = focus === gi;
              const quiet = focus >= 0 && !on;
              const midX = avg(g.points.map((p) => p.x));
              const topY = Math.max(...g.points.map((p) => p.y));
              return (
                <g
                  key={g.label}
                  className="motion-safe:transition-opacity motion-safe:duration-300"
                  style={{ opacity: quiet ? 0.25 : 1 }}
                >
                  {edges[gi].map(([a, b]) => (
                    <line
                      key={`${a}-${b}`}
                      x1={x(g.points[a].x)}
                      y1={y(g.points[a].y)}
                      x2={x(g.points[b].x)}
                      y2={y(g.points[b].y)}
                      stroke={on ? accent : pal.line}
                      strokeWidth={on ? 1.25 : 1}
                      className="motion-safe:transition-[stroke] motion-safe:duration-300"
                    />
                  ))}
                  {g.points.map((p, si) => {
                    const index = offsets[gi] + si;
                    const lit = hover?.group === gi && hover.star === si;
                    return (
                      <g
                        key={p.label}
                        onPointerEnter={() => setHover({ group: gi, star: si })}
                      >
                        <circle
                          cx={x(p.x)}
                          cy={y(p.y)}
                          r="12"
                          fill="transparent"
                        />
                        <circle
                          ref={(el) => {
                            starRefs.current[index] = el;
                          }}
                          cx={x(p.x)}
                          cy={y(p.y)}
                          r="8"
                          fill={on ? accent : pal.soft}
                          opacity="0.18"
                        />
                        <circle
                          cx={x(p.x)}
                          cy={y(p.y)}
                          r={lit ? 4.5 : 3}
                          fill={lit ? pal.text : on ? accent : pal.soft}
                          className="motion-safe:transition-[r] motion-safe:duration-150"
                        />
                      </g>
                    );
                  })}
                  <text
                    x={x(midX)}
                    y={y(topY) - 12}
                    textAnchor="middle"
                    fontSize="12"
                    fontWeight="510"
                    fill={on ? pal.text : pal.sub}
                  >
                    {g.label}
                  </text>
                </g>
              );
            })}
          </svg>

          {star && (
            <Tip x={x(star.x)} y={y(star.y)} width={width} pal={pal}>
              <span className="font-[510]" style={{ color: pal.text }}>
                {star.label}
              </span>{" "}
              {formatX(star.x)}, {formatY(star.y)}
            </Tip>
          )}
        </div>
      )}

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <Pills
          label="Segment"
          options={["All", ...groups.map((g) => g.label)]}
          value={picked}
          onChange={setPicked}
          pal={pal}
        />
        <span className="text-[12px]" style={{ color: pal.sub }}>
          {xLabel} across, {yLabel.toLowerCase()} up
        </span>
      </div>
    </section>
  );
}
