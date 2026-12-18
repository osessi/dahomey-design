"use client";

/**
 * Dual Range Slider, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export interface DualRangeSliderProps {
  min?: number;
  max?: number;
  step?: number;
  /** Smallest allowed distance between the two handles. */
  minGap?: number;
  value?: [number, number];
  defaultValue?: [number, number];
  onValueChange?: (value: [number, number]) => void;
  /** Called once a drag or edit ends. */
  onValueCommit?: (value: [number, number]) => void;
  /** Counts per bucket, drawn as bars behind the track; the bars inside the range light up. */
  histogram?: number[];
  label?: string;
  /** Text before the numbers, e.g. "$". */
  prefix?: string;
  suffix?: string;
  /** Shows "n results" from the histogram. */
  showCount?: boolean;
  /** Show the Min / Max number fields. */
  inputs?: boolean;
  theme?: "dark" | "light";
  className?: string;
}

const PALETTES = {
  dark: {
    text: "var(--foreground)",
    muted: "color-mix(in srgb, var(--foreground) 50%, transparent)",
    faint: "color-mix(in srgb, var(--foreground) 30%, transparent)",
    panel: "var(--surface-1)",
    border: "color-mix(in srgb, var(--foreground) 10%, transparent)",
    track: "color-mix(in srgb, var(--foreground) 10%, transparent)",
    fill: "var(--foreground)",
    bar: "color-mix(in srgb, var(--foreground) 10%, transparent)",
    barOn: "color-mix(in srgb, var(--foreground) 55%, transparent)",
    thumb: "var(--foreground)",
    thumbEdge: "var(--surface-1)",
    input: "color-mix(in srgb, var(--foreground) 4%, transparent)",
    inputBorder: "color-mix(in srgb, var(--foreground) 12%, transparent)",
    focus: "color-mix(in srgb, var(--foreground) 85%, transparent)",
    tip: "var(--foreground)",
    onTip: "var(--background)",
  },
  light: {
    text: "var(--foreground)",
    muted: "color-mix(in srgb, var(--foreground) 50%, transparent)",
    faint: "color-mix(in srgb, var(--foreground) 30%, transparent)",
    panel: "var(--surface-1)",
    border: "color-mix(in srgb, var(--foreground) 10%, transparent)",
    track: "color-mix(in srgb, var(--foreground) 10%, transparent)",
    fill: "var(--foreground)",
    bar: "color-mix(in srgb, var(--foreground) 8%, transparent)",
    barOn: "color-mix(in srgb, var(--foreground) 50%, transparent)",
    thumb: "var(--surface-1)",
    thumbEdge: "var(--foreground)",
    input: "var(--surface-1)",
    inputBorder: "color-mix(in srgb, var(--foreground) 14%, transparent)",
    focus: "color-mix(in srgb, var(--foreground) 85%, transparent)",
    tip: "var(--foreground)",
    onTip: "var(--surface-1)",
  },
};

// A believable price distribution: most listings in the low-middle, a long tail.
const DEFAULT_HISTOGRAM = [
  3, 6, 11, 18, 26, 34, 41, 45, 47, 44, 40, 37, 33, 31, 28, 27, 24, 20, 18, 17,
  15, 13, 12, 10, 9, 9, 8, 7, 6, 6, 5, 4, 4, 3, 3, 2, 2, 2, 1, 1,
];

export function DualRangeSlider({
  min = 0,
  max = 1000,
  step = 10,
  minGap = 50,
  value,
  defaultValue = [180, 620],
  onValueChange,
  onValueCommit,
  histogram = DEFAULT_HISTOGRAM,
  label = "Price range",
  prefix = "$",
  suffix = "",
  showCount = true,
  inputs = true,
  theme: themeProp,
  className,
}: DualRangeSliderProps) {
  const theme = useMode(themeProp);
  const p = PALETTES[theme];
  const uid = React.useId();
  const reduce = Boolean(useReducedMotion());
  const [internal, setInternal] =
    React.useState<[number, number]>(defaultValue);
  const [lo, hi] = value ?? internal;
  const trackRef = React.useRef<HTMLDivElement>(null);
  const drag = React.useRef<{
    mode: 0 | 1 | "both";
    x: number;
    start: [number, number];
  } | null>(null);
  const [dragging, setDragging] = React.useState<0 | 1 | "both" | null>(null);
  const [focused, setFocused] = React.useState<0 | 1 | null>(null);
  const [draft, setDraft] = React.useState<{ i: 0 | 1; text: string } | null>(
    null,
  );

  const span = max - min;
  const pct = (v: number) => ((v - min) / span) * 100;
  const snap = (v: number) => Math.round((v - min) / step) * step + min;
  const fmt = (v: number) => `${prefix}${v.toLocaleString("en-US")}${suffix}`;

  const set = (next: [number, number]) => {
    if (value === undefined) setInternal(next);
    onValueChange?.(next);
  };
  // Move one handle, keeping it inside the bounds and at least minGap from the other.
  const move = (i: 0 | 1, v: number, from: [number, number] = [lo, hi]) => {
    const n = snap(v);
    const next: [number, number] =
      i === 0
        ? [Math.max(min, Math.min(n, from[1] - minGap)), from[1]]
        : [from[0], Math.min(max, Math.max(n, from[0] + minGap))];
    if (next[0] !== lo || next[1] !== hi) set(next);
    return next;
  };

  const toValue = (clientX: number) => {
    const r = trackRef.current!.getBoundingClientRect();
    return min + Math.min(1, Math.max(0, (clientX - r.left) / r.width)) * span;
  };

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    e.preventDefault();
    const v = toValue(e.clientX);
    const target = (e.target as HTMLElement)
      .closest("[data-part]")
      ?.getAttribute("data-part");
    // Grabbing the filled part moves the whole range; elsewhere, the nearer handle jumps there.
    const mode: 0 | 1 | "both" =
      target === "lo"
        ? 0
        : target === "hi"
          ? 1
          : target === "fill"
            ? "both"
            : Math.abs(v - lo) <= Math.abs(v - hi)
              ? 0
              : 1;
    trackRef.current!.setPointerCapture(e.pointerId);
    drag.current = { mode, x: e.clientX, start: [lo, hi] };
    setDragging(mode);
    if (mode !== "both" && target !== "lo" && target !== "hi") move(mode, v);
    (
      trackRef.current!.querySelector(
        `[data-part="${mode === 1 ? "hi" : "lo"}"]`,
      ) as HTMLElement | null
    )?.focus({ preventScroll: true });
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    if (d.mode === "both") {
      const r = trackRef.current!.getBoundingClientRect();
      const width = d.start[1] - d.start[0];
      const shift =
        snap(d.start[0] + ((e.clientX - d.x) / r.width) * span) - d.start[0];
      const a = Math.max(min, Math.min(max - width, d.start[0] + shift));
      if (a !== lo) set([a, a + width]);
    } else move(d.mode, toValue(e.clientX));
  };
  const endDrag = () => {
    if (!drag.current) return;
    drag.current = null;
    setDragging(null);
    onValueCommit?.([lo, hi]);
  };

  const onKey = (i: 0 | 1) => (e: React.KeyboardEvent) => {
    const big = Math.max(step, span / 10);
    const cur = i === 0 ? lo : hi;
    const map: Record<string, number> = {
      ArrowLeft: cur - step,
      ArrowDown: cur - step,
      ArrowRight: cur + step,
      ArrowUp: cur + step,
      PageDown: cur - big,
      PageUp: cur + big,
      Home: min,
      End: max,
    };
    if (!(e.key in map)) return;
    e.preventDefault();
    const next = move(i, map[e.key]);
    onValueCommit?.(next);
  };

  const commitDraft = () => {
    if (!draft) return;
    const n = Number(draft.text.replace(/[^\d.-]/g, ""));
    setDraft(null);
    // Move first: `onValueCommit?.(move(...))` would skip the move when there's no callback.
    if (draft.text.trim() !== "" && Number.isFinite(n)) {
      const next = move(draft.i, n);
      onValueCommit?.(next);
    }
  };

  const bins = histogram.length;
  const barMax = Math.max(1, ...histogram);
  const count = histogram.reduce((sum, c, b) => {
    const center = min + ((b + 0.5) / bins) * span;
    return center >= lo && center <= hi ? sum + c : sum;
  }, 0);

  return (
    <div
      className={cn("flex w-full flex-col", className)}
      style={{
        gap: 14,
        padding: 18,
        borderRadius: 12,
        background: p.panel,
        border: `1px solid ${p.border}`,
        fontFamily: "var(--font-sans)",
        color: p.text,
      }}
    >
      <div className="flex items-baseline justify-between" style={{ gap: 12 }}>
        <span id={`${uid}-label`} className="text-[14px] font-semibold">
          {label}
        </span>
        {showCount && (
          <span
            className="flex items-baseline text-[12.5px] tabular-nums"
            style={{ color: p.muted, gap: 4 }}
            aria-live="polite"
          >
            <span
              className="relative inline-grid overflow-hidden"
              style={{ color: p.text }}
            >
              <AnimatePresence initial={false} mode="popLayout">
                <motion.span
                  key={count}
                  className="col-start-1 row-start-1 font-medium"
                  initial={reduce ? false : { y: 8, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={reduce ? undefined : { y: -8, opacity: 0 }}
                  transition={{ duration: 0.18 }}
                >
                  {count}
                </motion.span>
              </AnimatePresence>
            </span>
            results
          </span>
        )}
      </div>

      <div style={{ padding: "0 9px" }}>
        {bins > 0 && (
          <div
            className="flex items-end"
            aria-hidden="true"
            style={{ height: 64, gap: 2 }}
          >
            {histogram.map((c, b) => {
              const center = min + ((b + 0.5) / bins) * span;
              const on = center >= lo && center <= hi;
              return (
                <span
                  key={b}
                  className="flex-1"
                  style={{
                    height: `${Math.max(4, (c / barMax) * 100)}%`,
                    borderRadius: "3px 3px 1px 1px",
                    background: on ? p.barOn : p.bar,
                    transition: "background 0.2s ease",
                  }}
                />
              );
            })}
          </div>
        )}
        <div
          ref={trackRef}
          className="relative cursor-pointer touch-none select-none"
          style={{ height: 28 }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
        >
          <span
            className="absolute inset-x-0 top-1/2 -translate-y-1/2 rounded-full"
            style={{ height: 4, background: p.track }}
          />
          {/* The whole height between the handles is grabbable, not just the thin line. */}
          <span
            data-part="fill"
            className="absolute inset-y-0 flex items-center"
            style={{
              left: `${pct(lo)}%`,
              width: `${pct(hi) - pct(lo)}%`,
              cursor: dragging === "both" ? "grabbing" : "grab",
            }}
          >
            <span
              className="w-full rounded-full"
              style={{
                height: dragging === "both" ? 6 : 4,
                background: p.fill,
                transition: "height 0.15s ease",
              }}
            />
          </span>
          {([0, 1] as const).map((i) => {
            const v = i === 0 ? lo : hi;
            const active =
              dragging === i || dragging === "both" || focused === i;
            return (
              <span
                key={i}
                data-part={i === 0 ? "lo" : "hi"}
                role="slider"
                tabIndex={0}
                aria-labelledby={`${uid}-label`}
                aria-label={i === 0 ? "Minimum" : "Maximum"}
                aria-valuemin={i === 0 ? min : lo + minGap}
                aria-valuemax={i === 0 ? hi - minGap : max}
                aria-valuenow={v}
                aria-valuetext={fmt(v)}
                onKeyDown={onKey(i)}
                onFocus={(e) =>
                  e.currentTarget.matches(":focus-visible") && setFocused(i)
                }
                onBlur={() => setFocused(null)}
                className="absolute top-1/2 rounded-full outline-none"
                style={{
                  left: `${pct(v)}%`,
                  width: 20,
                  height: 20,
                  marginLeft: -10,
                  marginTop: -10,
                  zIndex: dragging === i ? 3 : 2,
                  cursor: dragging === i ? "grabbing" : "grab",
                }}
              >
                <motion.span
                  className="absolute inset-0 rounded-full"
                  style={{
                    background: p.thumb,
                    border: `2px solid ${p.thumbEdge}`,
                    boxShadow: `0 0 0 1px ${p.fill}, var(--foreground) 30%, transparent)`,
                  }}
                  animate={{ scale: active && !reduce ? 1.18 : 1 }}
                  transition={{ type: "spring", stiffness: 600, damping: 30 }}
                />
                <AnimatePresence>
                  {active && (
                    <motion.span
                      className="pointer-events-none absolute bottom-full left-1/2 flex justify-center"
                      style={{ width: 0, marginBottom: 10 }}
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 4 }}
                      transition={{ duration: reduce ? 0 : 0.14 }}
                    >
                      <span
                        className="text-[11.5px] font-semibold whitespace-nowrap tabular-nums"
                        style={{
                          padding: "3px 7px",
                          borderRadius: 6,
                          background: p.tip,
                          color: p.onTip,
                        }}
                      >
                        {fmt(v)}
                      </span>
                    </motion.span>
                  )}
                </AnimatePresence>
              </span>
            );
          })}
        </div>
        <div
          className="flex justify-between text-[11.5px] tabular-nums"
          style={{ color: p.faint, marginTop: 2 }}
        >
          <span>{fmt(min)}</span>
          <span>{fmt(max)}+</span>
        </div>
      </div>

      {inputs && (
        <div className="flex items-center" style={{ gap: 10 }}>
          {([0, 1] as const).map((i) => (
            <React.Fragment key={i}>
              {i === 1 && (
                <span
                  aria-hidden="true"
                  style={{ width: 10, height: 1, background: p.faint }}
                />
              )}
              <label
                className="flex flex-1 flex-col rounded-xl focus-within:ring-2"
                style={{
                  padding: "7px 12px",
                  background: p.input,
                  border: `1px solid ${p.inputBorder}`,
                  gap: 1,
                  ["--tw-ring-color" as string]: p.focus,
                }}
              >
                <span
                  className="text-[11px] font-medium"
                  style={{ color: p.muted }}
                >
                  {i === 0 ? "Min" : "Max"}
                </span>
                <span
                  className="flex items-baseline text-[14px] font-medium tabular-nums"
                  style={{ gap: 1 }}
                >
                  {prefix && <span style={{ color: p.muted }}>{prefix}</span>}
                  <input
                    inputMode="numeric"
                    value={
                      draft?.i === i ? draft.text : String(i === 0 ? lo : hi)
                    }
                    onFocus={(e) => e.target.select()}
                    onChange={(e) => setDraft({ i, text: e.target.value })}
                    onBlur={commitDraft}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") e.currentTarget.blur();
                      if (e.key === "Escape") {
                        setDraft(null);
                        requestAnimationFrame(() =>
                          (e.target as HTMLInputElement).blur(),
                        );
                      }
                    }}
                    className="w-full min-w-0 border-none bg-transparent outline-none"
                    style={{ color: p.text }}
                    aria-label={i === 0 ? "Minimum price" : "Maximum price"}
                  />
                  {suffix && <span style={{ color: p.muted }}>{suffix}</span>}
                </span>
              </label>
            </React.Fragment>
          ))}
        </div>
      )}
    </div>
  );
}

export default DualRangeSlider;
