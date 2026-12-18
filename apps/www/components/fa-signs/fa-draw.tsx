"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";

/*
 * Draw-on-scroll for the signs of the grid. One IntersectionObserver serves
 * every cell. Until the page is hydrated every sign is shown; then each cell
 * is armed (its marks hidden) and draws itself in the first time it scrolls
 * into view, the cells entering together a little staggered (fa-signs.css).
 * The state lives in a data attribute, so the 256 cells never re-render for
 * it. Under prefers-reduced-motion the CSS shows every mark at once.
 */

type Listener = (delay: number) => void;
const listeners = new Map<Element, Listener>();
let observer: IntersectionObserver | null = null;

function observe(el: Element, listener: Listener) {
  if (typeof IntersectionObserver === "undefined") return () => {};
  observer ??= new IntersectionObserver(
    (entries) => {
      let n = 0;
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        listeners.get(entry.target)?.(Math.min(n++ * 28, 420));
        observer!.unobserve(entry.target);
        listeners.delete(entry.target);
      }
    },
    { rootMargin: "0px 0px -6% 0px" },
  );
  listeners.set(el, listener);
  observer.observe(el);
  return () => {
    observer?.unobserve(el);
    listeners.delete(el);
  };
}

/** A grid cell whose sign draws itself in the first time it scrolls into view. */
export function DrawCell({ children, className, ...props }: { children: ReactNode; className?: string } & Record<`data-${string}`, string | number | undefined>) {
  const ref = useRef<HTMLLIElement>(null);

  // Armed before the first client paint, so cells in view do not flash drawn, then blank.
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || el.dataset.draw === "in") return;
    el.dataset.draw = "armed";
    return observe(el, (delay) => {
      el.style.setProperty("--fa-cell-delay", `${delay}ms`);
      el.dataset.draw = "in";
    });
  }, []);

  return (
    <li ref={ref} {...props} className={className}>
      {children}
    </li>
  );
}
