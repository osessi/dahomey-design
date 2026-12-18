"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { useReducedMotionPref } from "@/components/dahomey/refined/refined-ui";

/**
 * A big word drawn as a hairline outline. Around the pointer the outline turns to the theme
 * colour, inside a soft-edged disc that trails the pointer; the rest stays a quiet hairline. On
 * appear the outline draws itself once. The word is an image named by its text for assistive
 * tech; with prefers-reduced-motion it does not draw in and the disc sits under the pointer
 * without trailing.
 */
export function TextHoverOutline({
  text,
  radius = 0.22,
  weight = 700,
  strokeWidth = 1.1,
  color = "var(--primary)",
  className,
}: {
  text: string;
  /** The disc's radius, as a share of the word's width. */
  radius?: number;
  weight?: number;
  /** The outline's width, in px at any size. */
  strokeWidth?: number;
  color?: string;
  className?: string;
}) {
  const id = React.useId().replace(/:/g, "");
  const reduced = useReducedMotionPref();
  const svg = React.useRef<SVGSVGElement>(null);
  const measure = React.useRef<SVGTextElement>(null);
  const [box, setBox] = React.useState({ x: 0, y: -80, w: 400, h: 100 });
  const [hover, setHover] = React.useState(false);
  const target = React.useRef({ x: 0, y: 0 });
  const [spot, setSpot] = React.useState({ x: 0, y: 0 });

  // Fit the view box to the drawn word, so it fills its container at any font.
  React.useLayoutEffect(() => {
    const el = measure.current;
    if (!el || typeof el.getBBox !== "function") return;
    const read = () => {
      const b = el.getBBox();
      if (b.width > 0) setBox({ x: b.x - 4, y: b.y - 4, w: b.width + 8, h: b.height + 8 });
    };
    read();
    document.fonts?.ready.then(read).catch(() => {});
  }, [text, weight]);

  // The disc trails the pointer a little; under reduced motion it sits right on it.
  React.useEffect(() => {
    if (!hover) return;
    if (reduced) return;
    let frame = requestAnimationFrame(function tick() {
      setSpot((s) => {
        const dx = target.current.x - s.x;
        const dy = target.current.y - s.y;
        return Math.abs(dx) + Math.abs(dy) < 0.2 ? s : { x: s.x + dx * 0.18, y: s.y + dy * 0.18 };
      });
      frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [hover, reduced]);

  const toLocal = (e: React.PointerEvent) => {
    const r = svg.current?.getBoundingClientRect();
    if (!r || r.width === 0) return { x: 0, y: 0 };
    return { x: box.x + ((e.clientX - r.left) / r.width) * box.w, y: box.y + ((e.clientY - r.top) / r.height) * box.h };
  };

  const shared = {
    x: 0,
    y: 0,
    fontSize: 100,
    fontWeight: weight,
    letterSpacing: "-0.03em",
    fontFamily: "inherit",
    vectorEffect: "non-scaling-stroke",
  } as const;

  return (
    <svg
      ref={svg}
      role="img"
      aria-label={text}
      viewBox={`${box.x} ${box.y} ${box.w} ${box.h}`}
      className={cn("block w-full overflow-visible select-none", className)}
      onPointerEnter={(e) => {
        const p = toLocal(e);
        target.current = p;
        setSpot(p);
        setHover(true);
      }}
      onPointerMove={(e) => {
        const p = toLocal(e);
        target.current = p;
        if (reduced) setSpot(p);
      }}
      onPointerLeave={() => setHover(false)}
    >
      <defs>
        <radialGradient id={`${id}-g`} gradientUnits="userSpaceOnUse" cx={spot.x} cy={spot.y} r={box.w * radius}>
          <stop offset="0%" stopColor="#fff" />
          <stop offset="55%" stopColor="#fff" />
          <stop offset="100%" stopColor="#000" />
        </radialGradient>
        <mask id={`${id}-m`} maskUnits="userSpaceOnUse" x={box.x} y={box.y} width={box.w} height={box.h}>
          <rect x={box.x} y={box.y} width={box.w} height={box.h} fill={`url(#${id}-g)`} />
        </mask>
      </defs>
      <style>{`@keyframes ${id}-draw{from{stroke-dashoffset:1600}to{stroke-dashoffset:0}}`}</style>
      <text ref={measure} {...shared} fill="none" stroke="transparent" aria-hidden="true">
        {text}
      </text>
      <text
        {...shared}
        aria-hidden="true"
        fill="none"
        stroke="color-mix(in srgb, var(--foreground) 26%, transparent)"
        strokeWidth={strokeWidth}
        strokeDasharray={reduced ? undefined : 1600}
        style={reduced ? undefined : { animation: `${id}-draw 2.4s cubic-bezier(0.4,0,0.2,1) both` }}
      >
        {text}
      </text>
      <text
        {...shared}
        aria-hidden="true"
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth * 1.4}
        mask={`url(#${id}-m)`}
        style={{ opacity: hover ? 1 : 0, transition: reduced ? undefined : "opacity 300ms ease" }}
      >
        {text}
      </text>
    </svg>
  );
}
