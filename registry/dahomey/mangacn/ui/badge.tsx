/**
 * Badge, from mangacn (https://mangacn.romain-sonnet.fr).
 * Copyright (c) 2026 Romcharted. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as React from "react"
import { cn } from "@/lib/utils"

import { Badge as ShadcnBadge } from "@/components/dahomey/badge"

type ShadcnProps = React.ComponentProps<typeof ShadcnBadge>

const VARIANTS = {
  default: "default",
  outline: "outline",
  tone: "outline",
  destructive: "destructive",
  burst: "default",
  stamp: "outline",
} as const

export type BadgeVariant = keyof typeof VARIANTS

export type BadgeProps = Omit<ShadcnProps, "variant"> & {
  /** default: ink flat · outline · tone: screentone tab at the start · destructive: accent flat · burst: "NEW!" star · stamp: tilted accent stamp */
  variant?: BadgeVariant
  /** Adds a small square status dot before the label. */
  dot?: boolean
}

const variants: Record<BadgeVariant, string> = {
  default: "border-foreground bg-foreground text-background [a]:hover:bg-foreground [a]:hover:underline",
  outline: "border-foreground bg-background text-foreground [a]:hover:bg-background [a]:hover:text-foreground [a]:hover:underline",
  // the tone is a small tab at the start; the label stays on paper
  tone: "isolate border-foreground bg-background ps-4 text-foreground before:absolute before:inset-y-0 before:start-0 before:-z-10 before:w-2 before:border-e-[length:var(--mg-bw-fine)] before:border-foreground before:tone-50 before:content-[''] [a]:hover:bg-background [a]:hover:underline",
  // under 32px a serrated edge eats the label: badges get a clean accent flat
  // G8 error: a "!" mark before the label
  destructive: "before:content-['!'] before:font-sfx before:-me-0.5 border-accent-ink bg-accent-ink text-background dark:bg-accent-ink [a]:hover:bg-accent-ink [a]:hover:underline",
  burst: [
    // G8 "new": a burst, popping in (G5)
    "isolate my-2 overflow-visible border-transparent bg-transparent px-3 text-background animate-pop [a]:hover:bg-transparent",
    "before:absolute before:-inset-x-2.5 before:-inset-y-3 before:-z-10 before:bg-foreground before:content-[''] before:shape-burst",
  ].join(" "),
  stamp: [
    "animate-pop -rotate-6 rtl:rotate-6 border-accent-ink bg-transparent px-2.5 font-sfx text-xs tracking-[0.15em] text-accent-ink",
    "shadow-[inset_0_0_0_2px_var(--background),inset_0_0_0_3px_var(--mg-accent)] [a]:hover:bg-transparent [a]:hover:text-accent-ink",
  ].join(" "),
}

function Badge({ variant = "default", dot = false, className, children, ...props }: BadgeProps) {
  return (
    <ShadcnBadge
      data-manga="badge"
      data-variant={variant}
      variant={VARIANTS[variant]}
      className={cn(
        "relative h-6 gap-1.5 rounded-(--radius) border-[length:var(--mg-bw)] px-2 font-letter text-sm tracking-wide uppercase transition-none",
        "focus-visible:ring-0 focus-ink aria-invalid:ring-0",
        variants[variant],
        className,
      )}
      {...props}
    >
      {dot && <span aria-hidden className="size-2 shrink-0 bg-current" />}
      {children}
    </ShadcnBadge>
  )
}

export { Badge }
