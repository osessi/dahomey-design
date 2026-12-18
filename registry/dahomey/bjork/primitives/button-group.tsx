"use client";

/**
 * BJORK UI, primitives/button-group.tsx, from BJORK UI (https://ui.isaiahbjork.com).
 * Copyright (c) 2026 Isaiah Bjork. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as React from "react";
import { cn } from "@/lib/utils";

export function BjorkButtonGroup({
  className,
  borderless = false,
  ...props
}: React.ComponentProps<"div"> & { borderless?: boolean }) {
  return (
    <div
      role="group"
      className={cn(
        "inline-flex min-w-0 gap-1.5 rounded-[12px] bg-[var(--bjork-surface-muted)] p-1.5 [&>button]:rounded-[12px]",
        borderless ? "border-0" : "border border-[color:var(--bjork-border)]",
        className,
      )}
      {...props}
    />
  );
}
