"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * The window every product mockup plays in: a thin bar with the screen's path and a live mark,
 * then the scene. The scene is laid out at `designWidth` and scaled down to fit narrower
 * containers, so a mockup reads the same on a phone as on a desktop; wider containers give the
 * scene more room instead of scaling it up. It is an
 * image for assistive tech: `label` says what it shows.
 */
export function MockupFrame({
  path,
  label,
  status,
  designWidth = 640,
  designHeight = 400,
  children,
  className,
}: {
  /** The breadcrumb in the bar: ["app", "ventes", "pipeline"]. */
  path: string[];
  /** What the mockup shows, for screen readers. */
  label: string;
  /** A short word on the right of the bar: « En direct », « Démo ». */
  status?: string;
  designWidth?: number;
  designHeight?: number;
  children: React.ReactNode;
  className?: string;
}) {
  const ref = React.useRef<HTMLDivElement>(null);
  const [scale, setScale] = React.useState(1);
  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const read = () => setScale(Math.min(1, el.clientWidth / designWidth));
    read();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, [designWidth]);

  return (
    <div
      role="img"
      aria-label={label}
      className={cn("w-full overflow-hidden rounded-xl bg-[var(--surface-1,var(--card))] text-foreground shadow-[0_24px_48px_-28px_rgb(0_0_0/0.5),inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_10%,transparent)]", className)}
    >
      <div aria-hidden="true" className="flex h-9 items-center gap-3 border-b border-[color-mix(in_srgb,var(--foreground)_8%,transparent)] px-3.5">
        <span className="flex gap-1.5">
          {[0, 1, 2].map((i) => (
            <span key={i} className="size-2 rounded-full shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_22%,transparent)]" />
          ))}
        </span>
        <span className="flex min-w-0 items-center gap-1.5 font-mono text-[11px] text-muted-foreground">
          {path.map((p, i) => (
            <React.Fragment key={p + i}>
              {i > 0 ? <span className="text-[var(--faint,var(--muted-foreground))]">/</span> : null}
              <span className={cn("truncate", i === path.length - 1 && "text-foreground")}>{p}</span>
            </React.Fragment>
          ))}
        </span>
        {status ? (
          <span className="ml-auto flex items-center gap-1.5 font-mono text-[10px] tracking-[0.1em] text-muted-foreground uppercase">
            <span className="size-1.5 rounded-full bg-[var(--brand-3)] motion-safe:animate-pulse" />
            {status}
          </span>
        ) : null}
      </div>
      <div ref={ref} aria-hidden="true" className="relative w-full overflow-hidden" style={{ height: designHeight * scale }}>
        <div className="absolute top-0 left-0 origin-top-left" style={{ width: scale < 1 ? designWidth : "100%", height: designHeight, transform: scale < 1 ? `scale(${scale})` : undefined }}>
          {children}
        </div>
      </div>
    </div>
  );
}
