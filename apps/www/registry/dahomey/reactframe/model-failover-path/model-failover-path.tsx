"use client";

/**
 * Model Failover Path, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";

export interface FailoverModel {
  id: string;
  name: string;
  /** Typical reply time, in milliseconds. */
  latency: number;
  /** Dollars per thousand requests. */
  cost: number;
  /** Starts unavailable. */
  down?: boolean;
}

export interface ModelFailoverPathProps extends Omit<
  React.ComponentPropsWithoutRef<"section">,
  "title" | "onChange"
> {
  theme?: "dark" | "light";
  title?: string;
  /** When it moves on, in plain words. */
  rule?: string;
  /** In the order they're tried. */
  models?: FailoverModel[];
  onChange?: (active: FailoverModel | null, down: string[]) => void;
}

const FONT =
  '"Inter Variable", Inter, "SF Pro Display", -apple-system, BlinkMacSystemFont, sans-serif';
const ACCENT = "var(--brand-2)";
const GREEN = "var(--brand-3)";
const ORANGE = "var(--primary)";
const RED = "var(--destructive)";
const H = 112;
const LINE_Y = 40;
const R = 19;
const LOG_ROWS = 3;

const PALETTES = {
  dark: {
    card: "var(--background)",
    node: "var(--surface-2)",
    border: "color-mix(in srgb, var(--foreground) 8%, transparent)",
    wire: "color-mix(in srgb, var(--foreground) 12%, transparent)",
    text: "var(--foreground)",
    soft: "var(--foreground)",
    sub: "var(--muted-foreground)",
    faint: "var(--muted-foreground)",
    chip: "color-mix(in srgb, var(--foreground) 5%, transparent)",
  },
  light: {
    card: "var(--surface-1)",
    node: "var(--background)",
    border: "color-mix(in srgb, var(--foreground) 8%, transparent)",
    wire: "color-mix(in srgb, var(--foreground) 14%, transparent)",
    text: "var(--foreground)",
    soft: "var(--foreground)",
    sub: "var(--muted-foreground)",
    faint: "var(--muted-foreground)",
    chip: "color-mix(in srgb, var(--foreground) 4%, transparent)",
  },
};

const DEFAULT_MODELS: FailoverModel[] = [
  { id: "large", name: "Large", latency: 840, cost: 12 },
  { id: "medium", name: "Medium", latency: 410, cost: 4.5 },
  { id: "small", name: "Small", latency: 190, cost: 0.8 },
  { id: "local", name: "On device", latency: 95, cost: 0 },
];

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

export function ModelFailoverPath({
  theme: themeProp,
  title = "Support replies",
  rule = "Moves on after two failed tries or eight seconds.",
  models = DEFAULT_MODELS,
  onChange,
  className,
  style,
  ...rest
}: ModelFailoverPathProps) {
  const theme = useMode(themeProp);
  const c = PALETTES[theme];
  const reduce = useReducedMotion();
  const [down, setDown] = React.useState(() =>
    models.filter((m) => m.down).map((m) => m.id),
  );
  const [log, setLog] = React.useState<{ key: number; text: string }[]>([
    { key: 0, text: "All models healthy" },
    { key: -1, text: "Medium recovered at 09:41" },
    { key: -2, text: "Medium timed out at 09:36" },
  ]);
  const [wrapRef, width] = useWidth<HTMLDivElement>(700);
  const svgRef = React.useRef<SVGSVGElement>(null);
  const logKey = React.useRef(1);

  const active = models.find((m) => !down.includes(m.id)) ?? null;
  const activeIndex = active ? models.indexOf(active) : -1;
  const startX = 26;
  const first = width < 520 ? 84 : 120;
  const x = (i: number) =>
    Math.round(
      first +
        (models.length > 1 ? i / (models.length - 1) : 0) *
          (width - first - 40),
    );
  const reachX = active ? x(activeIndex) : startX;
  const path = `M${startX} ${LINE_Y} L${reachX} ${LINE_Y}`;

  React.useEffect(() => {
    if (reduce || !active) return;
    const el = svgRef.current?.querySelector("[data-packet]");
    const run = el?.animate(
      [{ strokeDashoffset: 1.08 }, { strokeDashoffset: 0 }],
      { duration: 1000, iterations: Infinity, easing: "linear" },
    );
    return () => run?.cancel();
  }, [active, reduce]);

  const toggle = (model: FailoverModel) => {
    const isDown = down.includes(model.id);
    const next = isDown
      ? down.filter((id) => id !== model.id)
      : [...down, model.id];
    setDown(next);
    const nowActive = models.find((m) => !next.includes(m.id)) ?? null;
    logKey.current += 1;
    const text = !nowActive
      ? `${model.name} went down. Nothing left to try`
      : nowActive.id !== active?.id
        ? isDown
          ? `${model.name} is back and taking traffic`
          : `${model.name} went down. Moved to ${nowActive.name}`
        : isDown
          ? `${model.name} is back as a backup`
          : `${model.name} went down. Still on ${nowActive.name}`;
    const key = logKey.current;
    setLog((prev) => [{ key, text }, ...prev].slice(0, LOG_ROWS));
    onChange?.(nowActive, next);
  };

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
      <div className="p-5 pb-3 @xl:p-6 @xl:pb-3">
        <div className="flex items-start justify-between gap-4">
          <header className="min-w-0">
            <h3 className="m-0 text-[20px] leading-[26px] font-[590] tracking-[-0.012em]">
              {title}
            </h3>
            <p
              aria-live="polite"
              className="m-0 mt-1 flex items-center gap-2 text-[13px] leading-[20px] tracking-[-0.011em]"
              style={{ color: c.sub }}
            >
              <Dot
                size={8}
                color={!active ? RED : activeIndex === 0 ? GREEN : ORANGE}
              />
              <span className="truncate">
                {!active
                  ? "No model available"
                  : activeIndex === 0
                    ? `Running on ${active.name}`
                    : `Failed over to ${active.name}`}
              </span>
            </p>
          </header>
          <div className="shrink-0 text-right">
            <p className="m-0 text-[32px] leading-[32px] font-[510] tracking-[-0.022em] tabular-nums">
              {active ? `${active.latency} ms` : "None"}
            </p>
            <p
              className="m-0 mt-1.5 text-[13px] leading-[20px] tabular-nums"
              style={{ color: c.sub }}
            >
              {active
                ? `$${active.cost.toFixed(2)} per 1k requests`
                : "Requests are failing"}
            </p>
          </div>
        </div>

        <div ref={wrapRef} className="mt-3 w-full" style={{ height: H }}>
          {/* Everything here is SVG with explicit coordinates, so it can't fall out of line. */}
          <svg
            ref={svgRef}
            role="group"
            aria-label="Failover order"
            width={width}
            height={H}
            className="block"
          >
            <line
              x1={startX}
              x2={x(models.length - 1)}
              y1={LINE_Y}
              y2={LINE_Y}
              stroke={c.wire}
              strokeWidth="1.5"
            />
            <path
              d={path}
              fill="none"
              stroke={active ? ACCENT : c.wire}
              strokeWidth="1.5"
            />
            {active && (
              <path
                data-packet=""
                d={path}
                fill="none"
                pathLength={1}
                stroke={c.text}
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeDasharray="0.05 1.03"
                strokeDashoffset="1.08"
                opacity={reduce ? 0 : 1}
              />
            )}
            <circle cx={startX} cy={LINE_Y} r="5" fill={c.sub} />
            <text
              x={startX}
              y={LINE_Y + 26}
              textAnchor="middle"
              fontSize="12"
              fill={c.sub}
            >
              Request
            </text>
            {models.map((m, i) => {
              const off = down.includes(m.id);
              const on = active?.id === m.id;
              const color = off ? RED : on ? ACCENT : c.faint;
              return (
                <g
                  key={m.id}
                  data-model={m.id}
                  role="button"
                  tabIndex={0}
                  aria-pressed={off}
                  aria-label={`${m.name}, ${off ? "down" : "up"}. Press to change.`}
                  onClick={() => toggle(m)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      toggle(m);
                    }
                  }}
                  className="cursor-pointer outline-none [&:focus-visible>circle]:[stroke-width:2] [&:focus-visible>circle]:[stroke:var(--brand-2)]"
                >
                  <circle
                    cx={x(i)}
                    cy={LINE_Y}
                    r={R}
                    fill={c.node}
                    stroke={off || on ? color : c.border}
                    strokeWidth={off || on ? 1.5 : 1}
                    className="motion-safe:transition-[stroke] motion-safe:duration-200"
                  />
                  {off ? (
                    <path
                      d={`M${x(i) - 5} ${LINE_Y - 5} l10 10 m0 -10 l-10 10`}
                      stroke={RED}
                      strokeWidth="1.75"
                      strokeLinecap="round"
                      fill="none"
                    />
                  ) : (
                    <text
                      x={x(i)}
                      y={LINE_Y + 5}
                      textAnchor="middle"
                      fontSize="13"
                      fontWeight="590"
                      fill={on ? c.text : c.sub}
                    >
                      {i + 1}
                    </text>
                  )}
                  <text
                    x={x(i)}
                    y={LINE_Y + R + 18}
                    textAnchor="middle"
                    fontSize="12.5"
                    fontWeight="510"
                    fill={on ? c.text : c.sub}
                  >
                    {m.name}
                  </text>
                  <text
                    x={x(i)}
                    y={LINE_Y + R + 33}
                    textAnchor="middle"
                    fontSize="11"
                    fill={off ? RED : c.faint}
                    style={{ fontVariantNumeric: "tabular-nums" }}
                  >
                    {off ? "Down" : `${m.latency} ms`}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      <div
        className="border-t px-5 py-4 @xl:px-6"
        style={{ borderColor: c.border }}
      >
        <p
          className="m-0 text-[12px] leading-[16px] tracking-[-0.005em]"
          style={{ color: c.faint }}
        >
          {rule} Click a model to take it down.
        </p>
        <ol
          aria-live="polite"
          className="m-0 mt-2 list-none p-0"
          style={{ height: LOG_ROWS * 24 }}
        >
          {log.map((entry, i) => (
            <li
              key={entry.key}
              className="truncate text-[13px] leading-[24px] tracking-[-0.011em]"
              style={{ color: i ? c.sub : c.soft }}
            >
              {entry.text}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
