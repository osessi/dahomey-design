"use client";

/**
 * Swimlane Run View, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";

export type RunSpanKind = "work" | "wait" | "error";

export interface RunLane {
  id: string;
  name: string;
}

export interface RunSpan {
  id: string;
  lane: string;
  label: string;
  /** Seconds from the start of the run. */
  start: number;
  end: number;
  kind?: RunSpanKind;
  /** Ids of the spans this one had to wait for. */
  after?: string[];
}

export interface SwimlaneRunViewProps extends Omit<
  React.ComponentPropsWithoutRef<"section">,
  "title"
> {
  theme?: "dark" | "light";
  title?: string;
  subtitle?: string;
  lanes?: RunLane[];
  spans?: RunSpan[];
  /** How long a replay takes, in milliseconds. */
  replayMs?: number;
}

const FONT =
  '"Inter Variable", Inter, "SF Pro Display", -apple-system, BlinkMacSystemFont, sans-serif';
const ACCENT = "var(--brand-2)";
const RED = "var(--destructive)";
const RING = "outline-none focus-visible:ring-2 focus-visible:ring-brand-2";
const AXIS = 26;
const LANE = 46;
const BAR = 30;
const RIGHT = 10;
const TICK = 180;

const PALETTES = {
  dark: {
    card: "var(--background)",
    border: "color-mix(in srgb, var(--foreground) 8%, transparent)",
    grid: "color-mix(in srgb, var(--foreground) 5%, transparent)",
    bar: "color-mix(in srgb, var(--foreground) 5%, transparent)",
    wire: "color-mix(in srgb, var(--foreground) 16%, transparent)",
    text: "var(--foreground)",
    soft: "var(--foreground)",
    sub: "var(--muted-foreground)",
    faint: "var(--muted-foreground)",
    chip: "color-mix(in srgb, var(--foreground) 5%, transparent)",
    waitFill: "color-mix(in srgb, var(--foreground) 10%, transparent)",
  },
  light: {
    card: "var(--surface-1)",
    border: "color-mix(in srgb, var(--foreground) 8%, transparent)",
    grid: "color-mix(in srgb, var(--foreground) 6%, transparent)",
    bar: "color-mix(in srgb, var(--foreground) 4%, transparent)",
    wire: "color-mix(in srgb, var(--foreground) 20%, transparent)",
    text: "var(--foreground)",
    soft: "var(--foreground)",
    sub: "var(--muted-foreground)",
    faint: "var(--muted-foreground)",
    chip: "color-mix(in srgb, var(--foreground) 4%, transparent)",
    waitFill: "color-mix(in srgb, var(--foreground) 10%, transparent)",
  },
};

const DEFAULT_LANES: RunLane[] = [
  { id: "lead", name: "Lead" },
  { id: "research", name: "Research" },
  { id: "writer", name: "Writer" },
  { id: "review", name: "Review" },
];

const DEFAULT_SPANS: RunSpan[] = [
  { id: "plan", lane: "lead", label: "Plan", start: 0, end: 70 },
  {
    id: "merge",
    lane: "lead",
    label: "Merge",
    start: 610,
    end: 700,
    after: ["fix"],
  },
  {
    id: "sources",
    lane: "research",
    label: "Read sources",
    start: 70,
    end: 300,
    after: ["plan"],
  },
  {
    id: "retry",
    lane: "research",
    label: "Retry",
    start: 300,
    end: 350,
    kind: "error",
    after: ["sources"],
  },
  {
    id: "facts",
    lane: "research",
    label: "Check facts",
    start: 350,
    end: 470,
    after: ["retry"],
  },
  {
    id: "idle",
    lane: "writer",
    label: "Waiting",
    start: 70,
    end: 180,
    kind: "wait",
  },
  {
    id: "draft",
    lane: "writer",
    label: "Write draft",
    start: 180,
    end: 460,
    after: ["plan"],
  },
  {
    id: "fix",
    lane: "writer",
    label: "Fix notes",
    start: 540,
    end: 610,
    after: ["check"],
  },
  {
    id: "hold",
    lane: "review",
    label: "Waiting",
    start: 300,
    end: 470,
    kind: "wait",
  },
  {
    id: "check",
    lane: "review",
    label: "Review",
    start: 470,
    end: 540,
    after: ["draft", "facts"],
  },
];

const stamp = (s: number) => {
  const m = Math.floor(s / 60);
  const r = Math.floor(s % 60);
  return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
};

const round = (n: number) => Math.round(n * 10) / 10;

/** Walks back from the last span, always through whatever finished latest. */
function criticalPath(spans: RunSpan[]) {
  const byId = new Map(spans.map((s) => [s.id, s]));
  const path = new Set<string>();
  let at = [...spans].sort((a, b) => b.end - a.end)[0];
  while (at) {
    path.add(at.id);
    const before = (at.after ?? [])
      .map((id) => byId.get(id))
      .filter((s): s is RunSpan => Boolean(s))
      .sort((a, b) => b.end - a.end)[0];
    if (!before) break;
    at = before;
  }
  return path;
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
      <circle cx={r} cy={r} r={r} style={{ fill: color }} />
    </svg>
  );
}

export function SwimlaneRunView({
  theme: themeProp,
  title = "Launch brief run",
  subtitle = "Four bots working side by side.",
  lanes = DEFAULT_LANES,
  spans = DEFAULT_SPANS,
  replayMs = 4000,
  className,
  style,
  ...rest
}: SwimlaneRunViewProps) {
  const theme = useMode(themeProp);
  const c = PALETTES[theme];
  const reduce = useReducedMotion();
  const total = Math.max(...spans.map((s) => s.end), 1);
  const [time, setTime] = React.useState(total);
  const [playing, setPlaying] = React.useState(false);
  const [critical, setCritical] = React.useState(false);
  const [wrapRef, width] = useWidth<HTMLDivElement>(800);
  const raf = React.useRef(0);
  const uid = React.useId();

  const path = React.useMemo(() => criticalPath(spans), [spans]);
  const left = width < 520 ? 64 : 88;
  const height = AXIS + lanes.length * LANE;
  const x = (s: number) => round(left + (s / total) * (width - left - RIGHT));
  const laneY = (id: string) =>
    AXIS + lanes.findIndex((l) => l.id === id) * LANE + (LANE - BAR) / 2;
  const ticks: number[] = [];
  for (let t = 0; t <= total; t += TICK) ticks.push(t);

  const waited = spans
    .filter((s) => s.kind === "wait")
    .reduce((sum, s) => sum + s.end - s.start, 0);

  React.useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const stop = () => {
    cancelAnimationFrame(raf.current);
    setPlaying(false);
  };

  const replay = () => {
    if (playing) {
      stop();
      return;
    }
    if (reduce) {
      setTime(total);
      return;
    }
    setPlaying(true);
    const began = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - began) / replayMs);
      setTime(Math.round(p * total));
      if (p < 1) raf.current = requestAnimationFrame(tick);
      else setPlaying(false);
    };
    raf.current = requestAnimationFrame(tick);
  };

  const timeAt = (clientX: number, el: HTMLElement) => {
    const box = el.getBoundingClientRect();
    const ratio = (clientX - box.left - left) / (box.width - left - RIGHT);
    return Math.round(Math.max(0, Math.min(1, ratio)) * total);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const step =
      e.key === "ArrowRight" ? 15 : e.key === "ArrowLeft" ? -15 : null;
    if (step !== null) {
      e.preventDefault();
      stop();
      setTime((t) => Math.max(0, Math.min(total, t + step)));
    } else if (e.key === "Home" || e.key === "End") {
      e.preventDefault();
      stop();
      setTime(e.key === "Home" ? 0 : total);
    }
  };

  const nowIn = (lane: RunLane) => {
    const own = spans
      .filter((s) => s.lane === lane.id)
      .sort((a, b) => a.start - b.start);
    const active = own.find((s) => time >= s.start && time < s.end);
    if (active) return active;
    if (own[0] && time < own[0].start) return "Not started";
    return own.some((s) => s.start > time) ? "Idle" : "Done";
  };

  const fillOf = (s: RunSpan) =>
    s.kind === "error" ? RED : s.kind === "wait" ? c.waitFill : ACCENT;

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
      <div className="p-5 pb-3 @2xl:p-6 @2xl:pb-3">
        <div className="flex items-start justify-between gap-4">
          <header className="min-w-0">
            <h3 className="m-0 text-[20px] leading-[26px] font-[590] tracking-[-0.012em]">
              {title}
            </h3>
            <p
              className="m-0 mt-1 text-[13px] leading-[20px] tracking-[-0.011em]"
              style={{ color: c.sub }}
            >
              {subtitle}
            </p>
          </header>
          <div className="shrink-0 text-right">
            <p className="m-0 text-[32px] leading-[32px] font-[510] tracking-[-0.022em] tabular-nums">
              {stamp(time)}
            </p>
            <p
              className="m-0 mt-1.5 text-[13px] leading-[20px] tabular-nums"
              style={{ color: c.sub }}
            >
              Of {stamp(total)}
            </p>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            data-replay=""
            onClick={replay}
            className={`flex h-7 w-[84px] cursor-pointer items-center justify-center rounded-full border-0 text-[13px] leading-[20px] font-[510] tracking-[-0.011em] ${RING}`}
            style={{ background: c.chip, color: c.text }}
          >
            {playing ? "Pause" : "Replay"}
          </button>
          <button
            type="button"
            data-critical=""
            aria-pressed={critical}
            onClick={() => setCritical((v) => !v)}
            className={`flex h-7 cursor-pointer items-center gap-2 rounded-full border-0 px-3 text-[13px] leading-[20px] font-[510] tracking-[-0.011em] motion-safe:transition-opacity motion-safe:duration-150 ${RING}`}
            style={{
              background: c.chip,
              color: c.text,
              opacity: critical ? 1 : 0.6,
            }}
          >
            <Dot size={8} color={ACCENT} />
            Critical path
          </button>
          <span
            className="flex h-7 items-center gap-2 rounded-full px-3 text-[13px] leading-[20px] font-[510] tracking-[-0.011em] tabular-nums"
            style={{ color: c.sub }}
          >
            <Dot size={8} color={c.faint} />
            Waiting {stamp(waited)}
          </span>
        </div>

        <div
          ref={wrapRef}
          role="slider"
          tabIndex={0}
          aria-label="Time in the run"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={time}
          aria-valuetext={stamp(time)}
          onKeyDown={onKeyDown}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            stop();
            setTime(timeAt(e.clientX, e.currentTarget));
          }}
          onPointerMove={(e) => {
            if (e.currentTarget.hasPointerCapture(e.pointerId)) {
              setTime(timeAt(e.clientX, e.currentTarget));
            }
          }}
          className={`mt-3 w-full cursor-pointer touch-pan-y rounded-lg select-none ${RING}`}
          style={{ height }}
        >
          {/* Everything here is SVG with explicit coordinates, so it can't fall out of line. */}
          <svg
            aria-hidden="true"
            width={width}
            height={height}
            className="block"
          >
            <defs>
              <clipPath id={`${uid}-past`}>
                <rect x="0" y="0" width={x(time)} height={height} />
              </clipPath>
            </defs>

            {ticks.map((t) => (
              <g key={t}>
                <line
                  x1={x(t)}
                  x2={x(t)}
                  y1={AXIS - 6}
                  y2={height}
                  stroke={c.grid}
                />
                <text
                  x={x(t)}
                  y={12}
                  textAnchor={t === 0 ? "start" : "middle"}
                  fontSize="11"
                  fill={c.faint}
                  style={{ fontVariantNumeric: "tabular-nums" }}
                >
                  {stamp(t)}
                </text>
              </g>
            ))}

            {lanes.map((lane, i) => (
              <g key={lane.id}>
                <text
                  x={0}
                  y={AXIS + i * LANE + LANE / 2 + 4}
                  fontSize="12.5"
                  fontWeight="510"
                  fill={c.soft}
                >
                  {lane.name}
                </text>
                <line
                  x1={0}
                  x2={width - RIGHT}
                  y1={AXIS + (i + 1) * LANE}
                  y2={AXIS + (i + 1) * LANE}
                  stroke={c.grid}
                />
              </g>
            ))}

            {spans.flatMap((s) =>
              (s.after ?? []).map((id) => {
                const from = spans.find((o) => o.id === id);
                if (!from) return null;
                const x1 = x(from.end);
                const y1 = laneY(from.lane) + BAR / 2;
                const x2 = x(s.start);
                const y2 = laneY(s.lane) + BAR / 2;
                const mid = round(x1 + Math.max(6, (x2 - x1) / 2));
                const on = path.has(s.id) && path.has(id);
                return (
                  <path
                    key={`${id}-${s.id}`}
                    d={`M${x1} ${y1} C${mid} ${y1} ${mid} ${y2} ${x2} ${y2}`}
                    fill="none"
                    stroke={critical && on ? ACCENT : c.wire}
                    strokeWidth="1.25"
                    opacity={critical && !on ? 0.25 : 1}
                  />
                );
              }),
            )}

            {spans.map((s) => {
              const bx = x(s.start);
              const bw = round(x(s.end) - bx);
              const by = laneY(s.lane);
              const dim = critical && !path.has(s.id);
              const fits = bw > s.label.length * 6.3 + 14;
              const started = time > s.start;
              return (
                <g
                  key={s.id}
                  opacity={dim ? 0.3 : 1}
                  className="motion-safe:transition-opacity motion-safe:duration-200"
                >
                  <rect
                    x={bx + 1}
                    y={by}
                    width={Math.max(2, bw - 2)}
                    height={BAR}
                    rx="6"
                    fill={c.bar}
                    stroke={c.border}
                  />
                  <rect
                    x={bx + 1}
                    y={by}
                    width={Math.max(2, bw - 2)}
                    height={BAR}
                    rx="6"
                    fill={fillOf(s)}
                    clipPath={`url(#${uid}-past)`}
                  />
                  {fits && (
                    <text
                      x={bx + 9}
                      y={by + BAR / 2 + 4}
                      fontSize="12"
                      fontWeight="510"
                      fill={
                        started && s.kind !== "wait"
                          ? "var(--surface-1)"
                          : s.kind === "wait"
                            ? c.sub
                            : c.faint
                      }
                    >
                      {s.label}
                    </text>
                  )}
                </g>
              );
            })}

            <line
              x1={x(time)}
              x2={x(time)}
              y1={AXIS - 6}
              y2={height}
              stroke={c.text}
              strokeWidth="1.25"
            />
          </svg>
        </div>
      </div>

      <dl
        aria-live="off"
        className="m-0 grid grid-cols-2 gap-x-6 gap-y-3 border-t px-5 py-4 @2xl:grid-cols-4 @2xl:px-6"
        style={{ borderColor: c.border }}
      >
        {lanes.map((lane) => {
          const now = nowIn(lane);
          const span = typeof now === "string" ? null : now;
          return (
            <div key={lane.id} className="min-w-0">
              <dt
                className="truncate text-[12px] leading-[16px] tracking-[-0.005em]"
                style={{ color: c.faint }}
              >
                {lane.name}
              </dt>
              <dd className="m-0 mt-0.5 flex items-center gap-1.5 text-[13.5px] leading-[20px] font-[510] tracking-[-0.011em]">
                <Dot
                  size={6}
                  color={
                    span
                      ? span.kind === "wait"
                        ? c.faint
                        : fillOf(span)
                      : c.faint
                  }
                />
                <span
                  className="truncate"
                  style={{ color: span ? c.text : c.sub }}
                >
                  {span ? span.label : (now as string)}
                </span>
              </dd>
            </div>
          );
        })}
      </dl>
    </section>
  );
}
