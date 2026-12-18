"use client";

/**
 * Skeleton, from vip/ui (https://vip-ui.dev).
 * Copyright (c) 2026 vip/ui contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import type { ComponentProps } from "react";
import { cn } from "./utils";

export function Skeleton({
  className,
  children,
  ...props
}: ComponentProps<"div">) {
  return (
    <div
      {...props}
      aria-hidden="true"
      data-slot="skeleton"
      className={cn(
        "relative isolate overflow-hidden rounded-md bg-muted forced-colors:bg-[GrayText]",
        className,
      )}
    >
      {children}
      <div className="pointer-events-none absolute inset-0 bg-linear-to-r from-transparent via-card/60 to-transparent rtl:-scale-x-100 dark:via-foreground/6 motion-safe:animate-[skeleton-sweep_1.6s_linear_infinite] motion-reduce:hidden" />
    </div>
  );
}
