/*
 * Based on the RadioGroup component of shadcn/ui (https://ui.shadcn.com).
 * MIT License, Copyright (c) 2023 shadcn. Restyled for Dahomey Design.
 */
"use client";

import { Radio as RadioPrimitive } from "@base-ui/react/radio";
import { RadioGroup as RadioGroupPrimitive } from "@base-ui/react/radio-group";
import { cn } from "@/lib/utils";

/** A set of radios: arrow keys move the selection, Tab leaves the group. */
function RadioGroup({ className, ...props }: RadioGroupPrimitive.Props) {
  return <RadioGroupPrimitive data-slot="radio-group" className={cn("grid w-full gap-3", className)} {...props} />;
}

function RadioGroupItem({ className, ...props }: RadioPrimitive.Root.Props) {
  return (
    <RadioPrimitive.Root
      data-slot="radio-group-item"
      className={cn(
        "peer relative inline-flex aspect-square size-[18px] shrink-0 cursor-pointer items-center justify-center rounded-full bg-input outline-none transition-colors duration-150 after:absolute after:-inset-2 hover:not-data-checked:bg-[color-mix(in_srgb,var(--input),var(--foreground)_10%)] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background data-checked:bg-primary data-disabled:cursor-not-allowed data-disabled:opacity-50 aria-invalid:inset-ring-1 aria-invalid:inset-ring-destructive motion-reduce:transition-none",
        className,
      )}
      {...props}
    >
      <RadioPrimitive.Indicator
        data-slot="radio-group-indicator"
        className="size-1.5 rounded-full bg-primary-foreground transition-transform duration-200 ease-[cubic-bezier(.6,0,.2,1)] data-ending-style:scale-0 data-starting-style:scale-0 motion-reduce:transition-none"
      />
    </RadioPrimitive.Root>
  );
}

export { RadioGroup, RadioGroupItem };
