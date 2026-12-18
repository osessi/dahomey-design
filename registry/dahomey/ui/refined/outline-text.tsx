"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { useOnScreen, useReducedMotionPref } from "@/components/dahomey/refined/refined-ui";

type Fill = "view" | "scroll" | "hover" | "none";

/**
 * Display type drawn as an outline that fills with ink. The outline is the real text (read and
 * selectable); a filled copy on top, hidden from assistive tech, is uncovered from the left:
 * once when the line comes into view, in step with the page's scroll, or under the pointer and
 * keyboard focus of its link. Under prefers-reduced-motion the line shows filled, still.
 */
export function OutlineText({
  children,
  as: Tag = "p",
  fill = "view",
  stroke = 1.5,
  ink = "var(--foreground)",
  delay = 0,
  className,
}: {
  /** A short line of text. */
  children: string;
  as?: "h1" | "h2" | "h3" | "p" | "span";
  /** How the ink arrives. */
  fill?: Fill;
  /** The outline width, in px. */
  stroke?: number;
  /** The colour of the outline and of the fill. */
  ink?: string;
  /** For `view`: wait this long (ms) before filling, to stagger several lines. */
  delay?: number;
  className?: string;
}) {
  const ref = React.useRef<HTMLElement>(null);
  const reduced = useReducedMotionPref();
  const seen = useOnScreen(ref, 0.6);
  const [once, setOnce] = React.useState(false);
  const [ratio, setRatio] = React.useState(0);

  React.useEffect(() => {
    if (fill === "view" && seen) setOnce(true);
  }, [fill, seen]);

  React.useEffect(() => {
    if (fill !== "scroll" || reduced) return;
    const el = ref.current;
    if (!el) return;
    let frame = 0;
    const measure = () => {
      frame = 0;
      const box = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      // Empty when the line enters at the bottom, full once it reaches 35 % from the top.
      setRatio(Math.min(1, Math.max(0, (vh - box.top) / (vh * 0.65))));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", onScroll, { passive: true, capture: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll, { capture: true });
      window.removeEventListener("resize", onScroll);
    };
  }, [fill, reduced]);

  const full = reduced || fill === "none" ? (fill === "none" ? 0 : 1) : fill === "view" ? (once ? 1 : 0) : fill === "scroll" ? ratio : 0;
  const clip = `inset(-0.2em ${(1 - full) * 100}% -0.2em -0.05em)`;

  return (
    <Tag ref={ref as React.Ref<never>} data-fill={fill} className={cn("group/outline relative inline-block leading-[0.95] font-semibold tracking-[-0.04em]", className)}>
      <span style={{ WebkitTextStroke: `${stroke}px ${ink}`, color: "transparent" }}>{children}</span>
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-0 select-none",
          fill === "hover" &&
            !reduced &&
            "[clip-path:inset(-0.2em_100%_-0.2em_-0.05em)] group-hover/outline:[clip-path:inset(-0.2em_0%_-0.2em_-0.05em)] group-focus-within/outline:[clip-path:inset(-0.2em_0%_-0.2em_-0.05em)]",
          fill !== "scroll" && "transition-[clip-path] duration-[900ms] ease-[cubic-bezier(0.7,0,0.2,1)] motion-reduce:transition-none",
        )}
        style={{
          color: ink,
          WebkitTextStroke: `${stroke}px ${ink}`,
          ...(fill === "hover" && !reduced ? {} : { clipPath: clip }),
          transitionDelay: fill === "view" ? `${delay}ms` : undefined,
        }}
      >
        {children}
      </span>
    </Tag>
  );
}
