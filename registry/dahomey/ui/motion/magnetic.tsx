"use client";

import { motion, useSpring, type MotionValue } from "motion/react";
import * as React from "react";
import { cn } from "@/lib/utils";
import { SPRING } from "@/components/dahomey/motion/motion-tokens";
import { usePrefersReducedMotion } from "@/components/dahomey/motion/use-in-view";

export type MagneticProps = {
  children: React.ReactNode;
  /** Share of the pointer's offset the element follows, 0 to 1. Default 0.35. */
  strength?: number;
  /** Extra pull on what is wrapped in `MagneticInner`, for depth: the label moves further than its button. Default 0.15. */
  depth?: number;
  /** Distance in pixels around the element where the pull starts. Default 24. */
  field?: number;
  /** Furthest travel, in pixels. Default 14. */
  max?: number;
  className?: string;
};

type Inner = { x: MotionValue<number>; y: MotionValue<number> };
const InnerContext = React.createContext<Inner | null>(null);

const clamp = (v: number, m: number) => Math.max(-m, Math.min(m, v));

/**
 * Pulls its child toward the pointer as it comes near, then lets it spring back when the
 * pointer leaves: buttons, icons, avatars. Wrap a label in `MagneticInner` and it travels
 * a little further, for depth. Only with a precise pointer (mouse, trackpad); touch, keyboard and reduced
 * motion get the element as is.
 */
export function Magnetic({ children, strength = 0.35, depth = 0.15, field = 24, max = 14, className }: MagneticProps) {
  const reduced = usePrefersReducedMotion();
  const x = useSpring(0, SPRING.magnet);
  const y = useSpring(0, SPRING.magnet);
  const ix = useSpring(0, SPRING.magnet);
  const iy = useSpring(0, SPRING.magnet);
  const box = React.useRef<HTMLSpanElement>(null);
  const inner = React.useMemo(() => ({ x: ix, y: iy }), [ix, iy]);

  const move = (event: React.PointerEvent) => {
    if (reduced || event.pointerType !== "mouse" || !box.current) return;
    const rect = box.current.getBoundingClientRect();
    const dx = event.clientX - (rect.left + rect.width / 2);
    const dy = event.clientY - (rect.top + rect.height / 2);
    x.set(clamp(dx * strength, max));
    y.set(clamp(dy * strength, max));
    ix.set(clamp(dx * depth, max * 0.6));
    iy.set(clamp(dy * depth, max * 0.6));
  };
  const leave = () => {
    x.set(0);
    y.set(0);
    ix.set(0);
    iy.set(0);
  };

  return (
    <span
      ref={box}
      data-slot="magnetic"
      className={cn("inline-block", className)}
      // The field: padding widens the hit area, the negative margin keeps the layout as it was.
      style={{ padding: field, margin: -field }}
      onPointerMove={move}
      onPointerLeave={leave}
    >
      <motion.span className="inline-block" style={{ x, y }}>
        <InnerContext.Provider value={inner}>{children}</InnerContext.Provider>
      </motion.span>
    </span>
  );
}

/** The part of a `Magnetic` child that travels further, e.g. a button's label or icon. */
export function MagneticInner({ children, className }: { children: React.ReactNode; className?: string }) {
  const inner = React.useContext(InnerContext);
  return (
    <motion.span className={cn("inline-block", className)} style={inner ? { x: inner.x, y: inner.y } : undefined}>
      {children}
    </motion.span>
  );
}
