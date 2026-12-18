// Adapted from shadcn/ui (https://ui.shadcn.com), MIT License, Copyright (c) 2023 shadcn.
import type * as React from "react";
import { cn } from "@/lib/utils";

function Kbd({ className, ...props }: React.ComponentProps<"kbd">) {
  return (
    <kbd
      data-slot="kbd"
      className={cn(
        "pointer-events-none inline-flex h-5 w-fit min-w-5 items-center justify-center gap-1 rounded-[4px] bg-[var(--surface-3,var(--accent))] px-1.5 font-mono text-[11px] leading-none font-medium text-muted-foreground select-none",
        // On a filled button or in a tooltip, a translucent key that takes the text colour.
        "in-data-[slot=button]:bg-black/18 in-data-[slot=button]:text-current in-data-[slot=tooltip-content]:bg-background/15 in-data-[slot=tooltip-content]:text-current",
        "[&_svg:not([class*='size-'])]:size-3",
        className,
      )}
      {...props}
    />
  );
}

function KbdGroup({ className, ...props }: React.ComponentProps<"kbd">) {
  return <kbd data-slot="kbd-group" className={cn("inline-flex items-center gap-1", className)} {...props} />;
}

export { Kbd, KbdGroup };
