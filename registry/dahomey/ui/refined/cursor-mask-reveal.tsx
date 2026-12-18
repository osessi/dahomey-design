"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { FOCUS, useReducedMotionPref } from "@/components/dahomey/refined/refined-ui";

const TEXT = {
  fr: { show: "Tout révéler", hide: "Masquer" },
  en: { show: "Reveal all", hide: "Hide" },
};

/**
 * Two layers in one frame: what everyone sees, and what lies under it. Under the pointer a
 * round lens opens onto the hidden layer and follows it (it widens over anything marked
 * `data-reveal-grow`); a button reveals the whole layer for keyboard and touch. The hidden
 * layer is inert and hidden from assistive tech until revealed, when it takes the visible
 * layer's place for them. Under prefers-reduced-motion the lens follows without easing and the
 * full reveal is a cut.
 */
export function CursorMaskReveal({
  children,
  reveal,
  size = 56,
  grow = 260,
  locale = "fr",
  revealLabel,
  className,
}: {
  /** The visible layer. */
  children: React.ReactNode;
  /** The layer under it, laid out the same way. */
  reveal: React.ReactNode;
  /** The lens diameter at rest under the pointer, in px. */
  size?: number;
  /** The lens diameter over `data-reveal-grow` elements, in px. */
  grow?: number;
  locale?: "fr" | "en";
  /** The button's text when hidden; « Tout révéler » by default. */
  revealLabel?: string;
  className?: string;
}) {
  const t = TEXT[locale];
  const reduced = useReducedMotionPref();
  const frame = React.useRef<HTMLDivElement>(null);
  const [inside, setInside] = React.useState(false);
  const [full, setFull] = React.useState(false);
  const [big, setBig] = React.useState(false);
  const target = React.useRef({ x: 0, y: 0 });
  const [lens, setLens] = React.useState({ x: 0, y: 0, d: 0 });
  const current = React.useRef(lens);

  const wanted = full ? 0 : inside ? (big ? grow : size) : 0;

  React.useEffect(() => {
    if (reduced) {
      setLens({ ...target.current, d: wanted });
      return;
    }
    let raf = requestAnimationFrame(function tick() {
      const l = current.current;
      const t = target.current;
      const next = { x: l.x + (t.x - l.x) * 0.22, y: l.y + (t.y - l.y) * 0.22, d: l.d + (wanted - l.d) * 0.16 };
      const settled = Math.abs(next.x - t.x) < 0.3 && Math.abs(next.y - t.y) < 0.3 && Math.abs(next.d - wanted) < 0.3;
      current.current = settled ? { ...t, d: wanted } : next;
      setLens(current.current);
      // Keep following while the pointer is inside; stop once the lens has closed or settled away.
      if (!settled || inside) raf = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(raf);
  }, [wanted, reduced, inside]);

  const onMove = (e: React.PointerEvent) => {
    const r = frame.current?.getBoundingClientRect();
    if (!r) return;
    target.current = { x: e.clientX - r.left, y: e.clientY - r.top };
    const over = (e.target as Element | null)?.closest?.("[data-reveal-grow]");
    setBig(!!over);
    if (reduced) setLens({ ...target.current, d: over ? grow : size });
    else if (!inside) setInside(true);
  };

  const mask = full ? "none" : `radial-gradient(circle ${Math.max(0, lens.d / 2)}px at ${lens.x}px ${lens.y}px, #000 calc(100% - 1px), transparent 100%)`;

  return (
    <div
      ref={frame}
      onPointerEnter={(e) => {
        setInside(true);
        onMove(e);
      }}
      onPointerMove={onMove}
      onPointerLeave={() => setInside(false)}
      className={cn("relative isolate overflow-hidden rounded-xl", className)}
    >
      <div aria-hidden={full || undefined} inert={full || undefined}>
        {children}
      </div>
      <div
        aria-hidden={!full || undefined}
        inert={!full || undefined}
        className={cn("absolute inset-0", !reduced && full && "motion-safe:animate-[cmr-in_420ms_cubic-bezier(0.2,0.8,0.2,1)]")}
        style={{ WebkitMaskImage: mask, maskImage: mask, pointerEvents: full ? "auto" : "none" }}
      >
        <style>{"@keyframes cmr-in{from{clip-path:circle(0% at 50% 50%)}to{clip-path:circle(75% at 50% 50%)}}"}</style>
        {reveal}
      </div>
      <button
        type="button"
        aria-pressed={full}
        onClick={() => setFull((f) => !f)}
        className={cn(
          "absolute right-3 bottom-3 z-10 flex h-8 items-center gap-2 rounded-full bg-[var(--surface-1,var(--card))] px-3 font-mono text-[10.5px] tracking-[0.08em] text-foreground uppercase shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_16%,transparent)]",
          FOCUS,
        )}
      >
        <span aria-hidden="true" className={cn("size-2 rounded-full", full ? "bg-primary" : "shadow-[inset_0_0_0_1.5px_currentColor]")} />
        {full ? t.hide : (revealLabel ?? t.show)}
      </button>
    </div>
  );
}
