import { flushSync } from "react-dom";

/** Radius that covers the whole viewport from (x, y): the distance to the farthest corner. */
export function revealRadius(x: number, y: number, width: number, height: number): number {
  return Math.hypot(Math.max(x, width - x), Math.max(y, height - y));
}

type Point = { clientX: number; clientY: number };

/**
 * Applies a theme change inside a view transition, revealed as a circle that
 * grows from the click point. Falls back to a plain change without the View
 * Transitions API, or when the visitor asks for reduced motion.
 */
export function withThemeTransition(change: () => void, from?: Point | null): void {
  const doc = typeof document === "undefined" ? null : document;
  const reduced = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  if (!doc || reduced || typeof doc.startViewTransition !== "function") {
    change();
    return;
  }
  const w = window.innerWidth;
  const h = window.innerHeight;
  // Keyboard activation reports (0, 0): start from the centre instead.
  const x = from && (from.clientX || from.clientY) ? from.clientX : w / 2;
  const y = from && (from.clientX || from.clientY) ? from.clientY : h / 2;
  const r = revealRadius(x, y, w, h);
  // flushSync: React commits inside the callback, so the new snapshot shows the new theme everywhere.
  const transition = doc.startViewTransition(() => flushSync(change));
  transition.ready
    .then(() => {
      doc.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
        { duration: 650, easing: "cubic-bezier(.6,0,.2,1)", pseudoElement: "::view-transition-new(root)" },
      );
    })
    .catch(() => {
      // Skipped transition (another one started): the change is already applied.
    });
}
