"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * Four vertical hairlines on each side of the content column (two per side, a gutter apart),
 * fixed behind the page. They fade out while the element matched by `hideWhen` (the page
 * footer by default) is on screen. Shown from 1024 px of width. `position="absolute"` keeps
 * them inside a positioned parent instead of the window.
 */
export function PageRails({
  half = 580,
  gutter = 28,
  hideWhen = "footer",
  position = "fixed",
  className,
}: {
  /** Distance from the centre to the inner rails, in pixels (half the content width). */
  half?: number;
  /** Distance between the inner and outer rail on each side. */
  gutter?: number;
  /** CSS selector of the element that hides the rails while visible; null to keep them. */
  hideWhen?: string | null;
  position?: "fixed" | "absolute";
  className?: string;
}) {
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    if (!hideWhen || typeof IntersectionObserver === "undefined") return;
    const target = document.querySelector(hideWhen);
    if (!target) return;
    const observer = new IntersectionObserver(([entry]) => setHidden(entry?.isIntersecting ?? false));
    observer.observe(target);
    return () => observer.disconnect();
  }, [hideWhen]);
  const at = [-half - gutter, -half, half, half + gutter];
  return (
    <div
      aria-hidden="true"
      data-hidden={hidden ? "" : undefined}
      className={cn(
        "pointer-events-none inset-0 z-0 hidden transition-opacity duration-500 data-[hidden]:opacity-0 motion-reduce:transition-none lg:block",
        position === "fixed" ? "fixed" : "absolute",
        className,
      )}
    >
      {at.map((x) => (
        <span
          key={x}
          className="absolute top-0 bottom-0 w-0 border-l border-[color-mix(in_srgb,var(--foreground)_11%,transparent)]"
          style={{ left: `calc(50% + ${x}px)` }}
        />
      ))}
    </div>
  );
}
