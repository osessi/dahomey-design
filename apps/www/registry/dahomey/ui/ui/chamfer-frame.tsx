import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Diamond } from "@/components/dahomey/ui/diamond";

/**
 * A frame with two cut corners (top-left, bottom-right), a hairline rim that follows the cuts,
 * and registration marks (a cross and a diamond) on the two other corners. `tone="graphite"`
 * is a dark graphite panel, in light and dark mode alike.
 */
export function ChamferFrame({
  children,
  className,
  innerClassName,
  tone = "surface",
  marks = true,
  cut = 16,
}: {
  children: ReactNode;
  className?: string;
  innerClassName?: string;
  tone?: "surface" | "graphite";
  /** Registration marks on the top-right and bottom-left corners (hidden under 640 px of frame width). */
  marks?: boolean;
  /** Size of the cut corners, in pixels. */
  cut?: number;
}) {
  const edge = tone === "graphite" ? "rgb(245 246 240 / 0.16)" : "color-mix(in srgb, var(--foreground) 16%, transparent)";
  const style = { "--c": `${cut}px`, "--edge": edge } as CSSProperties;
  return (
    <div className={cn("@container relative", className)} style={style}>
      <div
        className={cn(
          "relative h-full overflow-hidden [clip-path:polygon(var(--c)_0,100%_0,100%_calc(100%-var(--c)),calc(100%-var(--c))_100%,0_100%,0_var(--c))]",
          tone === "graphite" ? "bg-[#151610] text-[#f5f6f0]" : "bg-[var(--surface-1,var(--card))] text-foreground",
          innerClassName,
        )}
      >
        {children}
        {/* The rim: an inset hairline, plus the two diagonals of the cut corners. */}
        <span aria-hidden="true" className="pointer-events-none absolute inset-0 z-[5] shadow-[inset_0_0_0_1px_var(--edge)]">
          <span className="absolute top-[var(--c)] left-0 h-px w-[calc(var(--c)*1.4142)] origin-top-left -rotate-45 bg-[var(--edge)]" />
          <span className="absolute top-[calc(100%-1px)] left-[calc(100%-var(--c))] h-px w-[calc(var(--c)*1.4142)] origin-bottom-left -rotate-45 bg-[var(--edge)]" />
        </span>
      </div>
      {marks ? (
        <>
          <Mark className="top-0 right-0" />
          <Mark className="bottom-0 left-0" />
        </>
      ) : null}
    </div>
  );
}

function Mark({ className }: { className: string }) {
  return (
    <span aria-hidden="true" className={cn("pointer-events-none absolute z-[6] size-0", className)}>
      <span className="absolute top-0 -left-7 hidden h-px w-14 bg-[color-mix(in_srgb,var(--foreground)_11%,transparent)] @[640px]:block" />
      <span className="absolute -top-7 left-0 hidden h-14 w-px bg-[color-mix(in_srgb,var(--foreground)_11%,transparent)] @[640px]:block" />
      <Diamond outline className="absolute -top-[3px] -left-[3px]" />
    </span>
  );
}
