/**
 * Skeleton, from Neumorphism UI (https://neumorphism-ui.andongmin.com).
 * Copyright (c) 2026 andongmin94. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as React from "react";

import { cn } from "./lib/utils";

function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      aria-hidden="true"
      className={cn(
        "animate-pulse motion-reduce:animate-none rounded-[calc(var(--neu-radius-surface)*0.65)] bg-[var(--neu-surface-low)] [box-shadow:none]",
        className,
      )}
      {...props}
    />
  );
}

export { Skeleton };
