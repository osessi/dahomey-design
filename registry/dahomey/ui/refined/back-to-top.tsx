"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { scrollRatio } from "@/components/dahomey/refined/refined-core";
import { FOCUS, useReducedMotionPref } from "@/components/dahomey/refined/refined-ui";

const R = 19;
const C = 2 * Math.PI * R;

/**
 * A back-to-top button that appears once the reader has scrolled past `threshold`. Its ring
 * fills with the share of the page read, and the percentage shows on hover. A click scrolls to
 * the top (at once under prefers-reduced-motion) and hands focus to `focusTarget` (the page's
 * first heading or skip target) so keyboard users start over from there. Works on the window or
 * on a scrolling container.
 */
export function BackToTop({
  threshold = 480,
  container,
  focusTarget,
  label = "Revenir en haut",
  position = "fixed",
  className,
}: {
  /** Scroll distance, in px, before the button shows. */
  threshold?: number;
  /** A scrolling element instead of the window. */
  container?: React.RefObject<HTMLElement | null>;
  /** Selector or element focused after the scroll (made focusable with tabindex=-1 when needed). */
  focusTarget?: string | React.RefObject<HTMLElement | null>;
  label?: string;
  /** "fixed" for the page, "absolute" inside a positioned container (or "static" to place it yourself). */
  position?: "fixed" | "absolute" | "static";
  className?: string;
}) {
  const [ratio, setRatio] = React.useState(0);
  const [shown, setShown] = React.useState(false);
  const reduced = useReducedMotionPref();

  React.useEffect(() => {
    const el = container?.current ?? null;
    const target: HTMLElement | Window = el ?? window;
    let frame = 0;
    const read = () => {
      frame = 0;
      const top = el ? el.scrollTop : window.scrollY;
      const height = el ? el.scrollHeight : document.documentElement.scrollHeight;
      const view = el ? el.clientHeight : window.innerHeight;
      setRatio(scrollRatio(top, height, view));
      setShown(top > threshold);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };
    read();
    target.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      target.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [container, threshold]);

  const goTop = () => {
    const el = container?.current;
    (el ?? window).scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
    const node = typeof focusTarget === "string" ? document.querySelector<HTMLElement>(focusTarget) : focusTarget?.current;
    if (!node) return;
    if (!node.hasAttribute("tabindex") && !/^(A|BUTTON|INPUT|SELECT|TEXTAREA)$/.test(node.tagName)) node.setAttribute("tabindex", "-1");
    node.focus({ preventScroll: true });
  };

  const percent = Math.round(ratio * 100);

  return (
    <button
      type="button"
      onClick={goTop}
      aria-label={label}
      inert={!shown}
      data-shown={shown ? "" : undefined}
      className={cn(
        "group/top z-40 grid size-12 place-items-center rounded-full bg-[var(--surface-1,var(--card))] text-foreground shadow-[0_12px_28px_-14px_rgb(0_0_0/0.5),inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_10%,transparent)]",
        "pointer-events-none translate-y-3 opacity-0 transition-[opacity,translate,background-color] duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] hover:bg-[var(--surface-2,var(--accent))] data-[shown]:pointer-events-auto data-[shown]:translate-y-0 data-[shown]:opacity-100 motion-reduce:translate-y-0 motion-reduce:transition-opacity",
        position === "fixed" && "fixed right-5 bottom-5",
        position === "absolute" && "absolute right-4 bottom-4",
        FOCUS,
        className,
      )}
    >
      <svg viewBox="0 0 44 44" aria-hidden="true" className="absolute inset-0 size-full -rotate-90">
        <circle cx="22" cy="22" r={R} fill="none" stroke="color-mix(in srgb, var(--foreground) 10%, transparent)" strokeWidth="1.5" />
        <circle cx="22" cy="22" r={R} fill="none" stroke="var(--primary)" strokeWidth="1.5" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - ratio)} />
      </svg>
      <span aria-hidden="true" className="relative grid h-4 place-items-center overflow-hidden">
        <svg viewBox="0 0 16 16" className="size-4 transition-[translate,opacity] duration-300 group-hover/top:-translate-y-4 group-hover/top:opacity-0 motion-reduce:transition-none">
          <path d="M8 13V3M4 7l4-4 4 4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span className="absolute translate-y-4 font-mono text-[10.5px] font-medium tabular-nums opacity-0 transition-[translate,opacity] duration-300 group-hover/top:translate-y-0 group-hover/top:opacity-100 motion-reduce:transition-none">
          {percent}%
        </span>
      </span>
    </button>
  );
}
