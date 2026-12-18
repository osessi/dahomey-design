"use client";

/**
 * Knob, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";
import { motion, useReducedMotion, useSpring, useTransform } from "motion/react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export interface KnobProps {
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  label?: string;
  /** Text after the number, e.g. "%" or " dB". */
  unit?: string;
  /** Format the centre readout yourself. */
  format?: (value: number) => string;
  /** ring: a progress arc. dial: a physical-looking knob with an indicator and ticks. */
  variant?: "ring" | "dial";
  size?: number;
  /** Arc colour. */
  color?: string;
  disabled?: boolean;
  theme?: "dark" | "light";
  className?: string;
}

const PALETTES = {
  dark: { text: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 50%, transparent)", track: "color-mix(in srgb, var(--foreground) 10%, transparent)", arc: "var(--foreground)", knob: "var(--surface-2)", knobEdge: "color-mix(in srgb, var(--foreground) 14%, transparent)", tick: "color-mix(in srgb, var(--foreground) 22%, transparent)", tickOn: "var(--foreground)", focus: "color-mix(in srgb, var(--foreground) 85%, transparent)" },
  light: { text: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 50%, transparent)", track: "color-mix(in srgb, var(--foreground) 10%, transparent)", arc: "var(--foreground)", knob: "var(--surface-1)", knobEdge: "color-mix(in srgb, var(--foreground) 14%, transparent)", tick: "color-mix(in srgb, var(--foreground) 20%, transparent)", tickOn: "var(--foreground)", focus: "color-mix(in srgb, var(--foreground) 85%, transparent)" },
};

const START = 135; // degrees, measured clockwise from 3 o'clock
const SWEEP = 270;

// Rounded so the server and the browser print identical coordinates (Math.cos can differ in the last digit).
const r3 = (n: number) => Math.round(n * 1000) / 1000;
const polar = (cx: number, cy: number, r: number, deg: number) => {
  const a = (deg * Math.PI) / 180;
  return [r3(cx + r * Math.cos(a)), r3(cy + r * Math.sin(a))];
};
const arcPath = (cx: number, cy: number, r: number, a0: number, a1: number) => {
  const [x0, y0] = polar(cx, cy, r, a0);
  const [x1, y1] = polar(cx, cy, r, a1);
  return `M ${x0} ${y0} A ${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1} ${y1}`;
};

export function Knob({ value, defaultValue = 50, onValueChange, min = 0, max = 100, step = 1, label = "Volume", unit = "%", format, variant = "ring", size = 128, color, disabled = false, theme: themeProp, className }: KnobProps) {
  const theme = useMode(themeProp);
  const p = PALETTES[theme];
  const reduce = Boolean(useReducedMotion());
  const [internal, setInternal] = React.useState(defaultValue);
  const v = value ?? internal;
  const frac = (v - min) / (max - min);
  const shown = useSpring(frac, { stiffness: 380, damping: 34 });
  React.useEffect(() => {
    if (reduce) shown.jump(frac);
    else shown.set(frac);
  }, [frac, shown, reduce]);
  const [active, setActive] = React.useState(false);
  const drag = React.useRef<{ y: number; start: number } | null>(null);

  const clamp = (n: number) => Math.min(max, Math.max(min, Math.round(n / step) * step));
  const set = React.useCallback(
    (n: number) => {
      const c = clamp(Number(n.toFixed(6)));
      if (value === undefined) setInternal(c);
      onValueChange?.(c);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [value, onValueChange, min, max, step],
  );

  const c = size / 2;
  const r = size / 2 - 10;
  const arcLen = (Math.PI * 2 * r * SWEEP) / 360;
  const dash = useTransform(shown, (f) => `${Math.max(0.001, f) * arcLen} ${arcLen}`);
  const angle = useTransform(shown, (f) => START + f * SWEEP);
  const thumbX = useTransform(angle, (a) => polar(c, c, r, a)[0]);
  const thumbY = useTransform(angle, (a) => polar(c, c, r, a)[1]);
  // The dial's indicator: a short line from near the rim towards the centre, following the angle.
  const indX1 = useTransform(angle, (a) => polar(c, c, r - 12, a)[0]);
  const indY1 = useTransform(angle, (a) => polar(c, c, r - 12, a)[1]);
  const indX2 = useTransform(angle, (a) => polar(c, c, r - 26, a)[0]);
  const indY2 = useTransform(angle, (a) => polar(c, c, r - 26, a)[1]);
  const arc = color ?? p.arc;
  const readout = format ? format(v) : `${Number.isInteger(step) ? Math.round(v) : v.toFixed(1)}${unit}`;
  const ticks = 21;

  return (
    <div className={cn("flex flex-col items-center select-none", className)} style={{ gap: 10, fontFamily: "var(--font-sans)", opacity: disabled ? 0.5 : 1 }}>
      <div
        role="slider"
        tabIndex={disabled ? -1 : 0}
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={v}
        aria-valuetext={readout}
        aria-disabled={disabled || undefined}
        className="relative cursor-ns-resize rounded-full outline-none focus-visible:ring-2"
        style={{ width: size, height: size, touchAction: "none", ["--tw-ring-color" as string]: p.focus }}
        onPointerDown={(e) => {
          if (disabled) return;
          (e.target as Element).setPointerCapture?.(e.pointerId);
          drag.current = { y: e.clientY, start: v };
          setActive(true);
        }}
        onPointerMove={(e) => {
          if (!drag.current) return;
          // Up increases; 200px of travel covers the whole range (Shift for fine control).
          const range = max - min;
          const delta = ((drag.current.y - e.clientY) / (e.shiftKey ? 800 : 200)) * range;
          set(drag.current.start + delta);
        }}
        onPointerUp={() => {
          drag.current = null;
          setActive(false);
        }}
        onPointerCancel={() => {
          drag.current = null;
          setActive(false);
        }}
        onWheel={(e) => {
          if (disabled) return;
          set(v + (e.deltaY < 0 ? step : -step) * (e.shiftKey ? 10 : 1));
        }}
        onKeyDown={(e) => {
          if (disabled) return;
          const big = (max - min) / 10;
          const map: Record<string, number> = { ArrowUp: v + step, ArrowRight: v + step, ArrowDown: v - step, ArrowLeft: v - step, PageUp: v + big, PageDown: v - big, Home: min, End: max };
          if (e.key in map) {
            e.preventDefault();
            set(map[e.key]);
          }
        }}
      >
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="block overflow-visible" aria-hidden="true">
          {variant === "dial" &&
            Array.from({ length: ticks }, (_, i) => {
              const a = START + (i / (ticks - 1)) * SWEEP;
              const [x0, y0] = polar(c, c, r + 2, a);
              const [x1, y1] = polar(c, c, r + (i % 5 === 0 ? 8 : 5), a);
              return <line key={i} x1={x0} y1={y0} x2={x1} y2={y1} stroke={i / (ticks - 1) <= frac + 1e-6 ? p.tickOn : p.tick} strokeWidth={i % 5 === 0 ? 1.6 : 1.1} strokeLinecap="round" style={{ transition: "stroke 0.15s ease" }} />;
            })}
          {variant === "ring" && (
            <>
              <path d={arcPath(c, c, r, START, START + SWEEP)} fill="none" stroke={p.track} strokeWidth={6} strokeLinecap="round" />
              <motion.path d={arcPath(c, c, r, START, START + SWEEP)} fill="none" stroke={arc} strokeWidth={6} strokeLinecap="round" style={{ strokeDasharray: dash }} />
              <motion.circle r={active ? 8 : 6.5} cx={thumbX} cy={thumbY} fill={arc} stroke={p.knob} strokeWidth={3} style={{ transition: "r 0.15s ease" }} />
            </>
          )}
          {variant === "dial" && (
            <>
              <circle cx={c} cy={c} r={r - 8} fill={p.knob} stroke={p.knobEdge} strokeWidth={1} />
              <circle cx={c} cy={c} r={r - 14} fill="none" stroke={p.knobEdge} strokeWidth={1} opacity={0.6} />
              <motion.line x1={indX1} y1={indY1} x2={indX2} y2={indY2} stroke={arc} strokeWidth={3} strokeLinecap="round" />
            </>
          )}
        </svg>
        {variant === "ring" && (
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <motion.span className="font-semibold tracking-[-0.02em] tabular-nums" style={{ fontSize: size * 0.19, color: p.text }} animate={{ scale: active && !reduce ? 1.06 : 1 }}>
              {readout}
            </motion.span>
          </div>
        )}
      </div>
      {/* The dial's face carries the indicator, so its value sits underneath. */}
      {variant === "dial" && (
        <motion.span className="font-semibold tracking-[-0.02em] tabular-nums" style={{ fontSize: size * 0.15, color: p.text, marginTop: -4 }} animate={{ scale: active && !reduce ? 1.06 : 1 }}>
          {readout}
        </motion.span>
      )}
      <span className="text-[12.5px] font-medium tracking-wide uppercase" style={{ color: p.muted }}>
        {label}
      </span>
    </div>
  );
}

export default Knob;
