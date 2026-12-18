/**
 * Marquee, from GetUrUI (https://geturui.com).
 * Copyright (c) 2026 geturui.com. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as React from "react";
import { cn } from "@/lib/utils";

export interface MarqueeProps {
  children: React.ReactNode;
  /** Seconds per loop. */
  duration?: number;
  reverse?: boolean;
  pauseOnHover?: boolean;
  className?: string;
}

/** Infinite horizontal scroller with faded edges. Pauses on hover; stops under reduced motion. */
export function Marquee({ children, duration = 40, reverse, pauseOnHover = true, className }: MarqueeProps) {
  return (
    <div className={cn("group/marquee [mask-image:linear-gradient(90deg,transparent,#000_10%,#000_90%,transparent)] relative overflow-hidden", className)}>
      <div
        className={cn(
          "flex w-max gap-4 animate-[gu-marquee_var(--marquee-duration,40s)_linear_infinite] motion-reduce:animate-none",
          pauseOnHover && "group-hover/marquee:[animation-play-state:paused]",
        )}
        style={{ ["--marquee-duration" as string]: `${duration}s`, animationDirection: reverse ? "reverse" : undefined }}
      >
        <div className="flex gap-4">{children}</div>
        <div className="flex gap-4" aria-hidden>
          {children}
        </div>
      </div>
    </div>
  );
}
