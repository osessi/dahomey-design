"use client";

import { useEffect, useState, useSyncExternalStore, type RefObject } from "react";

export type InView = {
  /** Has been in view at least once: use it for entrances that play once. */
  readonly seen: boolean;
  /** Is in view right now: use it to pause loops off screen. */
  readonly visible: boolean;
};

export type InViewOptions = {
  /** Share of the element that must be visible, 0 to 1. Default 0.2. */
  threshold?: number;
  /** Grows or shrinks the viewport, as in CSS: "0px 0px -10% 0px". Default "0px". */
  rootMargin?: string;
};

/**
 * Whether an element is in the viewport, as two flags: `seen` (once) and `visible` (now).
 * Without IntersectionObserver both are true, so content is never left hidden.
 */
export function useInView(ref: RefObject<Element | null>, { threshold = 0.2, rootMargin = "0px" }: InViewOptions = {}): InView {
  const [state, setState] = useState<InView>({ seen: false, visible: false });
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (typeof IntersectionObserver === "undefined") {
      setState({ seen: true, visible: true }); // eslint-disable-line react-hooks/set-state-in-effect -- no observer: show everything, after hydration
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        const visible = entry?.isIntersecting ?? false;
        setState((prev) => (prev.visible === visible && (prev.seen || !visible) ? prev : { seen: prev.seen || visible, visible }));
      },
      { threshold, rootMargin },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [ref, threshold, rootMargin]);
  return state;
}

const QUERY = "(prefers-reduced-motion: reduce)";

function subscribe(onChange: () => void) {
  if (typeof window === "undefined" || !window.matchMedia) return () => {};
  const query = window.matchMedia(QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/** True when the reader asked the system for less motion. False on the server. */
export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => (typeof window !== "undefined" && window.matchMedia ? window.matchMedia(QUERY).matches : false),
    () => false,
  );
}
