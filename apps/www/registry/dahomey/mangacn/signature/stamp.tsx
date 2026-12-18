/**
 * Stamp, from mangacn (https://mangacn.romain-sonnet.fr).
 * Copyright (c) 2026 Romcharted. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as React from "react"
import { cn } from "@/lib/utils"

export type StampProps = React.ComponentProps<"span"> & {
  /** Tilt in degrees. */
  rotate?: number
  /** horizontal text, or a vertical seal (top to bottom) */
  orientation?: "horizontal" | "vertical"
  /** Lands with a thump (G5 pop) when it appears. Off with reduced motion. */
  animated?: boolean
  /** accent: the one colour of the kit, for what must stand out · ink: everyday statuses */
  tone?: "accent" | "ink"
}

/*
 * A seal in the accent colour (or in ink with tone="ink"): double square frame (only bubbles are round), heavy lettering, the ink a
 * little uneven (a mask of tiny gaps). Readable: the gaps never cover more than a few percent.
 */
function Stamp({ rotate = -8, orientation = "horizontal", animated = true, tone = "accent", className, style, ...props }: StampProps) {
  return (
    <span
      data-manga="stamp"
      data-orientation={orientation}
      data-tone={tone}
      className={cn(
        "inline-block border-[3px] px-3 py-1.5 font-sfx text-xl leading-none tracking-[0.12em] uppercase",
        tone === "ink"
          ? "border-foreground text-foreground shadow-[inset_0_0_0_2px_var(--background),inset_0_0_0_4px_var(--foreground)]"
          : "border-accent-ink text-accent-ink shadow-[inset_0_0_0_2px_var(--background),inset_0_0_0_4px_var(--mg-accent)]",
        "[mask:radial-gradient(circle_at_30%_40%,#0000_0.6px,#000_1.2px)_0_0/7px_9px,linear-gradient(#000_0_0)] [mask-composite:intersect]",
        orientation === "vertical" && "px-1.5 py-3 [writing-mode:vertical-rl] [text-orientation:upright]",
        animated && "animate-[mg-stamp_249ms_step-end_backwards]",
        className,
      )}
      style={{ rotate: `${rotate}deg`, ...style }}
      {...props}
    />
  )
}

export { Stamp }
