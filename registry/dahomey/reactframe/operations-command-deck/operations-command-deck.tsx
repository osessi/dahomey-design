"use client";

/**
 * Operations Command Deck, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";

export type AlertLevel = "warning" | "critical";

export interface DeckStat {
  label: string;
  value: string;
  change: string;
  /** Whether the change is a good thing. */
  better: boolean;
  trend: number[];
}

export interface DeckAlert {
  id: string;
  level: AlertLevel;
  text: string;
  /** Short time, e.g. "4m ago". */
  when: string;
}

export interface DeckBot {
  id: string;
  name: string;
  task: string;
  /** How busy it is, from 0 to 100. */
  load: number;
}

export interface DeckRange {
  id: string;
  label: string;
  /** Axis labels, spread evenly. */
  ticks: string[];
  series: number[];
}

export interface OperationsCommandDeckProps extends Omit<
  React.ComponentPropsWithoutRef<"section">,
  "title"
> {
  theme?: "dark" | "light";
  title?: string;
  stats?: DeckStat[];
  ranges?: DeckRange[];
  alerts?: DeckAlert[];
  bots?: DeckBot[];
  /** Written to the feed one at a time, then repeated. */
  feed?: string[];
  /** Milliseconds between feed lines. */
  feedMs?: number;
  onPauseChange?: (paused: boolean) => void;
  onAcknowledge?: (alert: DeckAlert) => void;
}

const FONT =
  '"Inter Variable", Inter, "SF Pro Display", -apple-system, BlinkMacSystemFont, sans-serif';
const ACCENT = "var(--brand-2)";
const GREEN = "var(--brand-3)";
const ORANGE = "var(--primary)";
const RED = "var(--destructive)";
const RING = "outline-none focus-visible:ring-2 focus-visible:ring-brand-2";
const CHART_H = 196;
const FEED_ROWS = 6;
const FEED_ROW = 30;
const ALERT_ROW = 56;

const PALETTES = {
  dark: {
    bg: "var(--background)",
    cell: "var(--background)",
    border: "color-mix(in srgb, var(--foreground) 8%, transparent)",
    grid: "color-mix(in srgb, var(--foreground) 5%, transparent)",
    track: "color-mix(in srgb, var(--foreground) 10%, transparent)",
    text: "var(--foreground)",
    soft: "var(--foreground)",
    sub: "var(--muted-foreground)",
    faint: "var(--muted-foreground)",
    chip: "color-mix(in srgb, var(--foreground) 5%, transparent)",
    fill: 0.2,
    btn: "var(--foreground)",
    btnText: "var(--background)",
  },
  light: {
    bg: "var(--surface-1)",
    cell: "var(--surface-1)",
    border: "color-mix(in srgb, var(--foreground) 8%, transparent)",
    grid: "color-mix(in srgb, var(--foreground) 6%, transparent)",
    track: "color-mix(in srgb, var(--foreground) 10%, transparent)",
    text: "var(--foreground)",
    soft: "var(--foreground)",
    sub: "var(--muted-foreground)",
    faint: "var(--muted-foreground)",
    chip: "color-mix(in srgb, var(--foreground) 4%, transparent)",
    fill: 0.14,
    btn: "var(--foreground)",
    btnText: "var(--background)",
  },
};

const DEFAULT_STATS: DeckStat[] = [
  {
    label: "Bots active",
    value: "14",
    change: "+2",
    better: true,
    trend: [9, 10, 10, 12, 11, 13, 14],
  },
  {
    label: "Runs today",
    value: "1,284",
    change: "+9%",
    better: true,
    trend: [62, 70, 66, 78, 84, 80, 92],
  },
  {
    label: "Success rate",
    value: "97.4%",
    change: "-0.3",
    better: false,
    trend: [98, 98, 97, 98, 97, 98, 97],
  },
  {
    label: "Spent today",
    value: "$42.18",
    change: "+6%",
    better: false,
    trend: [20, 24, 26, 30, 33, 38, 42],
  },
];

const DEFAULT_RANGES: DeckRange[] = [
  {
    id: "6h",
    label: "6 hours",
    ticks: ["09:00", "11:00", "13:00", "15:00"],
    series: [62, 74, 70, 88, 96, 90, 112, 124, 118, 132, 126, 144],
  },
  {
    id: "24h",
    label: "24 hours",
    ticks: ["00:00", "08:00", "16:00", "Now"],
    series: [18, 14, 12, 22, 48, 86, 110, 124, 96, 118, 132, 88],
  },
  {
    id: "7d",
    label: "7 days",
    ticks: ["Mon", "Wed", "Fri", "Sun"],
    series: [92, 104, 98, 112, 120, 116, 128, 124, 134, 90, 64, 72],
  },
];

const DEFAULT_ALERTS: DeckAlert[] = [
  {
    id: "rate",
    level: "critical",
    text: "Payments API is rate limiting Tally",
    when: "4m ago",
  },
  {
    id: "budget",
    level: "warning",
    text: "Scout has used 82% of today's budget",
    when: "18m ago",
  },
  {
    id: "stuck",
    level: "warning",
    text: "Patch has been waiting on staging for 40 minutes",
    when: "41m ago",
  },
];

const DEFAULT_BOTS: DeckBot[] = [
  { id: "sift", name: "Sift", task: "Sorting refund tickets", load: 86 },
  { id: "scout", name: "Scout", task: "Reading support logs", load: 72 },
  { id: "relay", name: "Relay", task: "Syncing the warehouse", load: 54 },
  { id: "aria", name: "Aria", task: "Drafting release notes", load: 38 },
  { id: "tally", name: "Tally", task: "Matching invoices", load: 24 },
];

const DEFAULT_FEED = [
  "Sift closed ticket 8841",
  "Relay synced 214 products",
  "Aria saved a draft",
  "Tally matched invoice 2041",
  "Scout read 40 tickets",
  "Sift replied to a customer",
  "Relay updated stock levels",
  "Tally flagged invoice 2044",
];

const round = (n: number) => Math.round(n * 10) / 10;

function curve(points: [number, number][]) {
  return points
    .map(([x, y], i) => {
      if (!i) return `M${x} ${y}`;
      const [px, py] = points[i - 1];
      const mid = round((px + x) / 2);
      return `C${mid} ${py} ${mid} ${y} ${x} ${y}`;
    })
    .join(" ");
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

/** Drawn as SVG, because a tiny border-radius circle turns lumpy on 1x screens. */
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

function Trend({ values, color }: { values: number[]; color: string }) {
  const w = 60;
  const h = 22;
  const max = Math.max(...values);
  const min = Math.min(...values);
  const span = max - min || 1;
  const points = values
    .map(
      (v, i) =>
        `${round((i / (values.length - 1)) * (w - 2) + 1)},${round(h - 3 - ((v - min) / span) * (h - 6))}`,
    )
    .join(" ");
  return (
    <svg
      aria-hidden="true"
      width={w}
      height={h}
      viewBox={`0 0 ${w} ${h}`}
      className="block shrink-0"
    >
      <polyline
        points={points}
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function OperationsCommandDeck({
  theme: themeProp,
  title = "Operations",
  stats = DEFAULT_STATS,
  ranges = DEFAULT_RANGES,
  alerts = DEFAULT_ALERTS,
  bots = DEFAULT_BOTS,
  feed = DEFAULT_FEED,
  feedMs = 1300,
  onPauseChange,
  onAcknowledge,
  className,
  style,
  ...rest
}: OperationsCommandDeckProps) {
  const theme = useMode(themeProp);
  const c = PALETTES[theme];
  const reduce = useReducedMotion();
  const rootRef = React.useRef<HTMLElement>(null);
  const [visible, setVisible] = React.useState(false);
  const [range, setRange] = React.useState(ranges[0]?.id ?? "");
  const [hover, setHover] = React.useState<number | null>(null);
  const [acked, setAcked] = React.useState<string[]>([]);
  const [paused, setPaused] = React.useState(false);
  const [armed, setArmed] = React.useState(false);
  const [lines, setLines] = React.useState(() =>
    feed.slice(0, FEED_ROWS).map((text, i) => ({ key: i, text })),
  );
  const [chartRef, width] = useWidth<HTMLDivElement>(620);
  const nextLine = React.useRef(FEED_ROWS);
  const armTimer = React.useRef(0);
  const uid = React.useId();

  const current = ranges.find((r) => r.id === range) ?? ranges[0];
  const series = current?.series ?? [];
  const open = alerts.filter((a) => !acked.includes(a.id));

  React.useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { threshold: 0.1 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  React.useEffect(() => () => window.clearTimeout(armTimer.current), []);

  // New lines only arrive while the block can be seen and the bots are running.
  React.useEffect(() => {
    if (!visible || paused || reduce || !feed.length) return;
    const id = window.setInterval(() => {
      const i = nextLine.current;
      nextLine.current += 1;
      setLines((prev) =>
        [{ key: i, text: feed[i % feed.length] }, ...prev].slice(
          0,
          FEED_ROWS + 1,
        ),
      );
    }, feedMs);
    return () => window.clearInterval(id);
  }, [feed, feedMs, paused, reduce, visible]);

  const pressPause = () => {
    if (paused) {
      setPaused(false);
      onPauseChange?.(false);
      return;
    }
    if (!armed) {
      setArmed(true);
      armTimer.current = window.setTimeout(() => setArmed(false), 3000);
      return;
    }
    window.clearTimeout(armTimer.current);
    setArmed(false);
    setPaused(true);
    onPauseChange?.(true);
  };

  const acknowledge = (alert: DeckAlert) => {
    setAcked((prev) => [...prev, alert.id]);
    onAcknowledge?.(alert);
  };

  // The chart, drawn at its measured width like every chart in this family.
  const left = 34;
  const top = 8;
  const base = CHART_H - 22;
  const peak = Math.max(...series, 1) * 1.1;
  const x = (i: number) =>
    round(left + (i / Math.max(series.length - 1, 1)) * (width - left - 6));
  const y = (v: number) => round(base - (v / peak) * (base - top));
  const points = series.map((v, i) => [x(i), y(v)] as [number, number]);
  const line = curve(points);
  const area = `${line} L${x(series.length - 1)} ${base} L${x(0)} ${base} Z`;
  const gridLines = [0, 0.5, 1].map((p) => Math.round(peak * p));

  const pick = (clientX: number, el: HTMLElement) => {
    const box = el.getBoundingClientRect();
    const ratio = (clientX - box.left - left) / (box.width - left - 6);
    return Math.max(
      0,
      Math.min(series.length - 1, Math.round(ratio * (series.length - 1))),
    );
  };

  const cellHead =
    "m-0 text-[13px] leading-[20px] font-[510] tracking-[-0.011em]";

  return (
    <section
      ref={rootRef}
      aria-label={title}
      className={`@container w-full ${className ?? ""}`}
      style={{ background: c.bg, color: c.text, fontFamily: FONT, ...style }}
      {...rest}
    >
      <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 px-5 py-5 @3xl:px-6">
        <div className="min-w-0">
          <h2 className="m-0 text-[24px] leading-[30px] font-[590] tracking-[-0.018em]">
            {title}
          </h2>
          <p
            aria-live="polite"
            className="m-0 mt-0.5 flex items-center gap-2 text-[13px] leading-[20px] tracking-[-0.011em]"
            style={{ color: c.sub }}
          >
            <Dot size={8} color={paused || open.length ? ORANGE : GREEN} />
            {paused
              ? "All bots are paused"
              : open.length
                ? `${open.length} need attention`
                : "Everything is running"}
          </p>
        </div>
        <button
          type="button"
          data-pause=""
          aria-pressed={paused}
          onClick={pressPause}
          className={`h-9 shrink-0 cursor-pointer rounded-full border-0 text-[13px] leading-[20px] font-[510] tracking-[-0.011em] ${RING}`}
          style={{
            width: 136,
            background: paused ? c.btn : armed ? RED : c.chip,
            color: paused ? c.btnText : armed ? "var(--surface-1)" : c.soft,
          }}
        >
          {paused
            ? "Resume all"
            : armed
              ? "Press to confirm"
              : "Pause all bots"}
        </button>
      </header>

      {/* Hairline cells, drawn by a gap over the border colour. */}
      <div
        className="grid gap-px border-y"
        style={{ background: c.border, borderColor: c.border }}
      >
        <div className="grid grid-cols-2 gap-px @3xl:grid-cols-4">
          {stats.map((s) => (
            <div
              key={s.label}
              className="flex min-w-0 items-end justify-between gap-2 p-4 @3xl:px-6"
              style={{ background: c.cell }}
            >
              <div className="min-w-0">
                <p
                  className="m-0 truncate text-[12px] leading-[16px] tracking-[-0.005em]"
                  style={{ color: c.faint }}
                >
                  {s.label}
                </p>
                <p className="m-0 mt-1 text-[22px] leading-[28px] font-[510] tracking-[-0.022em] tabular-nums">
                  {paused && s.label === "Bots active" ? "0" : s.value}
                </p>
                <p
                  className="m-0 text-[12px] leading-[16px] tracking-[-0.005em] tabular-nums"
                  style={{ color: s.better ? GREEN : ORANGE }}
                >
                  {s.change.replace("-", "−")}
                </p>
              </div>
              <span className="hidden @3xl:block">
                <Trend values={s.trend} color={c.sub} />
              </span>
            </div>
          ))}
        </div>

        <div className="grid gap-px @3xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          <div className="min-w-0 p-4 @3xl:px-6" style={{ background: c.cell }}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className={cellHead}>
                Runs{" "}
                <span
                  className="font-normal tabular-nums"
                  style={{ color: c.sub }}
                >
                  {hover === null
                    ? `${series[series.length - 1] ?? 0} now`
                    : `${series[hover]} at this point`}
                </span>
              </p>
              <div role="group" aria-label="Range" className="flex gap-1">
                {ranges.map((r) => {
                  const on = r.id === range;
                  return (
                    <button
                      key={r.id}
                      type="button"
                      data-range={r.id}
                      aria-pressed={on}
                      onClick={() => {
                        setRange(r.id);
                        setHover(null);
                      }}
                      className={`h-7 cursor-pointer rounded-full border-0 px-2.5 text-[12.5px] leading-[18px] font-[510] tracking-[-0.008em] motion-safe:transition-colors motion-safe:duration-150 ${RING}`}
                      style={{
                        background: on ? c.chip : "transparent",
                        color: on ? c.text : c.sub,
                      }}
                    >
                      {r.label}
                    </button>
                  );
                })}
              </div>
            </div>
            <div
              ref={chartRef}
              role="img"
              aria-label={`Runs over ${current?.label}, latest ${series[series.length - 1]}.`}
              className="mt-2 w-full touch-pan-y"
              style={{ height: CHART_H }}
              onPointerMove={(e) => setHover(pick(e.clientX, e.currentTarget))}
              onPointerLeave={() => setHover(null)}
            >
              <svg
                aria-hidden="true"
                width={width}
                height={CHART_H}
                className="block"
              >
                <defs>
                  <linearGradient id={uid} x1="0" x2="0" y1="0" y2="1">
                    <stop stopColor={ACCENT} stopOpacity={c.fill} />
                    <stop offset="1" stopColor={ACCENT} stopOpacity={c.fill} />
                  </linearGradient>
                </defs>
                {gridLines.map((g) => (
                  <g key={g}>
                    <line
                      x1={left}
                      x2={width - 6}
                      y1={y(g)}
                      y2={y(g)}
                      stroke={c.grid}
                    />
                    <text
                      x={0}
                      y={y(g) + 4}
                      fontSize="11"
                      fill={c.faint}
                      style={{ fontVariantNumeric: "tabular-nums" }}
                    >
                      {g}
                    </text>
                  </g>
                ))}
                <path d={area} fill={`url(#${uid})`} />
                <path d={line} fill="none" stroke={ACCENT} strokeWidth="1.75" />
                {hover !== null && (
                  <>
                    <line
                      x1={x(hover)}
                      x2={x(hover)}
                      y1={top}
                      y2={base}
                      stroke={c.faint}
                    />
                    <circle
                      cx={x(hover)}
                      cy={y(series[hover])}
                      r="4"
                      fill={ACCENT}
                      stroke={c.cell}
                      strokeWidth="2"
                    />
                  </>
                )}
                {current?.ticks.map((t, i) => (
                  <text
                    key={t}
                    x={round(
                      left +
                        (i / Math.max(current.ticks.length - 1, 1)) *
                          (width - left - 6),
                    )}
                    y={CHART_H - 4}
                    fontSize="11"
                    textAnchor={
                      i === 0
                        ? "start"
                        : i === current.ticks.length - 1
                          ? "end"
                          : "middle"
                    }
                    fill={c.faint}
                  >
                    {t}
                  </text>
                ))}
              </svg>
            </div>
          </div>

          <div className="min-w-0 p-4 @3xl:px-5" style={{ background: c.cell }}>
            <p className={cellHead}>
              Alerts{" "}
              <span
                className="font-normal tabular-nums"
                style={{ color: c.sub }}
              >
                {open.length}
              </span>
            </p>
            {/* Rows close up when one is cleared, inside a fixed space. */}
            <ul
              className="relative m-0 mt-2 list-none p-0"
              style={{ height: alerts.length * ALERT_ROW }}
            >
              {alerts.map((alert) => {
                const at = open.indexOf(alert);
                const gone = at < 0;
                return (
                  <li
                    key={alert.id}
                    aria-hidden={gone}
                    inert={gone}
                    className="flex items-center gap-2.5 motion-safe:transition-[transform,opacity] motion-safe:duration-200"
                    style={{
                      position: "absolute",
                      top: 0,
                      left: 0,
                      right: 0,
                      height: ALERT_ROW,
                      opacity: gone ? 0 : 1,
                      visibility: gone ? "hidden" : "visible",
                      transform: `translateY(${Math.max(at, 0) * ALERT_ROW}px)`,
                    }}
                  >
                    <Dot
                      size={8}
                      color={alert.level === "critical" ? RED : ORANGE}
                    />
                    <span className="min-w-0 flex-1">
                      <span
                        className="line-clamp-2 text-[13px] leading-[18px] tracking-[-0.011em]"
                        style={{ color: c.soft }}
                      >
                        {alert.text}
                      </span>
                      <span
                        className="block text-[12px] leading-[16px] tracking-[-0.005em] tabular-nums"
                        style={{ color: c.faint }}
                      >
                        {alert.when}
                      </span>
                    </span>
                    <button
                      type="button"
                      data-ack={alert.id}
                      aria-label={`Clear: ${alert.text}`}
                      onClick={() => acknowledge(alert)}
                      className={`h-7 shrink-0 cursor-pointer rounded-full border-0 px-2.5 text-[12.5px] leading-[18px] font-[510] tracking-[-0.008em] ${RING}`}
                      style={{ background: c.chip, color: c.soft }}
                    >
                      Clear
                    </button>
                  </li>
                );
              })}
              {!open.length && (
                <li
                  className="flex h-full items-center justify-center gap-2 text-[13px] leading-[20px] tracking-[-0.011em]"
                  style={{ color: c.sub }}
                >
                  <Dot size={8} color={GREEN} />
                  All clear
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="grid gap-px @3xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          <div className="min-w-0 p-4 @3xl:px-6" style={{ background: c.cell }}>
            <p className={cellHead}>Fleet</p>
            <ul className="m-0 mt-1 list-none p-0">
              {bots.map((bot) => (
                <li
                  key={bot.id}
                  className="flex items-center gap-3"
                  style={{ height: (FEED_ROWS * FEED_ROW) / bots.length }}
                >
                  <Dot size={8} color={paused ? ORANGE : GREEN} />
                  <span
                    className="shrink-0 text-[13px] leading-[20px] font-[510] tracking-[-0.011em]"
                    style={{ width: 52 }}
                  >
                    {bot.name}
                  </span>
                  <span
                    className="min-w-0 flex-1 truncate text-[13px] leading-[20px] tracking-[-0.011em]"
                    style={{ color: c.sub }}
                  >
                    {paused ? "Paused" : bot.task}
                  </span>
                  <svg
                    aria-hidden="true"
                    width="72"
                    height="4"
                    viewBox="0 0 72 4"
                    className="block shrink-0"
                  >
                    <rect width="72" height="4" rx="2" fill={c.track} />
                    <rect
                      width={paused ? 0 : Math.round((bot.load / 100) * 72)}
                      height="4"
                      rx="2"
                      fill={bot.load > 80 ? ORANGE : ACCENT}
                      className="motion-safe:transition-[width] motion-safe:duration-300"
                    />
                  </svg>
                </li>
              ))}
            </ul>
          </div>
          <div className="min-w-0 p-4 @3xl:px-5" style={{ background: c.cell }}>
            <p className={cellHead}>Live activity</p>
            <ol
              aria-label="Live activity"
              className="relative m-0 mt-1 list-none overflow-hidden p-0"
              style={{ height: FEED_ROWS * FEED_ROW }}
            >
              {lines.map((line, i) => (
                <li
                  key={line.key}
                  className="flex items-center truncate text-[13px] leading-[20px] tracking-[-0.011em] motion-safe:transition-[transform,opacity] motion-safe:duration-300"
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    right: 0,
                    height: FEED_ROW,
                    color: i === 0 ? c.soft : c.sub,
                    opacity: i >= FEED_ROWS ? 0 : 1,
                    transform: `translateY(${i * FEED_ROW}px)`,
                  }}
                >
                  {line.text}
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
