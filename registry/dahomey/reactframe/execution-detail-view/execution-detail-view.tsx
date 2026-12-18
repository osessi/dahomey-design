"use client";

/**
 * Execution Detail View, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";

export type StepState = "ok" | "failed";

export interface ExecutionStep {
  id: string;
  name: string;
  /** "Model" or "Tool", or any short kind. */
  kind: string;
  /** Seconds from the start of the run. */
  start: number;
  end: number;
  tokens: number;
  state?: StepState;
  input: string;
  output: string;
  log: string[];
}

export interface ExecutionDetailViewProps extends Omit<
  React.ComponentPropsWithoutRef<"section">,
  "title"
> {
  theme?: "dark" | "light";
  title?: string;
  /** Short id, e.g. "482". */
  runId?: string;
  bot?: string;
  /** Dollars. */
  cost?: number;
  steps?: ExecutionStep[];
  onRerun?: () => void;
  onShare?: () => void;
}

type Tab = "input" | "output" | "log";

const FONT =
  '"Inter Variable", Inter, "SF Pro Display", -apple-system, BlinkMacSystemFont, sans-serif';
const MONO =
  'ui-monospace, "SF Mono", SFMono-Regular, Menlo, Consolas, monospace';
const ACCENT = "var(--brand-2)";
const GREEN = "var(--brand-3)";
const ORANGE = "var(--primary)";
const RED = "var(--destructive)";
const RING = "outline-none focus-visible:ring-2 focus-visible:ring-brand-2";
const LANE = 26;
const AXIS = 20;

const PALETTES = {
  dark: {
    bg: "var(--background)",
    inset: "var(--surface-1)",
    border: "color-mix(in srgb, var(--foreground) 8%, transparent)",
    grid: "color-mix(in srgb, var(--foreground) 5%, transparent)",
    bar: "color-mix(in srgb, var(--foreground) 14%, transparent)",
    text: "var(--foreground)",
    soft: "var(--foreground)",
    sub: "var(--muted-foreground)",
    faint: "var(--muted-foreground)",
    chip: "color-mix(in srgb, var(--foreground) 5%, transparent)",
    tab: "color-mix(in srgb, var(--foreground) 8%, transparent)",
    row: "color-mix(in srgb, var(--foreground) 5%, transparent)",
    btn: "var(--foreground)",
    btnText: "var(--background)",
  },
  light: {
    bg: "var(--surface-1)",
    inset: "var(--background)",
    border: "color-mix(in srgb, var(--foreground) 8%, transparent)",
    grid: "color-mix(in srgb, var(--foreground) 6%, transparent)",
    bar: "color-mix(in srgb, var(--foreground) 14%, transparent)",
    text: "var(--foreground)",
    soft: "var(--foreground)",
    sub: "var(--muted-foreground)",
    faint: "var(--muted-foreground)",
    chip: "color-mix(in srgb, var(--foreground) 4%, transparent)",
    tab: "var(--surface-1)",
    row: "color-mix(in srgb, var(--foreground) 4%, transparent)",
    btn: "var(--foreground)",
    btnText: "var(--background)",
  },
};

const DEFAULT_STEPS: ExecutionStep[] = [
  {
    id: "plan",
    name: "Make a plan",
    kind: "Model",
    start: 0,
    end: 8,
    tokens: 1840,
    input: "Sort this week's refund tickets and draft replies.",
    output:
      "1. Find the tickets\n2. Read the orders\n3. Group by reason\n4. Draft replies",
    log: ["Picked 4 steps", "Budget set to $1.00"],
  },
  {
    id: "search",
    name: "search_tickets",
    kind: "Tool",
    start: 8,
    end: 11,
    tokens: 310,
    input: '{ "query": "refund", "limit": 40 }',
    output: '{ "found": 40, "oldest": "9 days" }',
    log: ["Called the helpdesk API", "Answered in 214 ms"],
  },
  {
    id: "orders",
    name: "read_orders",
    kind: "Tool",
    start: 11,
    end: 19,
    tokens: 2260,
    input: '{ "ids": ["5120", "5121", "... 38 more"] }',
    output: '{ "read": 40, "missing": 0 }',
    log: ["Read 40 orders in 4 batches"],
  },
  {
    id: "group",
    name: "Group the reasons",
    kind: "Model",
    start: 19,
    end: 46,
    tokens: 18420,
    input: "40 tickets with their orders.",
    output: "Damaged 17, late 11, wrong item 7, changed mind 3, other 2.",
    log: ["Used the large model", "Longest step of the run"],
  },
  {
    id: "draft-1",
    name: "draft_reply",
    kind: "Tool",
    start: 46,
    end: 58,
    tokens: 960,
    state: "failed",
    input: '{ "ticket": 8841, "template": "refund_v2" }',
    output: '{ "error": "template not found" }',
    log: ["Template refund_v2 is missing", "Marked for retry"],
  },
  {
    id: "draft-2",
    name: "draft_reply",
    kind: "Tool",
    start: 58,
    end: 83,
    tokens: 6120,
    input: '{ "ticket": 8841, "template": "default" }',
    output: '{ "drafted": 12 }',
    log: ["Retried with the default template", "Drafted 12 replies"],
  },
  {
    id: "save",
    name: "save_drafts",
    kind: "Tool",
    start: 83,
    end: 88,
    tokens: 240,
    input: '{ "drafts": 12, "review": true }',
    output: '{ "saved": 12 }',
    log: ["Saved for review"],
  },
];

const TABS: { id: Tab; label: string }[] = [
  { id: "input", label: "Input" },
  { id: "output", label: "Output" },
  { id: "log", label: "Log" },
];

const round = (n: number) => Math.round(n * 10) / 10;

const clock = (s: number) =>
  s >= 60
    ? `${Math.floor(s / 60)}m ${Math.round(s % 60)}s`
    : `${Math.round(s)}s`;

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

export function ExecutionDetailView({
  theme: themeProp,
  title = "Sort refund tickets",
  runId = "482",
  bot = "Sift",
  cost = 0.38,
  steps = DEFAULT_STEPS,
  onRerun,
  onShare,
  className,
  style,
  ...rest
}: ExecutionDetailViewProps) {
  const theme = useMode(themeProp);
  const c = PALETTES[theme];
  const reduce = useReducedMotion();
  const [selected, setSelected] = React.useState(steps[3]?.id ?? "");
  const [tab, setTab] = React.useState<Tab>("output");
  const [sweep, setSweep] = React.useState<number | null>(null);
  const [shared, setShared] = React.useState(false);
  const [chartRef, width] = useWidth<HTMLDivElement>(720);
  const raf = React.useRef(0);
  const shareTimer = React.useRef(0);

  const total = Math.max(...steps.map((s) => s.end), 1);
  const tokens = steps.reduce((sum, s) => sum + s.tokens, 0);
  const failed = steps.filter((s) => s.state === "failed").length;
  const tools = steps.filter((s) => s.kind === "Tool").length;
  const at = Math.max(
    0,
    steps.findIndex((s) => s.id === selected),
  );
  const running = sweep !== null;
  const tabIndex = TABS.findIndex((t) => t.id === tab);

  const chartH = AXIS + steps.length * LANE;
  const x = (s: number) => round((s / total) * (width - 2));
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((p) => Math.round(p * total));

  React.useEffect(
    () => () => {
      cancelAnimationFrame(raf.current);
      window.clearTimeout(shareTimer.current);
    },
    [],
  );

  const rerun = () => {
    onRerun?.();
    if (reduce || running) return;
    const began = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - began) / 2600);
      if (p >= 1) {
        setSweep(null);
        return;
      }
      setSweep(p * total);
      raf.current = requestAnimationFrame(tick);
    };
    setSweep(0);
    raf.current = requestAnimationFrame(tick);
  };

  const share = () => {
    onShare?.();
    setShared(true);
    window.clearTimeout(shareTimer.current);
    shareTimer.current = window.setTimeout(() => setShared(false), 1400);
  };

  const go = (by: number) => {
    const next = steps[at + by];
    if (next) setSelected(next.id);
  };

  const metrics = [
    { label: "Duration", value: clock(total) },
    { label: "Tokens", value: tokens.toLocaleString("en-US") },
    { label: "Cost", value: `$${cost.toFixed(2)}` },
    { label: "Tool calls", value: String(tools) },
  ];

  return (
    <section
      aria-label={title}
      className={`@container w-full ${className ?? ""}`}
      style={{ background: c.bg, color: c.text, fontFamily: FONT, ...style }}
      {...rest}
    >
      <header className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3 px-5 pt-6 pb-5 @3xl:px-8">
        <div className="min-w-0">
          <p
            className="m-0 text-[13px] leading-[20px] tracking-[-0.011em] tabular-nums"
            style={{ color: c.faint }}
          >
            Runs / {runId}
          </p>
          <h2 className="m-0 mt-1 text-[24px] leading-[32px] font-[590] tracking-[-0.018em]">
            {title}
          </h2>
          <p
            aria-live="polite"
            className="m-0 mt-1 flex items-center gap-2 text-[13px] leading-[20px] tracking-[-0.011em]"
            style={{ color: c.sub }}
          >
            <Dot size={8} color={running ? ACCENT : failed ? ORANGE : GREEN} />
            {running
              ? "Running again"
              : failed
                ? `Finished by ${bot}, ${failed} step retried`
                : `Finished by ${bot}`}
          </p>
        </div>
        <div className="flex shrink-0 gap-2">
          <button
            type="button"
            data-share=""
            onClick={share}
            className={`h-9 cursor-pointer rounded-full border-0 text-[13px] leading-[20px] font-[510] tracking-[-0.011em] ${RING}`}
            style={{
              width: 76,
              background: c.chip,
              color: shared ? GREEN : c.soft,
            }}
          >
            {shared ? "Copied" : "Share"}
          </button>
          <button
            type="button"
            data-rerun=""
            disabled={running}
            onClick={rerun}
            className={`h-9 cursor-pointer rounded-full border-0 text-[13px] leading-[20px] font-[510] tracking-[-0.011em] disabled:cursor-default ${RING}`}
            style={{
              width: 92,
              background: running ? c.chip : c.btn,
              color: running ? c.faint : c.btnText,
            }}
          >
            {running ? "Running" : "Run again"}
          </button>
        </div>
      </header>

      {/* Hairlines come from a gap over the border colour, so they line up at any width. */}
      <dl
        className="m-0 grid grid-cols-2 gap-px border-y @3xl:grid-cols-4"
        style={{ background: c.border, borderColor: c.border }}
      >
        {metrics.map((m) => (
          <div
            key={m.label}
            className="min-w-0 px-5 py-3.5 @3xl:px-8"
            style={{ background: c.bg }}
          >
            <dt
              className="text-[12px] leading-[16px] tracking-[-0.005em]"
              style={{ color: c.faint }}
            >
              {m.label}
            </dt>
            <dd className="m-0 mt-0.5 text-[20px] leading-[28px] font-[510] tracking-[-0.018em] tabular-nums">
              {m.value}
            </dd>
          </div>
        ))}
      </dl>

      <div className="grid @3xl:grid-cols-[280px_minmax(0,1fr)]">
        {/* Wide layouts list the steps. Phones step through them instead. */}
        <ol
          className="m-0 hidden list-none flex-col gap-0.5 border-r p-3 @3xl:flex"
          style={{ borderColor: c.border }}
        >
          {steps.map((s) => {
            const on = s.id === selected;
            return (
              <li key={s.id}>
                <button
                  type="button"
                  data-step={s.id}
                  aria-current={on ? "true" : undefined}
                  onClick={() => setSelected(s.id)}
                  onKeyDown={(e) => {
                    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                      e.preventDefault();
                      go(e.key === "ArrowDown" ? 1 : -1);
                    }
                  }}
                  className={`flex w-full cursor-pointer items-center gap-2.5 rounded-lg border-0 bg-transparent px-2.5 py-1.5 text-left motion-safe:transition-colors motion-safe:duration-150 ${RING}`}
                  style={{ background: on ? c.row : "transparent" }}
                >
                  <Dot size={8} color={s.state === "failed" ? RED : GREEN} />
                  <span className="min-w-0 flex-1">
                    <span
                      className="block truncate text-[13px] leading-[20px] font-[510] tracking-[-0.011em]"
                      style={{ color: c.text }}
                    >
                      {s.name}
                    </span>
                    <span
                      className="block truncate text-[12px] leading-[16px] tracking-[-0.005em]"
                      style={{ color: c.faint }}
                    >
                      {s.kind}
                    </span>
                  </span>
                  <span
                    className="shrink-0 text-[12px] leading-[16px] tracking-[-0.005em] tabular-nums"
                    style={{ color: c.sub }}
                  >
                    {clock(s.end - s.start)}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>

        <div className="min-w-0 p-5 @3xl:p-6">
          <div ref={chartRef} className="w-full" style={{ height: chartH }}>
            <svg
              role="group"
              aria-label="Step timing"
              width={width}
              height={chartH}
              className="block"
            >
              {ticks.map((t, i) => (
                <g key={t}>
                  <line
                    x1={x(t)}
                    x2={x(t)}
                    y1={AXIS - 4}
                    y2={chartH}
                    stroke={c.grid}
                  />
                  <text
                    x={x(t)}
                    y={11}
                    textAnchor={i === 0 ? "start" : i === 4 ? "end" : "middle"}
                    fontSize="11"
                    fill={c.faint}
                    style={{ fontVariantNumeric: "tabular-nums" }}
                  >
                    {t}s
                  </text>
                </g>
              ))}
              {steps.map((s, i) => {
                const on = s.id === selected;
                const y = AXIS + i * LANE + 5;
                const fill = s.state === "failed" ? RED : on ? ACCENT : c.bar;
                return (
                  <g
                    key={s.id}
                    data-bar={s.id}
                    onClick={() => setSelected(s.id)}
                    className="cursor-pointer"
                  >
                    <rect
                      x={0}
                      y={y - 5}
                      width={width}
                      height={LANE}
                      fill="transparent"
                    />
                    <rect
                      x={x(s.start)}
                      y={y}
                      width={Math.max(4, round(x(s.end) - x(s.start)))}
                      height={LANE - 10}
                      rx="3"
                      fill={fill}
                      opacity={running && (sweep ?? 0) < s.start ? 0.25 : 1}
                      className="motion-safe:transition-[fill] motion-safe:duration-150"
                    />
                  </g>
                );
              })}
              {running && (
                <line
                  x1={x(sweep ?? 0)}
                  x2={x(sweep ?? 0)}
                  y1={AXIS - 4}
                  y2={chartH}
                  stroke={c.text}
                  strokeWidth="1.25"
                />
              )}
            </svg>
          </div>

          <p className="m-0 mt-4 flex items-center gap-2 text-[13.5px] leading-[20px] font-[510] tracking-[-0.011em] @3xl:hidden">
            <Dot size={8} color={steps[at]?.state === "failed" ? RED : GREEN} />
            <span className="truncate">{steps[at]?.name}</span>
          </p>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 @3xl:mt-5">
            <div className="flex items-center gap-2 @3xl:hidden">
              <button
                type="button"
                aria-label="Previous step"
                disabled={at === 0}
                onClick={() => go(-1)}
                className={`h-8 cursor-pointer rounded-full border-0 px-3 text-[12.5px] leading-[18px] font-[510] disabled:cursor-default ${RING}`}
                style={{
                  background: c.chip,
                  color: at === 0 ? c.faint : c.soft,
                }}
              >
                Back
              </button>
              <span
                className="text-[12.5px] leading-[18px] tabular-nums"
                style={{ color: c.sub }}
              >
                {at + 1} of {steps.length}
              </span>
              <button
                type="button"
                aria-label="Next step"
                disabled={at === steps.length - 1}
                onClick={() => go(1)}
                className={`h-8 cursor-pointer rounded-full border-0 px-3 text-[12.5px] leading-[18px] font-[510] disabled:cursor-default ${RING}`}
                style={{
                  background: c.chip,
                  color: at === steps.length - 1 ? c.faint : c.soft,
                }}
              >
                Next
              </button>
            </div>
            <div
              role="group"
              aria-label="Step details"
              className="relative grid h-8 grid-cols-3 rounded-full"
              style={{ padding: 2, width: 228, background: c.chip }}
            >
              <span
                aria-hidden="true"
                className="absolute rounded-full motion-safe:transition-transform motion-safe:duration-300"
                style={{
                  top: 2,
                  bottom: 2,
                  left: 2,
                  width: "calc((100% - 4px) / 3)",
                  transform: `translateX(${tabIndex * 100}%)`,
                  background: c.tab,
                }}
              />
              {TABS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  data-tab={t.id}
                  aria-pressed={tab === t.id}
                  onClick={() => setTab(t.id)}
                  className={`relative cursor-pointer rounded-full border-0 bg-transparent text-[12.5px] leading-[18px] font-[510] tracking-[-0.011em] motion-safe:transition-colors motion-safe:duration-200 ${RING}`}
                  style={{ color: tab === t.id ? c.text : c.sub }}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Every step and tab shares one cell, so nothing here changes the block's height. */}
          <div
            className="mt-3 grid rounded-xl"
            style={{
              background: c.inset,
              gridTemplateColumns: "minmax(0, 1fr)",
            }}
          >
            {steps.flatMap((s) =>
              TABS.map((t) => {
                const on = s.id === selected && t.id === tab;
                const text =
                  t.id === "input"
                    ? s.input
                    : t.id === "output"
                      ? s.output
                      : s.log.join("\n");
                return (
                  <pre
                    key={`${s.id}-${t.id}`}
                    aria-hidden={!on}
                    className={`m-0 overflow-x-auto p-3.5 text-[12.5px] leading-[20px] [grid-area:1/1] ${on ? "visible" : "invisible"}`}
                    style={{
                      fontFamily: MONO,
                      color:
                        s.state === "failed" && t.id === "output"
                          ? RED
                          : c.soft,
                    }}
                  >
                    {text}
                  </pre>
                );
              }),
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
