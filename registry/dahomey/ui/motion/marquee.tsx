"use client";

import { motion, useAnimationFrame, useMotionValue, useSpring } from "motion/react";
import * as React from "react";
import { cn } from "@/lib/utils";
import { useInView, usePrefersReducedMotion } from "@/components/dahomey/motion/use-in-view";

export type MarqueeProps = {
  children: React.ReactNode;
  /** Pixels per second. Default 40. */
  speed?: number;
  /** Run right to left (default) or the other way; bottom to top or the other way when vertical. */
  reverse?: boolean;
  /** Scroll vertically. Default false. */
  vertical?: boolean;
  /** Slow to a stop under the pointer or keyboard focus, then pick up again. Default true. */
  pauseOnHover?: boolean;
  /** Fade the content out at both ends. Default true. */
  fade?: boolean;
  /** Gap between items and between copies, in pixels. Default 16. */
  gap?: number;
  /** Accessible name of the strip. */
  label?: string;
  className?: string;
};

/**
 * An endless strip: logos, testimonials, tags. It runs at a constant speed, eases to a
 * stop under the pointer or focus and picks up again, and rests off screen. The copies
 * that close the loop are hidden from screen readers. Under reduced motion the strip is
 * still and scrolls by hand.
 */
export function Marquee({ children, speed = 40, reverse = false, vertical = false, pauseOnHover = true, fade = true, gap = 16, label, className }: MarqueeProps) {
  const root = React.useRef<HTMLDivElement>(null);
  const copy = React.useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();
  const { visible } = useInView(root, { threshold: 0 });
  const [size, setSize] = React.useState(0);
  const [copies, setCopies] = React.useState(2);
  const offset = useMotionValue(0);
  const [held, setHeld] = React.useState(false);
  const pace = useSpring(1, { stiffness: 120, damping: 24 });

  React.useEffect(() => {
    pace.set(held ? 0 : 1);
  }, [held, pace]);

  React.useEffect(() => {
    const strip = copy.current;
    const box = root.current;
    if (!strip || !box || typeof ResizeObserver === "undefined") return;
    const measure = () => {
      const one = (vertical ? strip.offsetHeight : strip.offsetWidth) + gap;
      const room = vertical ? box.offsetHeight : box.offsetWidth;
      setSize(one);
      setCopies(one > 0 ? Math.max(2, Math.ceil(room / one) + 1) : 2);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(strip);
    observer.observe(box);
    return () => observer.disconnect();
  }, [vertical, gap]);

  useAnimationFrame((_, delta) => {
    if (reduced || !visible || size <= 0) return;
    const move = ((speed * Math.min(delta, 64)) / 1000) * pace.get() * (reverse ? 1 : -1);
    let next = offset.get() + move;
    if (next <= -size) next += size;
    if (next > 0) next -= size;
    offset.set(next);
  });

  const mask = fade
    ? vertical
      ? "linear-gradient(to bottom, transparent, #000 12%, #000 88%, transparent)"
      : "linear-gradient(to right, transparent, #000 10%, #000 90%, transparent)"
    : undefined;

  return (
    <div
      ref={root}
      role={label ? "region" : undefined}
      aria-label={label}
      tabIndex={reduced ? 0 : undefined}
      data-slot="marquee"
      className={cn("relative flex", vertical ? "flex-col" : "flex-row", reduced ? (vertical ? "overflow-y-auto" : "overflow-x-auto") : "overflow-hidden", className)}
      style={{ maskImage: mask, WebkitMaskImage: mask }}
      onPointerEnter={pauseOnHover ? () => setHeld(true) : undefined}
      onPointerLeave={pauseOnHover ? () => setHeld(false) : undefined}
      onFocus={pauseOnHover ? () => setHeld(true) : undefined}
      onBlur={pauseOnHover ? () => setHeld(false) : undefined}
    >
      <motion.div className={cn("flex shrink-0", vertical ? "flex-col" : "flex-row")} style={{ [vertical ? "y" : "x"]: offset, gap }}>
        {Array.from({ length: reduced ? 1 : copies }, (_, i) => (
          <div
            key={i}
            ref={i === 0 ? copy : undefined}
            aria-hidden={i > 0 || undefined}
            inert={i > 0 || undefined}
            className={cn("flex shrink-0", vertical ? "flex-col" : "flex-row")}
            style={{ gap }}
          >
            {children}
          </div>
        ))}
      </motion.div>
    </div>
  );
}
