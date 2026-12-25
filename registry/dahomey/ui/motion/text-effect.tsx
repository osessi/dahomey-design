"use client";

/*
 * Adapted from motion-primitives' TextEffect (github.com/ibelick/motion-primitives),
 * MIT License, Copyright (c) 2024 ibelick. Changes: Dahomey motion tokens,
 * a "rise" preset, reduced-motion path, the text read whole by screen readers in every mode.
 */

import { AnimatePresence, motion, type Variants } from "motion/react";
import * as React from "react";
import { cn } from "@/lib/utils";
import { DURATION, EASE } from "@/components/dahomey/motion/motion-tokens";
import { usePrefersReducedMotion } from "@/components/dahomey/motion/use-in-view";

export type TextEffectPreset = "fade" | "blur" | "rise" | "slide" | "scale";
export type TextEffectPer = "char" | "word" | "line";

const ITEM: Record<TextEffectPreset, Variants> = {
  fade: { hidden: { opacity: 0 }, visible: { opacity: 1 }, exit: { opacity: 0 } },
  blur: { hidden: { opacity: 0, filter: "blur(10px)" }, visible: { opacity: 1, filter: "blur(0px)" }, exit: { opacity: 0, filter: "blur(10px)" } },
  rise: {
    hidden: { opacity: 0, y: "0.6em", filter: "blur(6px)" },
    visible: { opacity: 1, y: 0, filter: "blur(0px)" },
    exit: { opacity: 0, y: "-0.3em", filter: "blur(6px)" },
  },
  slide: { hidden: { opacity: 0, y: "0.8em" }, visible: { opacity: 1, y: 0 }, exit: { opacity: 0, y: "0.8em" } },
  scale: { hidden: { opacity: 0, scale: 0.6 }, visible: { opacity: 1, scale: 1 }, exit: { opacity: 0, scale: 0.6 } },
};

const STEP: Record<TextEffectPer, number> = { char: 0.024, word: 0.05, line: 0.12 };

/** The pieces that animate: lines, or words and the spaces between them. */
export function segments(text: string, per: TextEffectPer): string[] {
  return per === "line" ? text.split("\n") : text.split(/(\s+)/).filter((s) => s.length > 0);
}

export type TextEffectProps = {
  children: string;
  /** What animates on its own: each character, word or line. Default "word". */
  per?: TextEffectPer;
  /** The look of the entrance. Default "rise". */
  preset?: TextEffectPreset;
  /** Element to render. Default "p". */
  as?: "p" | "span" | "h1" | "h2" | "h3" | "div";
  /** Delay before the first piece, in seconds. */
  delay?: number;
  /** Multiplies the pace of the cascade. Default 1. */
  speed?: number;
  /** Show (true) or hide with an exit cascade (false). Default true. */
  trigger?: boolean;
  onAnimationComplete?: () => void;
  className?: string;
};

/**
 * Text that writes itself in, piece by piece: by character, word or line, with a fade,
 * blur, rise, slide or scale. Screen readers get the whole text at once; under reduced
 * motion it is simply there.
 */
export function TextEffect({
  children,
  per = "word",
  preset = "rise",
  as = "p",
  delay = 0,
  speed = 1,
  trigger = true,
  onAnimationComplete,
  className,
}: TextEffectProps) {
  const reduced = usePrefersReducedMotion();
  const Tag = motion[as] as typeof motion.p;

  if (reduced) {
    const Plain = as;
    return trigger ? (
      <Plain data-slot="text-effect" className={cn(per === "line" && "whitespace-pre-line", className)}>
        {children}
      </Plain>
    ) : null;
  }

  const step = STEP[per] / speed;
  const container: Variants = {
    hidden: {},
    visible: { transition: { staggerChildren: step, delayChildren: delay } },
    exit: { transition: { staggerChildren: step / 2, staggerDirection: -1 } },
  };
  const item: Variants = {
    ...ITEM[preset],
    visible: { ...(ITEM[preset].visible as object), transition: { duration: DURATION.slow / speed, ease: EASE.arrive } },
    exit: { ...(ITEM[preset].exit as object), transition: { duration: DURATION.fast, ease: EASE.exit } },
  };

  return (
    <AnimatePresence mode="popLayout">
      {trigger && (
        <Tag
          data-slot="text-effect"
          className={className}
          initial="hidden"
          animate="visible"
          exit="exit"
          variants={container}
          onAnimationComplete={(name) => name === "visible" && onAnimationComplete?.()}
        >
          <span className="sr-only">{children}</span>
          {segments(children, per).map((segment, i) =>
            per === "line" ? (
              <motion.span key={i} aria-hidden="true" className="block" variants={item}>
                {segment}
              </motion.span>
            ) : per === "word" ? (
              /\s/.test(segment) ? (
                <span key={i} aria-hidden="true" className="whitespace-pre">
                  {segment}
                </span>
              ) : (
                <motion.span key={i} aria-hidden="true" className="inline-block whitespace-pre" variants={item}>
                  {segment}
                </motion.span>
              )
            ) : (
              <span key={i} aria-hidden="true" className="inline-block whitespace-pre">
                {[...segment].map((char, j) => (
                  <motion.span key={j} className="inline-block whitespace-pre" variants={item}>
                    {char}
                  </motion.span>
                ))}
              </span>
            ),
          )}
        </Tag>
      )}
    </AnimatePresence>
  );
}
