"use client";

/**
 * separator (Dahomey, on Base UI, with the shadcn/ui API), from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as React from "react";
import { Separator as SeparatorPrimitive } from "@base-ui/react/separator";
import { cn } from "@/lib/utils";

function Separator({ className, orientation = "horizontal", decorative, ...props }: SeparatorPrimitive.Props & { decorative?: boolean }) {
  void decorative;
  return (
    <SeparatorPrimitive
      data-slot="separator"
      orientation={orientation}
      className={cn("shrink-0 bg-border data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full data-[orientation=vertical]:w-px data-[orientation=vertical]:self-stretch", className)}
      {...props}
    />
  );
}

export { Separator };
