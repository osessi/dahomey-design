"use client";

/**
 * Incident Cause Tracer, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";

export type CauseKind = "symptom" | "effect" | "root";

export interface CauseEvidence {
  label: string;
  value: string;
}

export interface CauseStep {
  id: string;
  /** What happened, in one plain sentence. */
  title: string;
  service: string;
  /** Short time, e.g. "14:06". */
  time: string;
  kind: CauseKind;
  /** How sure the trace is, from 0 to 100. */
  confidence: number;
  summary: string;
  evidence: CauseEvidence[];
  /** Ideas checked and dropped at this step. */
  ruledOut?: string[];
  /** The metric at this step. Drawn as a small area chart. */
  series?: number[];
  /** Which point in series the step happened at. */
  markAt?: number;
  seriesLabel?: string;
  /** A button under the evidence, usually on the root cause. */
  action?: { label: string; onClick?: () => void };
}

export interface IncidentCauseTracerProps extends Omit<
  React.ComponentPropsWithoutRef<"section">,
  "title"
> {
  theme?: "dark" | "light";
  title?: string;
  subtitle?: string;
  /** Start from what people noticed and end on the root cause. */
  steps?: CauseStep[];
  /** Walks the chain step by step when it scrolls into view. */
  autoTrace?: boolean;
  /** Milliseconds between steps. */
  stepMs?: number;
  onSelectStep?: (step: CauseStep) => void;
}

const FONT =
  '"Inter Variable", Inter, "SF Pro Display", -apple-system, BlinkMacSystemFont, sans-serif';
const ACCENT = "var(--brand-2)";
const RED = "var(--destructive)";

const PALETTES = {
  dark: {
    card: "var(--surface-1)",
    inset: "var(--surface-2)",
    border: "color-mix(in srgb, var(--foreground) 8%, transparent)",
    rail: "color-mix(in srgb, var(--foreground) 10%, transparent)",
    text: "var(--foreground)",
    soft: "var(--foreground)",
    sub: "var(--muted-foreground)",
    faint: "var(--muted-foreground)",
    chip: "color-mix(in srgb, var(--foreground) 5%, transparent)",
    picked: "color-mix(in srgb, var(--foreground) 5%, transparent)",
    btn: "var(--foreground)",
    btnText: "var(--background)",
  },
  light: {
    card: "var(--surface-1)",
    inset: "var(--background)",
    border: "color-mix(in srgb, var(--foreground) 10%, transparent)",
    rail: "color-mix(in srgb, var(--foreground) 12%, transparent)",
    text: "var(--foreground)",
    soft: "var(--foreground)",
    sub: "var(--muted-foreground)",
    faint: "var(--muted-foreground)",
    chip: "color-mix(in srgb, var(--foreground) 5%, transparent)",
    picked: "color-mix(in srgb, var(--foreground) 4%, transparent)",
    btn: "var(--foreground)",
    btnText: "var(--background)",
  },
};

const DEFAULT_STEPS: CauseStep[] = [
  {
    id: "errors",
    title: "Checkout errors reached 12%",
    service: "web-checkout",
    time: "14:06",
    kind: "symptom",
    confidence: 100,
    summary: "Customers started seeing a failed payment screen.",
    seriesLabel: "Error rate",
    series: [1, 1, 1, 2, 1, 2, 2, 3, 6, 9, 12, 12],
    markAt: 8,
    evidence: [
      { label: "5xx responses", value: "12.4%" },
      { label: "Orders affected", value: "1,284" },
      { label: "Slowest route", value: "POST /checkout" },
    ],
  },
  {
    id: "payments",
    title: "Payment calls began timing out",
    service: "payments-api",
    time: "14:04",
    kind: "effect",
    confidence: 94,
    summary: "Requests waited on the orders service until they gave up.",
    seriesLabel: "p95 latency",
    series: [2, 2, 3, 2, 3, 3, 5, 9, 14, 16, 17, 17],
    markAt: 6,
    ruledOut: ["Card provider outage"],
    evidence: [
      { label: "p95 latency", value: "8.2 s" },
      { label: "Normal p95", value: "240 ms" },
      { label: "Timeouts per minute", value: "312" },
    ],
  },
  {
    id: "database",
    title: "Database connections ran out",
    service: "orders-db",
    time: "14:02",
    kind: "effect",
    confidence: 88,
    summary: "Every connection was in use, so new work had to queue.",
    seriesLabel: "Connections in use",
    series: [6, 6, 7, 7, 8, 14, 20, 20, 20, 20, 20, 20],
    markAt: 5,
    ruledOut: ["Slow queries", "Disk pressure"],
    evidence: [
      { label: "Pool in use", value: "20 of 20" },
      { label: "Requests queued", value: "412" },
      { label: "CPU", value: "31%" },
    ],
  },
  {
    id: "deploy",
    title: "Release 4821 cut the pool to 20",
    service: "orders-api",
    time: "13:58",
    kind: "root",
    confidence: 91,
    summary:
      "A config change lowered the limit four minutes before the first alert.",
    seriesLabel: "Pool limit",
    series: [100, 100, 100, 100, 100, 20, 20, 20, 20, 20, 20, 20],
    markAt: 5,
    evidence: [
      { label: "Changed setting", value: "db.pool.max" },
      { label: "Old and new value", value: "100 to 20" },
      { label: "Time to first alert", value: "4 min" },
    ],
    action: { label: "Roll back release" },
  },
];

/** Drawn as SVG, because a tiny border-radius circle turns lumpy on 1x screens and fractional positions. */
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

function useReducedMotion() {
  return React.useSyncExternalStore(
    (notify) => {
      const query = window.matchMedia("(prefers-reduced-motion: reduce)");
      query.addEventListener("change", notify);
      return () => query.removeEventListener("change", notify);
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}

function Sparkline({
  series,
  markAt,
  label,
  color,
  grid,
  faint,
}: {
  series: number[];
  markAt?: number;
  label?: string;
  color: string;
  grid: string;
  faint: string;
}) {
  const id = React.useId();
  const max = Math.max(...series, 1);
  const min = Math.min(...series, 0);
  const span = max - min || 1;
  const x = (i: number) => Math.round((i / (series.length - 1)) * 1000) / 10;
  const y = (v: number) => Math.round((92 - ((v - min) / span) * 84) * 10) / 10;
  const line = series
    .map((v, i) => `${i ? "L" : "M"}${x(i)} ${y(v)}`)
    .join(" ");
  return (
    <div>
      <p
        className="m-0 mb-1.5 text-[12px] leading-[16px] tracking-[-0.005em]"
        style={{ color: faint }}
      >
        {label}
      </p>
      <div className="relative h-[72px] w-full">
        {/* Only the line and fill stretch. The marker is HTML, so it stays a true 1px. */}
        <svg
          aria-hidden="true"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 block size-full"
        >
          <defs>
            <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor={color} stopOpacity="0.22" />
              <stop offset="1" stopColor={color} stopOpacity="0.22" />
            </linearGradient>
          </defs>
          <path d={`${line} L100 100 L0 100 Z`} fill={`url(#${id})`} />
          <path
            d={line}
            fill="none"
            stroke={color}
            strokeWidth="1.5"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-px"
          style={{ background: grid }}
        />
        {markAt !== undefined && (
          <div
            aria-hidden="true"
            className="absolute inset-y-0 w-px"
            style={{ left: `${x(markAt)}%`, background: faint }}
          />
        )}
      </div>
    </div>
  );
}

export function IncidentCauseTracer({
  theme: themeProp,
  title = "Checkout failures",
  subtitle = "Traced back eight minutes across four services.",
  steps = DEFAULT_STEPS,
  autoTrace = true,
  stepMs = 520,
  onSelectStep,
  className,
  style,
  ...rest
}: IncidentCauseTracerProps) {
  const theme = useMode(themeProp);
  const c = PALETTES[theme];
  const reduce = useReducedMotion();
  const last = steps.length - 1;
  const rootRef = React.useRef<HTMLElement>(null);
  // How far the trace has got. The server draws the first step, or all of them with autoTrace off.
  const [reached, setReached] = React.useState(autoTrace ? 0 : last);
  const [selected, setSelected] = React.useState(autoTrace ? 0 : last);
  const [run, setRun] = React.useState(0);
  const [visible, setVisible] = React.useState(false);

  React.useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const tracing = reached < last;

  // Each step schedules the next one, and clicking a step ends the walk by jumping to the end.
  React.useEffect(() => {
    if ((!autoTrace && run === 0) || !visible || reached >= last) return;
    const id = window.setTimeout(
      () => {
        const next = reduce ? last : reached + 1;
        setReached(next);
        setSelected(next);
      },
      reduce ? 0 : stepMs,
    );
    return () => window.clearTimeout(id);
  }, [autoTrace, last, reached, reduce, run, stepMs, visible]);

  const select = (i: number) => {
    setReached(last);
    setSelected(i);
    onSelectStep?.(steps[i]);
  };

  const retrace = () => {
    setReached(0);
    setSelected(0);
    setRun((n) => n + 1);
  };

  return (
    <section
      ref={rootRef}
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
      <header
        className="flex items-start justify-between gap-4 border-b p-5 @2xl:px-6"
        style={{ borderColor: c.border }}
      >
        <div className="min-w-0">
          <h3 className="m-0 text-[20px] leading-[26px] font-[590] tracking-[-0.018em]">
            {title}
          </h3>
          <p
            className="m-0 mt-1 text-[13px] leading-[20px] tracking-[-0.011em]"
            style={{ color: c.sub }}
          >
            {subtitle}
          </p>
        </div>
        <button
          type="button"
          onClick={retrace}
          disabled={tracing}
          className="h-8 w-[88px] shrink-0 cursor-pointer rounded-full border-0 text-[13px] font-[510] tracking-[-0.011em] outline-none focus-visible:ring-2 focus-visible:ring-brand-2 disabled:cursor-default"
          style={{ background: c.chip, color: tracing ? c.faint : c.soft }}
        >
          {tracing ? "Tracing" : "Retrace"}
        </button>
      </header>

      <div className="grid @2xl:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <ol className="m-0 list-none p-3 @2xl:p-4">
          {steps.map((step, i) => {
            const lit = i <= reached;
            const picked = selected === i;
            const dot = !lit ? c.rail : step.kind === "symptom" ? RED : ACCENT;
            return (
              <li key={step.id} className="relative">
                {/* The dot and its line share one centred column, so they can't drift apart. */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute z-[1] flex flex-col items-center"
                  style={{
                    top: 14,
                    left: 10,
                    width: 11,
                    bottom: i < last ? -14 : undefined,
                  }}
                >
                  <Dot size={11} color={dot} />
                  {i < last && (
                    <span
                      className="my-1 w-px flex-1"
                      style={{ background: c.rail }}
                    >
                      <span
                        className="block size-full origin-top motion-safe:transition-transform"
                        style={{
                          background: ACCENT,
                          transform: i < reached ? "scaleY(1)" : "scaleY(0)",
                          transitionDuration: `${Math.round(stepMs * 0.8)}ms`,
                        }}
                      />
                    </span>
                  )}
                </span>
                <button
                  type="button"
                  data-step={step.id}
                  aria-pressed={picked}
                  onClick={() => select(i)}
                  className="relative flex w-full cursor-pointer items-start gap-3 rounded-lg border-0 bg-transparent p-2.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-brand-2 motion-safe:transition-colors motion-safe:duration-150"
                  style={{
                    paddingLeft: 33,
                    background: picked ? c.picked : "transparent",
                  }}
                >
                  <span className="min-w-0 flex-1">
                    <span
                      className="block text-[13.5px] leading-[20px] font-[510] tracking-[-0.011em] motion-safe:transition-colors motion-safe:duration-200"
                      style={{ color: lit ? c.text : c.faint }}
                    >
                      {step.title}
                    </span>
                    <span
                      className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-[12px] leading-[16px] tracking-[-0.005em] tabular-nums"
                      style={{ color: c.faint }}
                    >
                      <span>{step.time}</span>
                      <span aria-hidden="true">·</span>
                      <span>{step.service}</span>
                      {step.kind === "root" && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span style={{ color: ACCENT }}>Root cause</span>
                        </>
                      )}
                    </span>
                  </span>
                  <span
                    className="shrink-0 text-[12px] leading-[20px] tracking-[-0.005em] tabular-nums"
                    style={{ color: lit ? c.sub : c.faint }}
                  >
                    {step.confidence}%
                  </span>
                </button>
                {step.ruledOut?.length ? (
                  <p
                    className="m-0 flex flex-wrap items-center gap-1.5 pr-2 pb-1.5 text-[12px] leading-[16px] tracking-[-0.005em]"
                    style={{ color: c.faint, paddingLeft: 33 }}
                  >
                    <span>Ruled out</span>
                    {step.ruledOut.map((item) => (
                      <span
                        key={item}
                        className="rounded-full border border-dashed px-2 py-px line-through"
                        style={{ borderColor: c.rail }}
                      >
                        {item}
                      </span>
                    ))}
                  </p>
                ) : null}
              </li>
            );
          })}
        </ol>

        {/* All the panels share one cell, so picking a step never changes the card's height. */}
        <div
          className="grid border-t p-5 @2xl:border-t-0 @2xl:border-l @2xl:p-6"
          style={{ borderColor: c.border }}
        >
          {steps.map((step, i) => {
            const on = selected === i;
            return (
              <div
                key={step.id}
                aria-hidden={!on}
                className={`flex flex-col [grid-area:1/1] motion-safe:transition-[opacity,visibility] motion-safe:duration-200 ${on ? "visible opacity-100" : "invisible opacity-0"}`}
              >
                <p
                  className="m-0 min-h-[40px] text-[13.5px] leading-[20px] tracking-[-0.011em]"
                  style={{ color: c.soft }}
                >
                  {step.summary}
                </p>
                {step.series && (
                  <div className="mt-4">
                    <Sparkline
                      series={step.series}
                      markAt={step.markAt}
                      label={step.seriesLabel}
                      color={step.kind === "symptom" ? RED : ACCENT}
                      grid={c.border}
                      faint={c.faint}
                    />
                  </div>
                )}
                <dl className="m-0 mt-4">
                  {step.evidence.map((item) => (
                    <div
                      key={item.label}
                      className="flex items-center justify-between gap-4 border-t py-2 text-[13px] leading-[20px] tracking-[-0.011em]"
                      style={{ borderColor: c.border }}
                    >
                      <dt style={{ color: c.sub }}>{item.label}</dt>
                      <dd
                        className="m-0 font-[510] tabular-nums"
                        style={{ color: c.text }}
                      >
                        {item.value}
                      </dd>
                    </div>
                  ))}
                </dl>
                {step.action && (
                  <button
                    type="button"
                    tabIndex={on ? 0 : -1}
                    onClick={step.action.onClick}
                    className="mt-auto h-9 w-full cursor-pointer rounded-full border-0 text-[13px] font-[510] tracking-[-0.011em] outline-none focus-visible:ring-2 focus-visible:ring-brand-2 focus-visible:ring-offset-2"
                    style={{ background: c.btn, color: c.btnText }}
                  >
                    {step.action.label}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
