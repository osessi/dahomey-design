"use client"

/**
 * mdxcn, graph-frame/graph-arrow.tsx, from mdxcn (https://mdxcn.dev).
 * Copyright (c) 2026 Keshav Bagaade. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { cn } from "@/lib/utils"

function GraphArrow({
  accent = false,
  stretch = false,
  className,
}: {
  accent?: boolean
  stretch?: boolean
  className?: string
}) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "flex min-w-6 items-center gap-1",
        stretch && "min-w-10 flex-1",
        accent ? "text-graph-accent" : "text-graph-frame",
        className
      )}
    >
      {stretch ? (
        <span className="h-px min-w-6 flex-1 border-t border-dashed border-current" />
      ) : (
        <span>- - -</span>
      )}
      <span className="shrink-0">▶</span>
    </div>
  )
}

export { GraphArrow }
