"use client";

/**
 * Progress, from neobrutal-ui (https://neobrutal-ui.andongmin.com).
 * Copyright (c) 2023 Samuel Breznjak. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Progress as ProgressPrimitive } from "@base-ui/react/progress";

import { cn } from "@/lib/utils";

type ProgressProps = Omit<ProgressPrimitive.Root.Props, "value"> & {
  value?: number | null;
};

function Progress({ children, className, value = null, ...props }: ProgressProps) {
  return (
    <ProgressPrimitive.Root
      data-slot="progress"
      value={value}
      {...props}
      className={(state) =>
        cn(
          "flex w-full flex-wrap gap-3",
          typeof className === "function" ? className(state) : className,
        )
      }
    >
      {children}
      <ProgressTrack>
        <ProgressIndicator />
      </ProgressTrack>
    </ProgressPrimitive.Root>
  );
}

function ProgressTrack({ className, ...props }: ProgressPrimitive.Track.Props) {
  return (
    <ProgressPrimitive.Track
      data-slot="progress-track"
      {...props}
      className={(state) =>
        cn(
          "relative flex h-4 w-full items-center overflow-hidden rounded-[6px] border-2 border-foreground bg-surface-1",
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}

function ProgressIndicator({ className, ...props }: ProgressPrimitive.Indicator.Props) {
  return (
    <ProgressPrimitive.Indicator
      data-slot="progress-indicator"
      {...props}
      className={(state) =>
        cn(
          "h-full border-e-2 border-foreground bg-primary transition-all motion-reduce:transition-none data-indeterminate:w-full data-indeterminate:border-e-0 data-indeterminate:bg-[repeating-linear-gradient(-45deg,transparent,transparent_0.5rem,var(--foreground)_0.5rem,var(--foreground)_0.625rem)] motion-safe:data-indeterminate:animate-pulse",
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}

function ProgressLabel({ className, ...props }: ProgressPrimitive.Label.Props) {
  return (
    <ProgressPrimitive.Label
      data-slot="progress-label"
      {...props}
      className={(state) =>
        cn("text-sm font-bold", typeof className === "function" ? className(state) : className)
      }
    />
  );
}

function ProgressValue({ className, ...props }: ProgressPrimitive.Value.Props) {
  return (
    <ProgressPrimitive.Value
      data-slot="progress-value"
      {...props}
      className={(state) =>
        cn(
          "ms-auto text-sm font-medium text-foreground tabular-nums",
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}

export { Progress, ProgressTrack, ProgressIndicator, ProgressLabel, ProgressValue };
