"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { useReducedMotionPref } from "@/components/dahomey/refined/refined-ui";

export type StrokeKind = "underline" | "double" | "circle" | "box" | "strike" | "marker";

/** The hand-drawn strokes, in a 100 × 20 box stretched over the words. */
export const STROKE_PATHS: Record<Exclude<StrokeKind, "marker">, string[]> = {
  underline: ["M1.5 17.2C22 15.4 47 15.9 70 16.6 81 16.9 90.5 16.3 98.5 15.2"],
  double: ["M1.5 15.8C30 14.6 64 15.4 98.5 14.6", "M6 18.6C34 17.6 66 18.2 95 17.4"],
  circle: ["M52 2.4C76 1.6 97.5 4.6 98.4 10.2 99.4 16.4 72 19.2 46 18.8 20 18.4 1.4 15.6 1.6 10 1.8 4.6 23 1.4 58 3.2"],
  box: ["M2.6 3.2C34 2.2 67 2.6 97.6 2.4 98.2 8 98 12.8 97.4 17.6 66 18.4 34 18 2.2 17.8 1.8 12.4 2 7.6 2.6 3.2"],
  strike: ["M1.5 11.4C26 10.2 60 11.6 98.5 9.6"],
};

/** A path drawn in the 100 × 20 box, scaled to a w × h box (absolute commands with x y pairs only). */
export function scalePath(d: string, w: number, h: number): string {
  let i = 0;
  return d.replace(/-?\d*\.?\d+/g, (n) => {
    const v = Number(n) * (i++ % 2 === 0 ? w / 100 : h / 20);
    return String(Math.round(v * 100) / 100);
  });
}

/**
 * Words marked by hand: an underline, a double line, a circle, a box, a strike or a highlighter
 * that is drawn as the words come into view (or on hover), in the theme colour. The mark is
 * decorative; pass `as="mark"` or `as="del"` when it carries meaning. Drawn at once under
 * prefers-reduced-motion.
 */
export function StrokeHighlight({
  children,
  kind = "underline",
  tone = "primary",
  trigger = "view",
  delay = 0,
  duration = 700,
  as: Tag = "span",
  className,
}: {
  children: React.ReactNode;
  kind?: StrokeKind;
  tone?: "primary" | "brand-2" | "brand-3" | "foreground";
  /** Draw when the words come into view, or on hover and focus. */
  trigger?: "view" | "hover";
  /** Wait before drawing, in ms (to chain several marks). */
  delay?: number;
  duration?: number;
  as?: "span" | "mark" | "em" | "strong" | "del";
  className?: string;
}) {
  const ref = React.useRef<HTMLElement>(null);
  const reduced = useReducedMotionPref();
  const [seen, setSeen] = React.useState(false);
  const [hover, setHover] = React.useState(false);
  const svg = React.useRef<SVGSVGElement>(null);
  const [box, setBox] = React.useState({ w: 100, h: 20 });

  // Draw in real pixels so the stroke keeps its width and the dash covers the whole path.
  React.useLayoutEffect(() => {
    const el = svg.current;
    if (!el) return;
    const read = () => {
      const r = el.getBoundingClientRect();
      if (r.width && r.height) setBox({ w: r.width, h: r.height });
    };
    read();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  React.useEffect(() => {
    if (trigger !== "view") return;
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setSeen(true);
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [trigger]);

  const drawn = reduced || (trigger === "view" ? seen : hover);
  const color = `var(--${tone})`;
  const timing = reduced ? "none" : undefined;

  return (
    <Tag
      ref={ref as React.Ref<never>}
      onPointerEnter={trigger === "hover" ? () => setHover(true) : undefined}
      onPointerLeave={trigger === "hover" ? () => setHover(false) : undefined}
      className={cn("relative inline-block bg-transparent whitespace-nowrap text-inherit no-underline", kind === "circle" || kind === "box" ? "mx-[0.2em]" : "", className)}
    >
      {kind === "marker" ? (
        <span
          aria-hidden="true"
          className="absolute inset-x-[-0.18em] top-[0.18em] bottom-[0.02em] -z-0 origin-left -rotate-[0.8deg] rounded-[0.18em]"
          style={{
            backgroundColor: `color-mix(in oklab, ${color} 30%, transparent)`,
            transform: `scaleX(${drawn ? 1 : 0})`,
            transition: timing ?? `transform ${duration}ms cubic-bezier(0.6,0,0.2,1) ${delay}ms`,
          }}
        />
      ) : (
        <svg
          ref={svg}
          aria-hidden="true"
          viewBox={`0 0 ${box.w} ${box.h}`}
          preserveAspectRatio="none"
          className={cn(
            "pointer-events-none absolute overflow-visible",
            kind === "circle" || kind === "box" ? "inset-x-[-0.32em] top-[-0.12em] bottom-[-0.14em] h-[calc(100%+0.26em)] w-[calc(100%+0.64em)]" : "inset-x-0 top-0 h-full w-full",
            kind === "underline" || kind === "double" ? "top-[0.22em]" : "",
          )}
        >
          {STROKE_PATHS[kind].map((d, i) => (
            <path
              key={i}
              d={scalePath(d, box.w, box.h)}
              pathLength={1}
              fill="none"
              stroke={color}
              strokeWidth={kind === "strike" ? 2.4 : 2}
              strokeLinecap="round"
              strokeDasharray="1 1"
              style={{
                strokeDashoffset: drawn ? 0 : 1,
                transition: timing ?? `stroke-dashoffset ${duration}ms cubic-bezier(0.6,0,0.2,1) ${delay + i * (duration * 0.45)}ms`,
              }}
            />
          ))}
        </svg>
      )}
      <span className="relative">{children}</span>
    </Tag>
  );
}
