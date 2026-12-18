"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { clamp } from "@/components/dahomey/refined/refined-core";
import { useReducedMotionPref } from "@/components/dahomey/refined/refined-ui";

/**
 * How far a block has come into view, 0..1: 0 while its top is at the bottom of the viewport,
 * 1 once its top has climbed `travel` of the viewport height.
 */
export function tiltProgress(top: number, viewport: number, travel = 0.7): number {
  if (viewport <= 0) return 1;
  return clamp((viewport - top) / (viewport * travel), 0, 1);
}

/**
 * A screen that lies back and stands up as you scroll to it: it starts tilted away (rotateX
 * `tilt` degrees, a little smaller) and comes flat and full size as it reaches the reading
 * line; the heading above settles at the same pace. Transforms only, written on scroll in an
 * animation frame (no re-render). Window or a scrolling container. Flat and still under
 * prefers-reduced-motion.
 */
export function ScrollTiltScreen({
  heading,
  children,
  tilt = 20,
  container,
  aspect = "16 / 10",
  className,
}: {
  heading?: React.ReactNode;
  /** What the screen shows: a picture, a mockup. */
  children: React.ReactNode;
  /** The starting tilt, in degrees. */
  tilt?: number;
  /** A scrolling element to follow instead of the window. */
  container?: React.RefObject<HTMLElement | null>;
  aspect?: string;
  className?: string;
}) {
  const root = React.useRef<HTMLDivElement>(null);
  const screen = React.useRef<HTMLDivElement>(null);
  const head = React.useRef<HTMLDivElement>(null);
  const reduced = useReducedMotionPref();

  React.useEffect(() => {
    const el = root.current;
    if (!el) return;
    const paint = (p: number) => {
      if (screen.current) screen.current.style.transform = `rotateX(${(1 - p) * tilt}deg) scale(${0.9 + 0.1 * p})`;
      if (head.current) {
        head.current.style.transform = `translateY(${(1 - p) * 28}px)`;
        head.current.style.opacity = String(0.35 + 0.65 * p);
      }
    };
    if (reduced) {
      paint(1);
      return;
    }
    const scroller: HTMLElement | Window = container?.current ?? window;
    let frame = 0;
    const read = () => {
      frame = 0;
      const box = el.getBoundingClientRect();
      const c = container?.current;
      const top = c ? box.top - c.getBoundingClientRect().top : box.top;
      const vh = c ? c.clientHeight : window.innerHeight;
      paint(tiltProgress(top, vh));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };
    read();
    scroller.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      scroller.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [container, reduced, tilt]);

  return (
    <div ref={root} className={cn("w-full [perspective:1200px]", className)}>
      {heading ? (
        <div ref={head} className="mx-auto mb-8 max-w-[40rem] text-center will-change-transform">
          {heading}
        </div>
      ) : null}
      <div
        ref={screen}
        className="mx-auto w-full max-w-[64rem] origin-[50%_0%] rounded-[22px] bg-[var(--surface-3,var(--muted))] p-2 shadow-[0_40px_80px_-48px_rgb(0_0_0/0.55),inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_12%,transparent)] will-change-transform sm:p-3"
        style={{ transform: `rotateX(${tilt}deg) scale(0.9)` }}
      >
        <div className="relative overflow-hidden rounded-[14px] bg-background" style={{ aspectRatio: aspect }}>
          {children}
        </div>
      </div>
    </div>
  );
}
