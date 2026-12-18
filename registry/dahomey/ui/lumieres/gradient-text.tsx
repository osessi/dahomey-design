"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { useShouldAnimate } from "@/components/dahomey/lumieres/gradient-hooks";

/** The theme's primary drifting a little towards its second colour: close hues, no rainbow. */
const THEME_TEXT = ["var(--primary)", "color-mix(in oklab, var(--primary) 55%, var(--brand-2, var(--primary)))"];

export type GradientTextProps = {
  children: React.ReactNode;
  /** 2 to 8 CSS colours. Defaults to the theme's primary and a touch of its second colour. */
  colors?: string[];
  /** Direction, in degrees. */
  angle?: number;
  /** The colours travel slowly along the text. */
  animate?: boolean;
  /** One pass, in seconds. */
  duration?: number;
  /** The element to render: span by default, h1 or p for a whole heading or line. */
  as?: "span" | "h1" | "h2" | "h3" | "p" | "strong" | "em";
  className?: string;
};

/**
 * Text painted with a gradient (background-clip: text). It stays real, selectable text whose
 * accessible name is the text itself; in forced-colours mode it falls back to the system text
 * colour. Animated, the colours drift back and forth; they stop under prefers-reduced-motion,
 * off screen and in a hidden tab.
 */
export function GradientText({ children, colors = THEME_TEXT, angle = 90, animate = false, duration = 6, as: Tag = "span", className }: GradientTextProps) {
  const ref = React.useRef<HTMLElement>(null);
  const run = useShouldAnimate(ref, animate);
  // Animated: the list closes on its first colour and the paint is twice as wide, so it can slide.
  const list = animate ? [...colors, colors[0]] : colors;
  const background = `linear-gradient(in oklab ${angle}deg, ${list.join(", ")})`;

  React.useEffect(() => {
    const el = ref.current;
    if (!run || !el || typeof el.animate !== "function") return;
    const a = el.animate([{ backgroundPosition: "0% 50%" }, { backgroundPosition: "100% 50%" }], {
      duration: duration * 1000,
      iterations: Infinity,
      direction: "alternate",
      easing: "ease-in-out",
    });
    return () => a.cancel();
  }, [run, duration]);

  return (
    <Tag
      ref={ref as React.Ref<never>}
      className={cn(
        "box-decoration-clone bg-clip-text text-transparent [-webkit-background-clip:text] forced-colors:bg-none forced-colors:text-[CanvasText]",
        className,
      )}
      style={{ backgroundImage: background, backgroundSize: animate ? "200% 100%" : undefined }}
    >
      {children}
    </Tag>
  );
}
