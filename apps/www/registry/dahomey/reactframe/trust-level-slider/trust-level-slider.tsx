"use client";

/**
 * Trust Level Slider, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";

export interface TrustLevel {
  id: string;
  label: string;
  /** One line about how the bot behaves. */
  summary: string;
  /** Things you'd expect to approve each day at this level. */
  approvals: number;
  /** What it does by itself. */
  alone: string[];
  /** What it still brings to you. */
  asks: string[];
}

export interface TrustLevelSliderProps extends Omit<
  React.ComponentPropsWithoutRef<"section">,
  "title" | "onChange"
> {
  theme?: "dark" | "light";
  title?: string;
  subtitle?: string;
  /** Lowest trust first. */
  levels?: TrustLevel[];
  defaultLevel?: number;
  onChange?: (level: TrustLevel) => void;
}

const FONT =
  '"Inter Variable", Inter, "SF Pro Display", -apple-system, BlinkMacSystemFont, sans-serif';
const ACCENT = "var(--brand-2)";
const RING = "outline-none focus-visible:ring-2 focus-visible:ring-brand-2";
const H = 148;
const TOP = 10;
const BASE = H - 28;
const SIDE = 44;

const PALETTES = {
  dark: {
    card: "var(--background)",
    border: "color-mix(in srgb, var(--foreground) 8%, transparent)",
    grid: "color-mix(in srgb, var(--foreground) 5%, transparent)",
    text: "var(--foreground)",
    soft: "var(--foreground)",
    sub: "var(--muted-foreground)",
    faint: "var(--muted-foreground)",
    fill: 0.2,
  },
  light: {
    card: "var(--surface-1)",
    border: "color-mix(in srgb, var(--foreground) 8%, transparent)",
    grid: "color-mix(in srgb, var(--foreground) 6%, transparent)",
    text: "var(--foreground)",
    soft: "var(--foreground)",
    sub: "var(--muted-foreground)",
    faint: "var(--muted-foreground)",
    fill: 0.14,
  },
};

const DEFAULT_LEVELS: TrustLevel[] = [
  {
    id: "ask",
    label: "Ask first",
    summary: "Checks with you before doing anything.",
    approvals: 46,
    alone: ["Read tickets and orders"],
    asks: ["Replying to customers", "Refunds of any size", "Closing tickets"],
  },
  {
    id: "draft",
    label: "Draft",
    summary: "Prepares the work and waits for your yes.",
    approvals: 28,
    alone: ["Read tickets and orders", "Draft replies"],
    asks: ["Sending replies", "Refunds of any size", "Closing tickets"],
  },
  {
    id: "act",
    label: "Act and tell",
    summary: "Handles routine work and tells you afterwards.",
    approvals: 9,
    alone: ["Read tickets and orders", "Send replies", "Close solved tickets"],
    asks: ["Refunds over $50", "Anything legal"],
  },
  {
    id: "auto",
    label: "Full auto",
    summary: "Runs on its own and only flags real exceptions.",
    approvals: 2,
    alone: [
      "Read tickets and orders",
      "Send replies",
      "Close solved tickets",
      "Refunds up to $500",
    ],
    asks: ["Anything legal"],
  },
];

const round = (n: number) => Math.round(n * 10) / 10;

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

function Mark({ ok, color }: { ok: boolean; color: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      width="16"
      height="16"
      fill="none"
      className="block shrink-0"
    >
      <path
        d={ok ? "m3.5 8.5 3 3 6-7" : "M8 3.5v5.5M8 12v.01"}
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function TrustLevelSlider({
  theme: themeProp,
  title = "How much can Sift do alone?",
  subtitle = "Support bot, across all customer tickets.",
  levels = DEFAULT_LEVELS,
  defaultLevel = 1,
  onChange,
  className,
  style,
  ...rest
}: TrustLevelSliderProps) {
  const theme = useMode(themeProp);
  const c = PALETTES[theme];
  const last = levels.length - 1;
  const [level, setLevel] = React.useState(defaultLevel);
  const [wrapRef, width] = useWidth<HTMLDivElement>(620);
  const uid = React.useId();
  const current = levels[level];
  const peak = Math.max(...levels.map((l) => l.approvals), 1);

  const x = (i: number) =>
    round(SIDE + (last > 0 ? i / last : 0) * (width - SIDE * 2));
  const y = (v: number) => round(BASE - (v / peak) * (BASE - TOP));

  const points = levels.map((l, i) => [x(i), y(l.approvals)] as const);
  const line = points
    .map(([px, py], i) => {
      if (!i) return `M${px} ${py}`;
      const [ax, ay] = points[i - 1];
      const mid = round((ax + px) / 2);
      return `C${mid} ${ay} ${mid} ${py} ${px} ${py}`;
    })
    .join(" ");
  const area = `${line} L${x(last)} ${BASE} L${x(0)} ${BASE} Z`;

  const set = (i: number) => {
    const next = Math.max(0, Math.min(last, i));
    if (next === level) return;
    setLevel(next);
    onChange?.(levels[next]);
  };

  const nearest = (clientX: number, el: HTMLElement) => {
    const box = el.getBoundingClientRect();
    const ratio = (clientX - box.left - SIDE) / (box.width - SIDE * 2);
    return Math.round(ratio * last);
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
              className="m-0 mt-1 text-[13px] leading-[20px] tracking-[-0.011em]"
              style={{ color: c.sub }}
            >
              {subtitle}
            </p>
          </header>
          <div className="shrink-0 text-right">
            <p
              aria-live="polite"
              className="m-0 text-[32px] leading-[32px] font-[510] tracking-[-0.022em] tabular-nums"
            >
              {current?.approvals}
            </p>
            <p
              className="m-0 mt-1.5 text-[13px] leading-[20px]"
              style={{ color: c.sub }}
            >
              Approvals a day
            </p>
          </div>
        </div>

        <div
          ref={wrapRef}
          role="slider"
          tabIndex={0}
          aria-label="Trust level"
          aria-valuemin={1}
          aria-valuemax={levels.length}
          aria-valuenow={level + 1}
          aria-valuetext={current?.label}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight" || e.key === "ArrowUp") {
              e.preventDefault();
              set(level + 1);
            } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
              e.preventDefault();
              set(level - 1);
            }
          }}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            set(nearest(e.clientX, e.currentTarget));
          }}
          onPointerMove={(e) => {
            if (e.currentTarget.hasPointerCapture(e.pointerId)) {
              set(nearest(e.clientX, e.currentTarget));
            }
          }}
          className={`mt-3 w-full cursor-pointer touch-pan-y rounded-lg select-none ${RING}`}
          style={{ height: H }}
        >
          <svg aria-hidden="true" width={width} height={H} className="block">
            <defs>
              <linearGradient id={uid} x1="0" x2="0" y1="0" y2="1">
                <stop stopColor={ACCENT} stopOpacity={c.fill} />
                <stop offset="1" stopColor={ACCENT} stopOpacity={c.fill} />
              </linearGradient>
            </defs>
            <line x1={0} x2={width} y1={BASE} y2={BASE} stroke={c.grid} />
            <path d={area} fill={`url(#${uid})`} />
            <path d={line} fill="none" stroke={ACCENT} strokeWidth="1.75" />
            {levels.map((l, i) => {
              const on = i === level;
              return (
                <g key={l.id}>
                  <line
                    x1={x(i)}
                    x2={x(i)}
                    y1={TOP}
                    y2={BASE}
                    stroke={on ? c.faint : c.grid}
                  />
                  <circle
                    data-level={i}
                    cx={x(i)}
                    cy={y(l.approvals)}
                    r={on ? 5.5 : 3.5}
                    fill={ACCENT}
                    stroke={c.card}
                    strokeWidth="2"
                  />
                  <text
                    x={x(i)}
                    y={H - 8}
                    textAnchor="middle"
                    fontSize="12"
                    fontWeight={on ? 510 : 400}
                    fill={on ? c.text : c.faint}
                  >
                    {l.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Every level shares one cell, so moving the slider never changes the card's height. */}
      <div
        className="grid border-t p-5 @xl:px-6"
        style={{
          borderColor: c.border,
          gridTemplateColumns: "minmax(0, 1fr)",
        }}
      >
        {levels.map((l, i) => {
          const on = i === level;
          return (
            <div
              key={l.id}
              aria-hidden={!on}
              className={`min-w-0 [grid-area:1/1] motion-safe:transition-opacity motion-safe:duration-200 ${on ? "visible opacity-100" : "invisible opacity-0"}`}
            >
              <p
                className="m-0 text-[13.5px] leading-[20px] tracking-[-0.011em]"
                style={{ color: c.soft }}
              >
                {l.summary}
              </p>
              <div className="mt-3 grid gap-x-8 gap-y-3 @xl:grid-cols-2">
                <div className="min-w-0">
                  <p
                    className="m-0 text-[12px] leading-[16px] tracking-[-0.005em]"
                    style={{ color: c.faint }}
                  >
                    Does alone
                  </p>
                  <ul className="m-0 mt-1 list-none p-0">
                    {l.alone.map((item) => (
                      <li
                        key={item}
                        className="flex items-center gap-2 py-[3px] text-[13px] leading-[20px] tracking-[-0.011em]"
                        style={{ color: c.soft }}
                      >
                        <Mark ok color={c.faint} />
                        <span className="truncate">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="min-w-0">
                  <p
                    className="m-0 text-[12px] leading-[16px] tracking-[-0.005em]"
                    style={{ color: c.faint }}
                  >
                    Still asks you
                  </p>
                  <ul className="m-0 mt-1 list-none p-0">
                    {l.asks.map((item) => (
                      <li
                        key={item}
                        className="flex items-center gap-2 py-[3px] text-[13px] leading-[20px] tracking-[-0.011em]"
                        style={{ color: c.soft }}
                      >
                        <Mark ok={false} color="var(--primary)" />
                        <span className="truncate">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
