"use client";

/**
 * progress (Dahomey, on Base UI, with the shadcn/ui API), from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as React from "react";
import { Progress as ProgressPrimitive } from "@base-ui/react/progress";
import { cn } from "@/lib/utils";

function Progress({ className, value = null, ...props }: Omit<ProgressPrimitive.Root.Props, "value"> & { value?: number | null }) {
  return (
    <ProgressPrimitive.Root value={value} data-slot="progress" className={cn("relative h-2 w-full overflow-hidden rounded-full bg-[color-mix(in_srgb,var(--primary)_14%,transparent)]", className)} {...props}>
      <ProgressPrimitive.Track className="h-full">
        <ProgressPrimitive.Indicator data-slot="progress-indicator" className="h-full bg-primary transition-all duration-300 motion-reduce:transition-none" />
      </ProgressPrimitive.Track>
    </ProgressPrimitive.Root>
  );
}

export { Progress };
