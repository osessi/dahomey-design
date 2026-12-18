"use client";

/**
 * Volume Tier Graph, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export type TierGraphTheme = "dark" | "light";
export type TierMode = "graduated" | "volume";

export interface PriceTier {
  /** Last unit in this tier; the final tier can leave it out. */
  upTo?: number;
  /** Price per unit in this tier. */
  price: number;
}

export interface VolumeTierGraphProps extends Omit<
  React.ComponentPropsWithoutRef<"div">,
  "title"
> {
  theme?: TierGraphTheme;
  title?: string;
  subtitle?: string;
  tiers?: PriceTier[];
  /** Range of the slider. */
  min?: number;
  max?: number;
  defaultUnits?: number;
  /** "graduated" charges each tier at its own rate; "volume" charges every unit at the tier reached. */
  mode?: TierMode;
  /** Show the Graduated / Volume switch. */
  showModeSwitch?: boolean;
  unit?: string;
  currency?: string;
  /** Height of the graph, in px. */
  height?: number;
}

const PALETTES = {
  dark: {
    card: "var(--surface-1)",
    border: "color-mix(in srgb, var(--foreground) 9%, transparent)",
    text: "var(--foreground)",
    sub: "color-mix(in srgb, var(--foreground) 55%, transparent)",
    faint: "color-mix(in srgb, var(--foreground) 36%, transparent)",
    grid: "color-mix(in srgb, var(--foreground) 7%, transparent)",
    chip: "color-mix(in srgb, var(--foreground) 6%, transparent)",
    line: "var(--brand-3)",
    tiers: ["var(--brand-3)", "var(--primary)", "var(--brand-2)", "var(--muted-foreground)"],
    handle: "var(--foreground)",
  },
  light: {
    card: "var(--surface-1)",
    border: "color-mix(in srgb, var(--foreground) 9%, transparent)",
    text: "var(--foreground)",
    sub: "color-mix(in srgb, var(--foreground) 58%, transparent)",
    faint: "color-mix(in srgb, var(--foreground) 40%, transparent)",
    grid: "color-mix(in srgb, var(--foreground) 8%, transparent)",
    chip: "color-mix(in srgb, var(--foreground) 5%, transparent)",
    line: "var(--brand-3)",
    tiers: ["var(--brand-3)", "var(--primary)", "var(--brand-2)", "var(--muted-foreground)"],
    handle: "var(--foreground)",
  },
};

const DEFAULT_TIERS: PriceTier[] = [
  { upTo: 1000, price: 0.1 },
  { upTo: 10000, price: 0.06 },
  { upTo: 100000, price: 0.03 },
  { price: 0.012 },
];

function useWidth(ref: React.RefObject<HTMLElement | null>) {
  const [width, setWidth] = React.useState(0);
  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) =>
      setWidth(entry.contentRect.width),
    );
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return width;
}

const short = (v: number) =>
  v >= 1e6
    ? `${+(v / 1e6).toFixed(1)}M`
    : v >= 1e3
      ? `${+(v / 1e3).toFixed(v >= 1e4 ? 0 : 1)}K`
      : String(Math.round(v));
const niceRound = (v: number) => {
  if (v < 100) return Math.round(v);
  const mag = Math.pow(10, Math.floor(Math.log10(v)) - 1);
  return Math.round(v / mag) * mag;
};

const M = { top: 16, right: 14, bottom: 26, left: 52 };

export function VolumeTierGraph({
  theme: themeProp,
  title = "The more you send, the less you pay",
  subtitle = "Drag the marker along the curve",
  tiers = DEFAULT_TIERS,
  min = 100,
  max = 1000000,
  defaultUnits = 25000,
  mode: initialMode = "graduated",
  showModeSwitch = true,
  unit = "emails",
  currency = "$",
  height = 220,
  className,
  style,
  ...props
}: VolumeTierGraphProps) {
  const theme = useMode(themeProp);
  const pal = PALETTES[theme];
  const plotRef = React.useRef<HTMLDivElement>(null);
  const width = useWidth(plotRef);
  const [units, setUnits] = React.useState(defaultUnits);
  const [mode, setMode] = React.useState(initialMode);
  const dragging = React.useRef(false);

  const plotW = Math.max(0, width - M.left - M.right);
  const logMin = Math.log(min);
  const logMax = Math.log(max);
  const xAt = (u: number) =>
    M.left +
    ((Math.log(Math.max(min, u)) - logMin) / (logMax - logMin)) * plotW;
  const unitsAt = (x: number) =>
    niceRound(
      Math.exp(
        logMin +
          Math.max(0, Math.min(1, (x - M.left) / Math.max(1, plotW))) *
            (logMax - logMin),
      ),
    );
  const top = Math.max(...tiers.map((t) => t.price));
  const yAt = (p: number) => M.top + height - (p / (top * 1.15)) * height;

  // Each tier's span of units, and what the current quantity costs in it.
  const spans = tiers.map((t, i) => ({
    ...t,
    i,
    from: i === 0 ? 0 : (tiers[i - 1].upTo ?? 0),
    to: t.upTo ?? Infinity,
  }));
  const reached = spans.find((s) => units <= s.to) ?? spans[spans.length - 1];
  const rows = spans.map((s) => {
    const inTier = Math.max(0, Math.min(units, s.to) - s.from);
    return {
      ...s,
      inTier,
      cost:
        mode === "graduated"
          ? inTier * s.price
          : s === reached
            ? units * s.price
            : 0,
    };
  });
  const total = rows.reduce((a, r) => a + r.cost, 0);
  const avg = units ? total / units : 0;
  const money = (v: number) =>
    `${currency}${v.toLocaleString("en-US", { minimumFractionDigits: v < 100 ? 2 : 0, maximumFractionDigits: v < 100 ? 2 : 0 })}`;
  const rate = (v: number) => `${currency}${v.toFixed(v < 0.1 ? 3 : 2)}`;

  const pick = (clientX: number) => {
    const r = plotRef.current?.getBoundingClientRect();
    if (r) setUnits(Math.max(min, Math.min(max, unitsAt(clientX - r.left))));
  };
  const onKey = (e: React.KeyboardEvent) => {
    const dir =
      e.key === "ArrowRight" || e.key === "ArrowUp"
        ? 1
        : e.key === "ArrowLeft" || e.key === "ArrowDown"
          ? -1
          : 0;
    if (e.key === "Home") setUnits(min);
    else if (e.key === "End") setUnits(max);
    else if (dir)
      setUnits((u) =>
        Math.max(
          min,
          Math.min(max, niceRound(u * (dir > 0 ? 1.12 : 1 / 1.12))),
        ),
      );
    else return;
    e.preventDefault();
  };

  const hx = xAt(units);
  const ticks = [100, 1000, 10000, 100000, 1000000].filter(
    (t) => t >= min && t <= max,
  );
  const yTicks = [...new Set(tiers.map((t) => t.price))];

  return (
    <div
      className={cn(
        "w-full overflow-hidden rounded-xl p-5 sm:p-7",
        className,
      )}
      style={{
        background: pal.card,
        border: `1px solid ${pal.border}`,
        color: pal.text,
        fontFamily: "var(--font-sans)",
        ...style,
      }}
      {...props}
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="m-0 text-[17px] font-semibold tracking-[-0.01em]">
            {title}
          </p>
          <p className="m-0 mt-1 text-[13px]" style={{ color: pal.sub }}>
            {subtitle}
          </p>
        </div>
        {showModeSwitch && (
          <div
            role="radiogroup"
            aria-label="Pricing model"
            className="flex rounded-full p-0.5 text-[11.5px] font-medium"
            style={{ background: pal.chip }}
          >
            {(["graduated", "volume"] as const).map((m) => (
              <button
                key={m}
                type="button"
                role="radio"
                aria-checked={mode === m}
                onClick={() => setMode(m)}
                className="cursor-pointer rounded-full px-2.5 py-1 capitalize transition-colors"
                style={{
                  background: mode === m ? pal.card : "transparent",
                  color: mode === m ? pal.text : pal.sub,
                  boxShadow: mode === m ? "0 1px 2px color-mix(in srgb, var(--foreground) 20%, transparent)" : "none",
                }}
              >
                {m}
              </button>
            ))}
          </div>
        )}
      </div>

      <dl className="m-0 mt-4 grid grid-cols-3 gap-3">
        {(
          [
            [
              unit.charAt(0).toUpperCase() + unit.slice(1),
              units.toLocaleString("en-US"),
            ],
            ["Per month", money(total)],
            ["Average each", rate(avg)],
          ] as const
        ).map(([k, v]) => (
          <div key={k}>
            <dt className="text-[11.5px]" style={{ color: pal.sub }}>
              {k}
            </dt>
            <dd className="m-0 mt-0.5 text-[21px] leading-tight font-semibold tracking-[-0.02em] tabular-nums">
              {v}
            </dd>
          </div>
        ))}
      </dl>

      <div
        ref={plotRef}
        className="relative mt-3 w-full cursor-ew-resize touch-none select-none"
        style={{ height: height + M.top + M.bottom }}
        onPointerDown={(e) => {
          dragging.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          pick(e.clientX);
        }}
        onPointerMove={(e) => dragging.current && pick(e.clientX)}
        onPointerUp={() => (dragging.current = false)}
        onPointerCancel={() => (dragging.current = false)}
      >
        {width > 0 && (
          <svg
            width={width}
            height={height + M.top + M.bottom}
            className="block"
            aria-hidden="true"
          >
            {yTicks.map((p) => (
              <g key={p}>
                <line
                  x1={M.left}
                  x2={M.left + plotW}
                  y1={yAt(p)}
                  y2={yAt(p)}
                  stroke={pal.grid}
                  strokeDasharray="3 4"
                />
                <text
                  x={M.left - 8}
                  y={yAt(p) + 4}
                  textAnchor="end"
                  fontSize={11}
                  fill={pal.faint}
                  className="tabular-nums"
                >
                  {rate(p)}
                </text>
              </g>
            ))}
            {ticks.map((t) => (
              <text
                key={t}
                x={xAt(t)}
                y={M.top + height + 18}
                textAnchor={t === max ? "end" : t === min ? "start" : "middle"}
                fontSize={11}
                fill={pal.faint}
                className="tabular-nums"
              >
                {short(t)}
              </text>
            ))}
            {spans.map((s, i) => {
              const x0 = xAt(Math.max(s.from, min));
              const x1 = xAt(Math.min(s.to, max));
              if (x1 <= x0) return null;
              const c = pal.tiers[i % pal.tiers.length];
              const on = s === reached;
              const y = yAt(s.price);
              // The filled part runs up to the marker in graduated mode; volume mode fills only the tier reached.
              const fillTo =
                mode === "graduated" ? Math.min(x1, hx) : on ? hx : x0;
              return (
                <g key={i}>
                  <rect
                    x={x0}
                    y={y}
                    width={x1 - x0}
                    height={M.top + height - y}
                    fill={c}
                    fillOpacity={0.06}
                  />
                  {fillTo > x0 && (
                    <rect
                      x={x0}
                      y={y}
                      width={fillTo - x0}
                      height={M.top + height - y}
                      fill={c}
                      fillOpacity={theme === "dark" ? 0.28 : 0.2}
                    />
                  )}
                  <line
                    x1={x0}
                    x2={x1}
                    y1={y}
                    y2={y}
                    stroke={c}
                    strokeWidth={on ? 3 : 2}
                    strokeLinecap="round"
                  />
                  {i > 0 && (
                    <line
                      x1={x0}
                      x2={x0}
                      y1={yAt(spans[i - 1].price)}
                      y2={y}
                      stroke={pal.faint}
                      strokeDasharray="2 3"
                    />
                  )}
                </g>
              );
            })}
            <line
              x1={M.left}
              x2={M.left + plotW}
              y1={M.top + height}
              y2={M.top + height}
              stroke={pal.grid}
            />
            <line
              x1={hx}
              x2={hx}
              y1={M.top}
              y2={M.top + height}
              stroke={pal.handle}
              strokeOpacity={0.5}
              strokeDasharray="3 3"
            />
          </svg>
        )}
        {width > 0 && (
          <button
            type="button"
            role="slider"
            aria-label={`Number of ${unit}`}
            aria-valuemin={min}
            aria-valuemax={max}
            aria-valuenow={units}
            aria-valuetext={`${units.toLocaleString("en-US")} ${unit}, ${money(total)} a month`}
            onKeyDown={onKey}
            className="absolute size-[18px] -translate-1/2 cursor-ew-resize rounded-full outline-none focus-visible:ring-2"
            style={{
              left: hx,
              top: yAt(reached.price),
              background: pal.handle,
              boxShadow: `0 0 0 4px ${pal.card}, var(--foreground) 40%, transparent)`,
            }}
          />
        )}
      </div>

      <ul className="m-0 mt-2 grid list-none grid-cols-2 gap-x-5 gap-y-1.5 p-0 text-[12px] sm:grid-cols-4">
        {rows.map((r, i) => (
          <li
            key={i}
            className="min-w-0"
            style={{ opacity: r.cost > 0 ? 1 : 0.5 }}
          >
            <span
              className="flex items-center gap-1.5"
              style={{ color: pal.sub }}
            >
              <span
                className="size-2 shrink-0 rounded-full"
                style={{ background: pal.tiers[i % pal.tiers.length] }}
              />
              <span className="truncate tabular-nums">
                {Number.isFinite(r.to)
                  ? `to ${short(r.to)}`
                  : `${short(r.from)}+`}{" "}
                · {rate(r.price)}
              </span>
            </span>
            <span className="mt-0.5 block pl-3.5 font-semibold tabular-nums">
              {money(r.cost)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
