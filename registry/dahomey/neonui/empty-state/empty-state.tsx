"use client";

/**
 * EmptyState, from Lagune Ops (https://ui.neon.com).
 * Copyright 2026 Databricks, Inc. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Inbox } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";

import { cn } from "@/lib/utils";

export type EmptyStateProps = Omit<ComponentProps<"div">, "title"> & {
  /** One line naming what's missing, e.g. "No apps yet". */
  title: ReactNode;
  /** Optional supporting line explaining how the space fills. */
  description?: ReactNode;
  /** Replace the faded tray icon, e.g. with an icon of your own. */
  icon?: ReactNode;
  /** Optional call to action, e.g. a Button. */
  action?: ReactNode;
  /** Vertical breathing room. */
  size?: "sm" | "md" | "lg";
  /**
   * "panel" draws the dashed frame and stripe wash; "bare" drops both for
   * embedding inside an already-bordered surface, e.g. a chat pane.
   */
  variant?: "panel" | "bare";
};

/* ─────────────────────────────────────────────────────────
 * An intentional empty state, not an absence. Three moves
 * from the Neon identity mark the space as "waiting":
 *
 *  texture   faint 45° hairline stripes wash the panel —
 *            the same fill MetricCard draws under trends,
 *            here reading as unclaimed ground
 *  mark      the Neon mark faded to a watermark — the
 *            brand holding the space open
 *  type      one foreground line, one muted line, action
 *            last; everything else stays quiet
 * ───────────────────────────────────────────────────────── */
const SIZE_PADDING: Record<NonNullable<EmptyStateProps["size"]>, string> = {
  lg: "px-8 py-20",
  md: "px-6 py-14",
  sm: "px-4 py-8",
};

/** Without an icon of its own, an empty tray (lucide), faded into the panel. */
const FadedMark = () => <Inbox aria-hidden="true" className="size-5 text-muted-foreground/40" />;

export const EmptyState = ({
  action,
  className,
  description,
  icon,
  size = "md",
  title,
  variant = "panel",
  ...props
}: EmptyStateProps) => (
  <div
    className={cn(
      "relative isolate flex flex-col items-center justify-center text-center",
      variant === "panel" && "rounded-lg border border-border/60 border-dashed",
      SIZE_PADDING[size],
      className
    )}
    data-slot="empty-state"
    data-variant={variant}
    {...props}
  >
    {variant === "panel" ? (
      <div
        aria-hidden="true"
        className="-z-10 absolute inset-0 bg-[repeating-linear-gradient(-45deg,var(--border)_0_1px,transparent_1px_7px)] opacity-[0.18]"
      />
    ) : null}
    <span
      aria-hidden="true"
      className="mb-3 text-muted-foreground/70 [&_svg:not([class*='size-'])]:size-5"
      data-slot="empty-state-icon"
    >
      {icon ?? <FadedMark />}
    </span>
    <p className="text-balance font-medium text-foreground text-sm">{title}</p>
    {description ? (
      <p className="mt-1.5 max-w-xs text-pretty text-muted-foreground text-xs leading-5">
        {description}
      </p>
    ) : null}
    {action ? <div className="mt-5">{action}</div> : null}
  </div>
);
