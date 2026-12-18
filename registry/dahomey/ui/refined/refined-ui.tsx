"use client";

/*
 * What the showcase and navigation items share: the in-view and reduced-motion hooks, a ticking
 * clock that rests off screen, the rosette, initials avatars and the focus ring.
 */
import * as React from "react";
import { cn } from "@/lib/utils";

export const FOCUS = "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

/** A hairline in the text colour, for frames and rules. */
export const HAIRLINE = "color-mix(in srgb, var(--foreground) 12%, transparent)";

const noop = () => () => {};
/** False on the server and during hydration, true once mounted. */
export const useMounted = () => React.useSyncExternalStore(noop, () => true, () => false);

function subscribeReduced(cb: () => void) {
  if (typeof window === "undefined" || !window.matchMedia) return () => {};
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener?.("change", cb);
  return () => mq.removeEventListener?.("change", cb);
}
/** Follows the system's prefers-reduced-motion setting. */
export function useReducedMotionPref(): boolean {
  return React.useSyncExternalStore(
    subscribeReduced,
    () => (typeof window !== "undefined" && window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)").matches : false),
    () => false,
  );
}

/** Whether an element is on screen now; true without IntersectionObserver. */
export function useOnScreen<T extends Element>(ref: React.RefObject<T | null>, threshold = 0.2): boolean {
  // Without IntersectionObserver (old browsers, tests) the element counts as on screen.
  const [visible, setVisible] = React.useState(() => typeof window !== "undefined" && typeof IntersectionObserver === "undefined");
  React.useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, threshold]);
  return visible;
}

/**
 * A step counter that advances every `interval` ms while `running` is true and the tab is
 * visible. Returns the step and a setter (to jump on hover or a key).
 */
export function useStepper(interval: number, running: boolean): [number, React.Dispatch<React.SetStateAction<number>>] {
  const [step, setStep] = React.useState(0);
  React.useEffect(() => {
    if (!running || interval <= 0) return;
    const id = window.setInterval(() => {
      if (document.visibilityState === "visible") setStep((s) => s + 1);
    }, interval);
    return () => window.clearInterval(id);
  }, [interval, running]);
  return [step, setStep];
}

function rosettePath() {
  const LOBES = 8;
  const r = (n: number) => Math.round(n * 100) / 100;
  const point = (i: number) => {
    const a = ((i + 0.5) * 2 * Math.PI) / LOBES - Math.PI / 2;
    return `${r(12 + 9.6 * Math.cos(a))} ${r(12 + 9.6 * Math.sin(a))}`;
  };
  let d = `M${point(0)}`;
  for (let i = 1; i <= LOBES; i++) d += `A4 4 0 0 1 ${point(i)}`;
  return `${d}Z`;
}
const ROSETTE_PATH = rosettePath();

/** The Dahomey confirmation mark: an eight-lobe rosette in --primary with its check. */
export function Rosette({ size = 16, className, color = "var(--primary)" }: { size?: number; className?: string; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className={cn("shrink-0", className)}>
      <path d={ROSETTE_PATH} fill={color} />
      <path d="M7.7 12.4l2.9 2.9 5.7-6.1" fill="none" stroke="var(--primary-foreground)" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** The two initials of a name. */
export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "") + (parts.length > 1 ? (parts[parts.length - 1][0] ?? "") : "")).toUpperCase();
}

/** A round avatar of initials on a theme tint picked from the name; decorative. */
export function Initials({ name, size = 24, className }: { name: string; size?: number; className?: string }) {
  const tints = ["var(--primary)", "var(--brand-2)", "var(--brand-3)"];
  const hash = [...name].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7);
  const tint = tints[hash % tints.length];
  return (
    <span
      aria-hidden="true"
      data-initials={initials(name)}
      className={cn("inline-grid shrink-0 place-items-center rounded-full font-semibold select-none before:content-[attr(data-initials)]", className)}
      style={{
        width: size,
        height: size,
        fontSize: Math.max(9, Math.round(size * 0.38)),
        color: `color-mix(in oklab, ${tint}, var(--foreground) 38%)`,
        backgroundColor: `color-mix(in oklab, ${tint} 18%, transparent)`,
      }}
    />
  );
}

/** The four corner ticks of a control frame, drawn around their parent (which must be relative). */
export function CornerTicks({ size = 7, inset = -1, className }: { size?: number; inset?: number; className?: string }) {
  const style = { width: size, height: size } as React.CSSProperties;
  const edge = "border-[color-mix(in_srgb,var(--foreground)_38%,transparent)]";
  return (
    <span aria-hidden="true" className={cn("pointer-events-none absolute", className)} style={{ inset }}>
      <span className={cn("absolute top-0 left-0 border-t border-l", edge)} style={style} />
      <span className={cn("absolute top-0 right-0 border-t border-r", edge)} style={style} />
      <span className={cn("absolute bottom-0 left-0 border-b border-l", edge)} style={style} />
      <span className={cn("absolute right-0 bottom-0 border-r border-b", edge)} style={style} />
    </span>
  );
}

/** The Dahomey diamond, as a small inline mark. */
export function Mark({ size = 6, outline = false, className }: { size?: number; outline?: boolean; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn("inline-block flex-none rotate-45", outline ? "shadow-[inset_0_0_0_1px_currentColor]" : "bg-primary", className)}
      style={{ width: size, height: size }}
    />
  );
}

/** An arrow pointing up and right, for links that lead somewhere. */
export function ArrowUpRight({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" className={cn("size-3.5", className)}>
      <path d="M5 11 11 5M6 5h5v5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** An arrow pointing right. */
export function ArrowRight({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" className={cn("size-3.5", className)}>
      <path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
