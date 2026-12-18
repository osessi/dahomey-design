"use client";

/**
 * Tally, from Crucible (https://crucibleui.com).
 * Copyright (c) 2026 Crucible (crucibleui.com). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { motion, type HTMLMotionProps, type Variants } from "motion/react";
import * as React from "react";

import { cn } from "@/lib/utils";
import { useReducedMotion } from "./hooks/use-reduced-motion";

export interface TallyProps
  extends Omit<HTMLMotionProps<"span">, "children" | "initial" | "whileInView" | "viewport" | "transition"> {
  /** The number counted up (or down) to. */
  value: number;
  /** Starting value each digit drum spins up (or down) from. @default 0 */
  start?: number;
  /** Decimal places to show. @default 0 */
  decimals?: number;
  /** BCP 47 locale passed to Intl.NumberFormat. @default "en-US" */
  locale?: string;
  /** Extra Intl.NumberFormat options, e.g. `{ style: "currency", currency: "USD" }`. */
  formatOptions?: Intl.NumberFormatOptions;
  /** Seconds each digit drum takes to settle. @default 1.4 */
  duration?: number;
  /** Seconds between each digit's settle, tail to head. @default 0.06 */
  stagger?: number;
  /** Seconds before the count-up starts. */
  delay?: number;
  /** Re-run every time the number re-enters the viewport (default: once). */
  repeat?: boolean;
  /** Color the digits settle to. @default "#ffffff" */
  color?: string;
  /** Hex hue of the entry cast, bloom, backlight and baseline glint. @default "#93c5fd" (cool white-blue) */
  tint?: string;
  /** Bloom on each drum plus the breathing backlight (and the static halo under reduced motion). Turn off for small, dense, or colored-chip readouts. @default true */
  glow?: boolean;
  /** The glint that sweeps the baseline as the value settles (a static rule under reduced motion). @default true */
  glint?: boolean;
  /** Cylinder shading over each drum face. Turn off on solid color fills (badges, chips), where it reads as a grey box. @default true */
  shade?: boolean;
}

const DIGIT_ROWS = "0123456789".split("");

/** Default palette: a cool white-blue cast (blue-200) over a blue-300 glow. */
const DEFAULT_CAST = "191,219,254";
const DEFAULT_GLOW = "147,197,253";

/** "r,g,b" for a #rgb / #rrggbb hex, or null if it can't be parsed. */
function rgbOf(hex: string | undefined): string | null {
  if (!hex) return null;
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return null;
  const h = m[1].length === 3 ? [...m[1]].map((c) => c + c).join("") : m[1];
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)).join(",");
}

/** Vertical cylinder shading painted over each drum face: dark at the top and
 *  bottom of the slot with a faint specular band above centre. Over the dark
 *  stage the dark stops vanish; over the bright digit they carve a curved,
 *  machined drum surface behind the slot. Slate-tinted so the shade stays cool. */
const DRUM_FACE =
  "linear-gradient(to bottom," +
  "color-mix(in srgb, var(--background) 55%, transparent) 0%," +
  "color-mix(in srgb, var(--background) 0%, transparent) 26%," +
  "color-mix(in srgb, var(--foreground) 5%, transparent) 43%," +
  "color-mix(in srgb, var(--background) 0%, transparent) 60%," +
  "color-mix(in srgb, var(--background) 60%, transparent) 100%)";

/** Soft top/bottom fade so digits read as emerging from behind a slot lip
 *  (and incoming/outgoing digits dissolve at the slot edges as the drum turns). */
const SLOT_MASK = "linear-gradient(to bottom, transparent 0%, var(--background) 11%, var(--background) 89%, transparent 100%)";

function formatValue(
  value: number,
  decimals: number,
  locale: string | undefined,
  options?: Intl.NumberFormatOptions
): string {
  return new Intl.NumberFormat(locale, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
    ...options,
  }).format(value);
}

/**
 * Tally — a count-up number built from odometer-style digit drums. Each drum
 * enters carrying a cool white-blue cast and a soft bloom, then springs to its
 * seated digit and cools to white — the leading drum flaring brightest as it
 * seats. A vertical cylinder-shade and a slot fade give every drum physical
 * depth behind its window, a low backlight breathes under the readout, and a
 * glow sweep races along the baseline the instant the value settles. Falls back
 * to the correct static number (softly backlit, faint rest glow) under reduced
 * motion.
 */
export function Tally({
  value,
  start = 0,
  decimals = 0,
  locale = "en-US",
  formatOptions,
  duration = 1.4,
  stagger = 0.06,
  delay = 0,
  repeat = false,
  color = "var(--foreground)",
  tint,
  glow = true,
  glint = true,
  shade = true,
  className,
  ...props
}: TallyProps) {
  const reducedMotion = useReducedMotion();
  const tintRgb = rgbOf(tint);
  const castRgb = tintRgb ?? DEFAULT_CAST;
  const glowRgb = tintRgb ?? DEFAULT_GLOW;
  const CAST = `rgb(${castRgb})`;
  const cast = (a: number) => `rgba(${castRgb},${a})`;
  const halo = (a: number) => `rgba(${glowRgb},${a})`;
  const noBloom = "drop-shadow(0 0 0px rgba(0,0,0,0))";
  const targetStr = React.useMemo(
    () => formatValue(value, decimals, locale, formatOptions),
    [value, decimals, locale, formatOptions]
  );
  const chars = React.useMemo(() => [...targetStr], [targetStr]);
  const totalDigits = React.useMemo(() => (targetStr.match(/[0-9]/g) ?? []).length, [targetStr]);
  // Right-aligned so each drum starts on the matching digit of `start` (or "0" beyond its length).
  const startDigitsFromEnd = React.useMemo(() => {
    const startStr = formatValue(start, decimals, locale, formatOptions);
    return (startStr.match(/[0-9]/g) ?? []).reverse();
  }, [start, decimals, locale, formatOptions]);

  if (reducedMotion) {
    return (
      <motion.span
        data-crucible="tally"
        role="img"
        className={cn("relative isolate inline-flex items-baseline tabular-nums", className)}
        aria-label={targetStr}
        {...props}
      >
        {glow && (
          <span
            aria-hidden
            className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[150%] w-[130%] -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{
              background: `radial-gradient(ellipse at center, ${halo(0.12)}, ${halo(0)} 70%)`,
              filter: "blur(6px)",
            }}
          />
        )}
        <span aria-hidden style={{ color, textShadow: glow ? `0 0 8px ${cast(0.14)}` : undefined }}>
          {targetStr}
        </span>
        {glint && (
          <span
            aria-hidden
            className="pointer-events-none absolute -bottom-1 left-0 h-[2px] w-full rounded-full"
            style={{
              background: `linear-gradient(90deg, transparent, ${cast(0.5)}, transparent)`,
              boxShadow: `none`,
            }}
          />
        )}
      </motion.span>
    );
  }

  type DrumCustom = { digit: number; startDigit: number; isLead: boolean };

  // Bloom lives on a non-clipping wrapper so the drop-shadow escapes the slot
  // clip. Lead digit flares brightest right as it seats, then cools to a faint
  // resting halo; supporting digits swell more gently.
  const bloomVariants: Variants = glow
    ? {
        hidden: { filter: `drop-shadow(0 0 9px ${halo(0.5)})` },
        visible: (custom: DrumCustom) => ({
          filter: custom.isLead
            ? [`drop-shadow(0 0 9px ${halo(0.5)})`, `drop-shadow(0 0 20px ${cast(0.95)})`, `drop-shadow(0 0 6px ${cast(0.12)})`]
            : [`drop-shadow(0 0 9px ${halo(0.45)})`, `drop-shadow(0 0 11px ${cast(0.5)})`, `drop-shadow(0 0 5px ${cast(0.1)})`],
          transition: { duration, ease: "easeOut", times: custom.isLead ? [0, 0.85, 1] : [0, 0.55, 1] },
        }),
      }
    : { hidden: { filter: noBloom }, visible: { filter: noBloom } };

  const drumVariants: Variants = {
    hidden: (custom: DrumCustom) => ({ y: `-${custom.startDigit}em`, color: CAST }),
    visible: (custom: DrumCustom) => ({
      y: `-${custom.digit}em`,
      color,
      transition: {
        // Spring the reel so it overshoots a hair and settles — the drum's over-roll.
        y: { type: "spring", duration, bounce: 0.2 },
        color: { duration: duration * 0.75, ease: "easeOut" },
      },
    }),
  };

  const glyphVariants: Variants = {
    hidden: { opacity: 0, y: "0.25em", color: CAST },
    visible: {
      opacity: 1,
      y: "0em",
      color,
      transition: { duration: duration * 0.45, ease: "easeOut" },
    },
  };

  // A bright hotspot sweeping across a mostly-transparent bar: a glint racing
  // the baseline, not a flat line. Fades in as it enters, out as it leaves.
  const underlineVariants: Variants = {
    hidden: { opacity: 0, backgroundPositionX: "120%" },
    visible: {
      opacity: [0, 1, 1, 0],
      backgroundPositionX: ["120%", "-20%"],
      transition: {
        delay: duration * 0.82,
        duration: 0.8,
        ease: "easeOut",
        opacity: { delay: duration * 0.82, duration: 0.8, times: [0, 0.18, 0.6, 1] },
      },
    },
  };

  return (
    <motion.span
      data-crucible="tally"
      role="img"
      className={cn("relative isolate inline-flex items-baseline tabular-nums", className)}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: !repeat, amount: 0.6 }}
      transition={{ staggerChildren: stagger, delayChildren: delay }}
      aria-label={targetStr}
      {...props}
    >
      <style>{`
        @keyframes crucible-tally-breathe {
          0%, 100% { opacity: 0.32; transform: translate(-50%, -50%) scale(0.96); }
          50% { opacity: 0.68; transform: translate(-50%, -50%) scale(1.05); }
        }
        [data-crucible="tally"] .tally-backlight {
          animation: crucible-tally-breathe 6s ease-in-out infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          [data-crucible="tally"] .tally-backlight { animation: none; opacity: 0.4; }
        }
      `}</style>

      {/* Idle life: a low backlight that breathes under the readout. */}
      {glow && (
        <span
          aria-hidden
          className="tally-backlight pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[150%] w-[130%] -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{
            background: `radial-gradient(ellipse at center, ${halo(0.16)}, ${halo(0)} 70%)`,
            filter: "blur(6px)",
          }}
        />
      )}

      {(() => {
        let digitsSeen = 0;
        return chars.map((char, i) => {
          const digit = Number(char);
          const isDigit = /[0-9]/.test(char) && !Number.isNaN(digit);
          if (!isDigit) {
            return (
              <motion.span key={i} aria-hidden variants={glyphVariants} className="inline-block">
                {char}
              </motion.span>
            );
          }
          const distanceFromEnd = totalDigits - digitsSeen - 1;
          const isLead = digitsSeen === 0;
          digitsSeen += 1;
          const startDigit = Number(startDigitsFromEnd[distanceFromEnd] ?? "0");
          const custom: DrumCustom = { digit, startDigit, isLead };
          return (
            // Outer wrapper carries the bloom: it has no clip/mask, so the
            // drop-shadow glow spreads freely past the slot.
            <motion.span
              key={i}
              aria-hidden
              custom={custom}
              variants={bloomVariants}
              className="inline-block align-baseline will-change-[filter]"
            >
              <span
                // clip-path (not overflow:hidden) clips the reel: overflow other
                // than visible re-baselines an inline-block to its bottom margin
                // edge, floating digits ~0.2em above sibling "$"/","/"." glyphs.
                // The invisible in-flow strut supplies the true text baseline
                // (and the digit's natural width), and lineHeight:1em sizes the
                // cell to exactly one reel row so neighbors never peek through.
                // The mask fades the slot lips for drum depth.
                className="relative inline-block align-baseline"
                style={{
                  lineHeight: "1em",
                  clipPath: "inset(0)",
                  maskImage: SLOT_MASK,
                  WebkitMaskImage: SLOT_MASK,
                }}
              >
                <span className="invisible">{char}</span>
                <motion.span
                  custom={custom}
                  variants={drumVariants}
                  className="absolute inset-x-0 top-0 flex flex-col items-center will-change-transform"
                >
                  {DIGIT_ROWS.map((d) => (
                    <span key={d} className="block text-center" style={{ height: "1em", lineHeight: "1em" }}>
                      {d}
                    </span>
                  ))}
                </motion.span>
                {/* Cylinder shade over the drum face: machined depth behind the slot. */}
                {shade && (
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-0"
                    style={{ background: DRUM_FACE }}
                  />
                )}
              </span>
            </motion.span>
          );
        });
      })()}

      {glint && (
        <motion.span
          aria-hidden
          variants={underlineVariants}
          className="pointer-events-none absolute -bottom-1 left-0 h-[2px] w-full rounded-full"
          style={{
            background: `linear-gradient(90deg, transparent 0%, transparent 38%, ${cast(0.95)} 50%, transparent 62%, transparent 100%)`,
            backgroundSize: "250% 100%",
            boxShadow: `none`,
          }}
        />
      )}
    </motion.span>
  );
}
