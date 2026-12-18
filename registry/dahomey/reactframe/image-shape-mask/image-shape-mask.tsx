"use client";

/**
 * Image Shape Mask, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as React from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export type MaskShape = "circle" | "squircle" | "arch" | "hexagon" | "flower" | "blob" | "diamond";

// Each shape is an inside-test on a unit box centred at 0 (x, y in -0.5…0.5, y down).
const INSIDE: Record<MaskShape, (x: number, y: number) => boolean> = {
  circle: (x, y) => x * x + y * y <= 0.25,
  squircle: (x, y) => Math.pow(Math.abs(x) / 0.5, 4) + Math.pow(Math.abs(y) / 0.5, 4) <= 1,
  arch: (x, y) => Math.abs(x) <= 0.42 && y <= 0.5 && (y >= -0.08 || x * x + (y + 0.08) * (y + 0.08) <= 0.42 * 0.42),
  hexagon: (x, y) => {
    const ax = Math.abs(x);
    const ay = Math.abs(y);
    return ay <= 0.433 && ax * 0.866 + ay * 0.5 <= 0.433;
  },
  flower: (x, y) => {
    const r = Math.hypot(x, y);
    const a = Math.atan2(y, x);
    return r <= 0.38 + 0.12 * Math.cos(6 * a);
  },
  blob: (x, y) => {
    const r = Math.hypot(x, y);
    const a = Math.atan2(y, x);
    return r <= 0.42 + 0.05 * Math.sin(3 * a + 1) + 0.035 * Math.cos(5 * a - 0.6);
  },
  diamond: (x, y) => Math.abs(x) + Math.abs(y) <= 0.5,
};

const POINTS = 72;

// Walk out from the centre along evenly spaced angles and binary-search the edge, so every shape
// is a polygon with the same number of points and clip-path can morph between any two.
function polygonFor(shape: MaskShape) {
  const inside = INSIDE[shape];
  const pts: string[] = [];
  for (let i = 0; i < POINTS; i++) {
    const a = (i / POINTS) * Math.PI * 2 - Math.PI / 2;
    const dx = Math.cos(a);
    const dy = Math.sin(a);
    let lo = 0;
    let hi = 0.75;
    for (let k = 0; k < 22; k++) {
      const mid = (lo + hi) / 2;
      if (inside(dx * mid, dy * mid)) lo = mid;
      else hi = mid;
    }
    pts.push(`${(50 + dx * lo * 100).toFixed(2)}% ${(50 + dy * lo * 100).toFixed(2)}%`);
  }
  return `polygon(${pts.join(", ")})`;
}

const CACHE = new Map<MaskShape, string>();
export const shapePath = (s: MaskShape) => {
  if (!CACHE.has(s)) CACHE.set(s, polygonFor(s));
  return CACHE.get(s)!;
};
// A tiny version of a shape, for growing it in from the middle.
const collapsed = `polygon(${Array.from({ length: POINTS }, () => "50% 50%").join(", ")})`;

export interface ImageShapeMaskProps {
  src?: string;
  alt?: string;
  shape?: MaskShape;
  /** Shape to morph into on hover and focus. */
  hoverShape?: MaskShape;
  /** Grow the mask out from the centre the first time it scrolls into view. */
  animateIn?: boolean;
  /** Width / height, e.g. "1 / 1" or "4 / 5". */
  aspectRatio?: string;
  /** Slow zoom of the image inside the mask on hover. */
  zoom?: boolean;
  className?: string;
}

export function ImageShapeMask({ src = "/demo-media/photos/ouidah-fresque.webp", alt = "Portrait", shape = "blob", hoverShape = "circle", animateIn = true, aspectRatio = "1 / 1", zoom = true, className }: ImageShapeMaskProps) {
  const reduce = Boolean(useReducedMotion());
  const ref = React.useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.3 });
  const [hover, setHover] = React.useState(false);
  const shown = !animateIn || reduce || inView;
  const clip = !shown ? collapsed : shapePath(hover && hoverShape ? hoverShape : shape);

  return (
    <motion.div
      ref={ref}
      className={cn("relative w-full outline-none", className)}
      style={{ aspectRatio }}
      onHoverStart={() => setHover(true)}
      onHoverEnd={() => setHover(false)}
      onFocus={() => setHover(true)}
      onBlur={() => setHover(false)}
    >
      <motion.div
        className="absolute inset-0 overflow-hidden"
        initial={false}
        animate={{ clipPath: clip }}
        transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 140, damping: 20, mass: 0.9 }}
        style={{ clipPath: animateIn && !reduce ? collapsed : shapePath(shape) }}
      >
        <motion.img src={src} alt={alt} draggable={false} className="h-full w-full object-cover" initial={false} animate={{ scale: zoom && hover && !reduce ? 1.08 : 1 }} transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }} />
      </motion.div>
    </motion.div>
  );
}

export default ImageShapeMask;
