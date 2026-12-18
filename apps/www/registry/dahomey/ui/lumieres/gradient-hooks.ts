"use client";

import * as React from "react";

const REDUCED = "(prefers-reduced-motion: reduce)";

function subscribeReduced(onChange: () => void) {
  if (typeof window === "undefined" || !window.matchMedia) return () => {};
  const mq = window.matchMedia(REDUCED);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

/** Whether the system asks for less motion; false on the server. */
export function useReducedMotion(): boolean {
  return React.useSyncExternalStore(
    subscribeReduced,
    () => (typeof window !== "undefined" && window.matchMedia ? window.matchMedia(REDUCED).matches : false),
    () => false,
  );
}

function subscribeVisibility(onChange: () => void) {
  if (typeof document === "undefined") return () => {};
  document.addEventListener("visibilitychange", onChange);
  return () => document.removeEventListener("visibilitychange", onChange);
}

/** Whether the tab is visible; true on the server. */
export function usePageVisible(): boolean {
  return React.useSyncExternalStore(
    subscribeVisibility,
    () => (typeof document === "undefined" ? true : document.visibilityState !== "hidden"),
    () => true,
  );
}

/** Whether an element is on screen (with a margin); true without IntersectionObserver. */
export function useInView<T extends Element>(ref: React.RefObject<T | null>, rootMargin = "120px"): boolean {
  // Without IntersectionObserver (old browsers, tests) the element counts as on screen.
  const [inView, setInView] = React.useState(() => typeof window !== "undefined" && typeof IntersectionObserver === "undefined");
  React.useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { rootMargin });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, rootMargin]);
  return inView;
}

/** Whether an animation should run now: on screen, tab visible, motion allowed. */
export function useShouldAnimate<T extends Element>(ref: React.RefObject<T | null>, wanted = true): boolean {
  const reduced = useReducedMotion();
  const visible = usePageVisible();
  const inView = useInView(ref);
  return wanted && !reduced && visible && inView;
}

/**
 * Counts changes of the page theme (class, style or data-theme on <html>), so colours read from
 * CSS variables can be read again.
 */
export function useThemeVersion(): number {
  const [version, setVersion] = React.useState(0);
  React.useEffect(() => {
    if (typeof MutationObserver === "undefined") return;
    const mo = new MutationObserver(() => setVersion((v) => v + 1));
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "style", "data-theme"] });
    return () => mo.disconnect();
  }, []);
  return version;
}
