"use client";

/**
 * FiltersUI, ui/count-pill.tsx, from FiltersUI (https://filtersui.com).
 * Copyright (c) 2026 Eugen Eşanu. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import type { HTMLAttributes } from "react";
import { cn } from "../lib/cn";
import { formatsFor } from "../lib/format";
import { ARRIVING, SKELETON_FILL, useLoading } from "./skeleton";

export type CountPillProps = Omit<HTMLAttributes<HTMLSpanElement>, "children"> & {
  count: number;
  /** "default": 20px high, 6px radius. "square": 18px high, 5px radius, 11px text. */
  variant?: "default" | "square";
  /** Selected look: accent fill, --fu-on-accent text. */
  on?: boolean;
  format?: (n: number) => string;
  /** Formats the count when no format is given, e.g. "de-DE" prints 1.234. */
  locale?: string;
  /** A pulsing placeholder of the pill's own size. Default: the nearest StatusFrame's loading state. */
  loading?: boolean;
};

export function CountPill({ count, variant = "default", on = false, format, locale, loading: loadingProp, className, ...props }: CountPillProps) {
  const state = useLoading();
  const loading = loadingProp ?? state.loading;
  const text = (format ?? formatsFor(locale).number)(count);
  return (
    <span
      data-state={on ? "on" : "off"}
      className={cn(
        "inline-flex shrink-0 items-center justify-center font-medium tabular-nums",
        "transition-[background-color,color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
        variant === "square"
          ? "h-[18px] min-w-5 rounded-[5px] px-[5px] text-[11px] leading-4"
          : "h-5 min-w-[22px] rounded-[6px] px-1.5 text-[12px] leading-4",
        loading
          ? SKELETON_FILL
          : on
            ? "bg-[var(--primary)] text-[var(--primary-foreground)]"
            : variant === "square"
              ? "bg-[var(--surface-3)] text-[var(--foreground)]"
              : "bg-[var(--surface-2)] text-[var(--foreground)]",
        className,
      )}
      {...props}
    >
      {/* While loading, the number holds the pill's width unseen; when it arrives it fades in once. */}
      {loading ? (
        <span key="skeleton" className="invisible">
          {text}
        </span>
      ) : state.arriving ? (
        <span key="arrived" className={ARRIVING}>
          {text}
        </span>
      ) : (
        text
      )}
    </span>
  );
}
