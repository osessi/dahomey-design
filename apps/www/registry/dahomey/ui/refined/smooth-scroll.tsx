"use client";

import Lenis from "lenis";
import * as React from "react";
import { useReducedMotionPref } from "@/components/dahomey/refined/refined-ui";

type ScrollTarget = number | string | HTMLElement;
type Ctx = {
  /** Scrolls to a position, a selector or an element: eased when smoothing is on, native otherwise. */
  scrollTo: (target: ScrollTarget, options?: { offset?: number; immediate?: boolean }) => void;
  /** Whether wheel scrolling is being smoothed right now. */
  smooth: boolean;
};

const SmoothScrollContext = React.createContext<Ctx | null>(null);

/** The scroll helpers of the nearest SmoothScroll, or native ones outside it. */
export function useSmoothScroll(): Ctx {
  return (
    React.useContext(SmoothScrollContext) ?? {
      smooth: false,
      scrollTo: (target, options) => nativeScrollTo(window, target, options?.offset ?? 0, options?.immediate),
    }
  );
}

function nativeScrollTo(scroller: Window | HTMLElement, target: ScrollTarget, offset: number, immediate?: boolean) {
  const behavior: ScrollBehavior = immediate ? "auto" : "smooth";
  if (typeof target === "number") {
    scroller.scrollTo({ top: target + offset, behavior });
    return;
  }
  const el = typeof target === "string" ? document.querySelector<HTMLElement>(target) : target;
  if (!el) return;
  if (scroller === window) {
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + offset, behavior });
  } else {
    const box = scroller as HTMLElement;
    box.scrollTo({ top: el.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop + offset, behavior });
  }
}

/**
 * Smooths wheel scrolling with Lenis, for the window or for one scrolling element (pass
 * `wrapperRef` and `contentRef`). Touch keeps its native feel, keyboard scrolling stays native,
 * in-page anchor links glide to their target and move the focus there, and under
 * prefers-reduced-motion (or `enabled={false}`) nothing is smoothed at all.
 */
export function SmoothScroll({
  children,
  enabled = true,
  wrapperRef,
  contentRef,
  duration = 1.1,
  anchorOffset = 0,
  preventSelector = "[data-scroll-native]",
}: {
  children: React.ReactNode;
  enabled?: boolean;
  /** A scrolling element to smooth instead of the window… */
  wrapperRef?: React.RefObject<HTMLElement | null>;
  /** …and its direct child that holds the content. */
  contentRef?: React.RefObject<HTMLElement | null>;
  /** The glide length, in seconds. */
  duration?: number;
  /** Added to every anchor target: a negative header height, for example. */
  anchorOffset?: number;
  /** Elements (and their insides) that keep native scrolling: code blocks, maps, inner lists. */
  preventSelector?: string;
}) {
  const reduced = useReducedMotionPref();
  const active = enabled && !reduced;
  const lenis = React.useRef<Lenis | null>(null);
  const [smooth, setSmooth] = React.useState(false);

  React.useEffect(() => {
    if (!active) return;
    const wrapper = wrapperRef?.current ?? undefined;
    const content = contentRef?.current ?? undefined;
    if (wrapperRef && !wrapper) return;
    const instance = new Lenis({
      wrapper,
      content,
      duration,
      autoRaf: true,
      smoothWheel: true,
      syncTouch: false,
      prevent: (node) => !!node.closest?.(preventSelector),
    });
    lenis.current = instance;
    setSmooth(true);
    return () => {
      instance.destroy();
      lenis.current = null;
      setSmooth(false);
    };
  }, [active, wrapperRef, contentRef, duration, preventSelector]);

  const scrollTo = React.useCallback<Ctx["scrollTo"]>(
    (target, options) => {
      const offset = options?.offset ?? anchorOffset;
      if (lenis.current) lenis.current.scrollTo(target, { offset, immediate: options?.immediate });
      else nativeScrollTo(wrapperRef?.current ?? window, target, offset, options?.immediate || reduced);
    },
    [anchorOffset, wrapperRef, reduced],
  );

  // Same-page anchors: glide, then give the target the focus so the keyboard follows the eye.
  React.useEffect(() => {
    const scope: HTMLElement | Document = wrapperRef?.current ?? document;
    const onClick = (e: Event) => {
      const event = e as MouseEvent;
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element | null)?.closest?.("a[href^='#']") as HTMLAnchorElement | null;
      const hash = link?.getAttribute("href");
      if (!link || !hash || hash === "#") return;
      const target = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (!target) return;
      event.preventDefault();
      scrollTo(target);
      if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
      target.focus({ preventScroll: true });
      if (!wrapperRef) history.replaceState(null, "", hash);
    };
    scope.addEventListener("click", onClick);
    return () => scope.removeEventListener("click", onClick);
  }, [scrollTo, wrapperRef]);

  const value = React.useMemo(() => ({ scrollTo, smooth }), [scrollTo, smooth]);
  return (
    <SmoothScrollContext.Provider value={value}>
      {/* Lenis drives the position itself: CSS smooth scrolling would fight it. */}
      <style>{".lenis.lenis-smooth{scroll-behavior:auto!important}.lenis.lenis-stopped{overflow:clip}.lenis.lenis-smooth iframe{pointer-events:none}"}</style>
      {children}
    </SmoothScrollContext.Provider>
  );
}
