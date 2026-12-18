"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { useReducedMotionPref } from "@/components/dahomey/refined/refined-ui";

/**
 * A large word drawn as an outline. The outline draws itself in once, then a disc of solid colour
 * follows the pointer and fills the letters under it; the theme colour rides the edge of the disc.
 * Inside a link (`href`), keyboard focus fills the whole word. Under prefers-reduced-motion the
 * outline is there from the start and the disc jumps without easing. The word is the element's
 * accessible name.
 */
export function TextOutlineReveal({
  text,
  href,
  radius = 90,
  className,
}: {
  text: string;
  /** Makes the word a link; focus then fills it. */
  href?: string;
  /** The disc's radius, in px of the drawing. */
  radius?: number;
  className?: string;
}) {
  const reduced = useReducedMotionPref();
  const svg = React.useRef<SVGSVGElement>(null);
  const id = React.useId().replace(/:/g, "");
  const [point, setPoint] = React.useState<{ x: number; y: number } | null>(null);
  const [eased, setEased] = React.useState<{ x: number; y: number } | null>(null);
  const [focused, setFocused] = React.useState(false);
  const easedRef = React.useRef<{ x: number; y: number } | null>(null);

  // The disc trails the pointer a little; it jumps when motion is reduced.
  React.useEffect(() => {
    if (!point) return;
    if (reduced) {
      setEased(point);
      return;
    }
    let raf = 0;
    const step = () => {
      const e = easedRef.current ?? point;
      const next = { x: e.x + (point.x - e.x) * 0.22, y: e.y + (point.y - e.y) * 0.22 };
      const settled = Math.abs(next.x - point.x) < 0.5 && Math.abs(next.y - point.y) < 0.5;
      easedRef.current = settled ? point : next;
      setEased(easedRef.current);
      if (!settled) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [point, reduced]);

  // The drawing is as wide as the word once the font has laid it out.
  const outline = React.useRef<SVGTextElement>(null);
  const [W, setW] = React.useState(() => Math.max(300, text.length * 64));
  React.useEffect(() => {
    const measure = () => {
      const len = outline.current?.getComputedTextLength?.();
      if (len && len > 0) setW(Math.ceil(len + 28));
    };
    measure();
    document.fonts?.ready.then(measure).catch(() => {});
  }, [text]);
  const H = 130;
  const onMove = (e: React.PointerEvent) => {
    const box = svg.current?.getBoundingClientRect();
    if (!box) return;
    setPoint({ x: ((e.clientX - box.left) / box.width) * W, y: ((e.clientY - box.top) / box.height) * H });
  };
  const leave = () => {
    setPoint(null);
    setEased(null);
    easedRef.current = null;
  };
  const r = focused ? W : eased ? radius : 0;
  const cx = focused ? W / 2 : (eased?.x ?? W / 2);
  const cy = focused ? H / 2 : (eased?.y ?? H / 2);
  const word = { x: "50%", y: "53%", textAnchor: "middle" as const, dominantBaseline: "middle" as const, fontSize: 112, fontWeight: 700, letterSpacing: "-0.04em" };

  const drawing = (
    <svg
      ref={svg}
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={text}
      className="block h-auto w-full overflow-visible select-none"
      onPointerMove={onMove}
      onPointerLeave={leave}
    >
      <defs>
        <mask id={`${id}-m`}>
          <circle cx={cx} cy={cy} r={r} fill="white" style={{ transition: reduced ? "none" : "r 380ms cubic-bezier(0.2,0.8,0.2,1)" }} />
        </mask>
        <mask id={`${id}-ring`}>
          <circle cx={cx} cy={cy} r={r} fill="none" stroke="white" strokeWidth={r > 0 && !focused ? 14 : 0} style={{ transition: reduced ? "none" : "r 380ms cubic-bezier(0.2,0.8,0.2,1)" }} />
        </mask>
      </defs>
      {/* The outline that draws itself in. */}
      <text
        ref={outline}
        {...word}
        fill="none"
        stroke="color-mix(in srgb, var(--foreground) 32%, transparent)"
        strokeWidth={1.2}
        className={reduced ? undefined : "[stroke-dasharray:900] motion-safe:animate-[dh-outline-draw_2.4s_cubic-bezier(0.6,0,0.2,1)_both]"}
      >
        {text}
      </text>
      {/* The solid word, inside the disc. */}
      <g mask={`url(#${id}-m)`}>
        <text {...word} fill="var(--foreground)">
          {text}
        </text>
      </g>
      {/* The theme colour on the disc's rim. */}
      <g mask={`url(#${id}-ring)`}>
        <text {...word} fill="var(--primary)" stroke="var(--primary)" strokeWidth={1.2}>
          {text}
        </text>
      </g>
      <style>{`@keyframes dh-outline-draw{from{stroke-dashoffset:900}to{stroke-dashoffset:0}}`}</style>
    </svg>
  );

  return (
    <div className={cn("text-foreground", className)} style={{ fontFamily: "var(--font-sans, inherit)" }}>
      {href ? (
        <a
          href={href}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          className="block rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          {drawing}
        </a>
      ) : (
        drawing
      )}
    </div>
  );
}
