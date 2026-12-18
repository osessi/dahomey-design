"use client";

import { useEffect, useRef, useState, type ComponentProps } from "react";
import { cn } from "@/lib/utils";

/*
 * Rosette outline: eight shallow arcs between eight valleys, centred in a
 * 24×24 box. Valleys sit at radius 9.6, the lobes peak near 11.3.
 */
const LOBES = 8;
const VALLEY_R = 9.6;
const LOBE_R = 4;

function rosettePath(): string {
  const round = (n: number) => Math.round(n * 100) / 100;
  const point = (i: number) => {
    const a = ((i + 0.5) * 2 * Math.PI) / LOBES - Math.PI / 2;
    return `${round(12 + VALLEY_R * Math.cos(a))} ${round(12 + VALLEY_R * Math.sin(a))}`;
  };
  let d = `M${point(0)}`;
  for (let i = 1; i <= LOBES; i++) d += `A${LOBE_R} ${LOBE_R} 0 0 1 ${point(i)}`;
  return `${d}Z`;
}

const ROSETTE = rosettePath();
const CHECK = "M7.7 12.4l2.9 2.9 5.7-6.1";

/**
 * Styles, inserted once per document through React 19 style hoisting.
 * The hidden "off" state only applies when scripts run, so the badge is
 * never lost without JavaScript. Reduced motion shows it drawn, still.
 */
export const VERIFIED_BADGE_CSS = [
  ".dh-vb{display:inline-block;flex:none;overflow:visible;vertical-align:middle}",
  ".dh-vb-lobes{fill:var(--primary);transition:fill .4s}",
  ".dh-vb-check{fill:none;stroke:var(--primary-foreground);stroke-width:2.3;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:1;stroke-dashoffset:0;transition:stroke .4s}",
  "@media (scripting: enabled){.dh-vb[data-state=off]{opacity:0;transform:scale(.3) rotate(-60deg)}.dh-vb[data-state=off] .dh-vb-check{stroke-dashoffset:1}}",
  ".dh-vb[data-animate][data-state=on]{animation:dh-vb-in .5s cubic-bezier(.2,1.4,.4,1) var(--dh-vb-delay,0s) both}",
  ".dh-vb[data-animate][data-state=on] .dh-vb-check{stroke-dashoffset:1;animation:dh-vb-check .35s ease-out calc(var(--dh-vb-delay,0s) + .22s) forwards}",
  "@keyframes dh-vb-in{from{opacity:0;transform:scale(.3) rotate(-60deg)}to{opacity:1;transform:none}}",
  "@keyframes dh-vb-check{to{stroke-dashoffset:0}}",
  "@media (prefers-reduced-motion: reduce){.dh-vb[data-animate][data-state=on],.dh-vb[data-animate][data-state=on] .dh-vb-check{animation:none;stroke-dashoffset:0}.dh-vb{transition:none}}",
].join("");

export type VerifiedBadgeProps = Omit<ComponentProps<"svg">, "children"> & {
  /** Width and height in pixels. */
  size?: number;
  /** Pop in and draw the check. When false the badge is shown drawn, still. */
  animate?: boolean;
  /**
   * Controls the badge: it draws in when this turns true and hides when it
   * turns false. Leave it out to draw in when the badge enters the viewport.
   */
  active?: boolean;
  /** Accessible name. Without it the badge is decorative. */
  label?: string;
};

/**
 * The Dahomey "verified" rosette: eight lobes in --primary and a check in
 * --primary-foreground that draws itself in. Use it for validation lists
 * instead of a plain checkmark. Stagger several with the CSS variable
 * `--dh-vb-delay` (e.g. `style={{ "--dh-vb-delay": "120ms" }}`).
 */
export function VerifiedBadge({ size = 20, animate = true, active, label, className, ...props }: VerifiedBadgeProps) {
  const ref = useRef<SVGSVGElement>(null);
  const [seen, setSeen] = useState(false);
  const controlled = active !== undefined;

  useEffect(() => {
    if (!animate || controlled || seen) return;
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      // Nothing to wait for: show the badge on the next frame.
      const frame = requestAnimationFrame(() => setSeen(true));
      return () => cancelAnimationFrame(frame);
    }
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        setSeen(true);
        observer.disconnect();
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [animate, controlled, seen]);

  const on = controlled ? active : !animate || seen;

  return (
    <>
      <style href="dahomey-verified-badge" precedence="default">
        {VERIFIED_BADGE_CSS}
      </style>
      <svg
        ref={ref}
        viewBox="0 0 24 24"
        width={size}
        height={size}
        data-state={on ? "on" : "off"}
        data-animate={animate || undefined}
        {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
        className={cn("dh-vb", className)}
        {...props}
      >
        <path className="dh-vb-lobes" d={ROSETTE} />
        <path className="dh-vb-check" d={CHECK} pathLength={1} />
      </svg>
    </>
  );
}
