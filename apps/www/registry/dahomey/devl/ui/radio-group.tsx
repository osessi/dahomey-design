"use client";

/**
 * Part of the primitives devl items are built with, written for Dahomey Design on Base UI.
 * Same component names and props as the kit devl calls (button, menu, select…), Dahomey's
 * look: surfaces by tint, radii 6/8/12, no shadows. Not coss ui code. MIT, Dahomey Design.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Radio as RadioPrimitive } from "@base-ui/react/radio";
import { RadioGroup as RadioGroupPrimitive } from "@base-ui/react/radio-group";
import { cn } from "@/lib/utils";

export { RadioGroupPrimitive, RadioPrimitive };

export function RadioGroup({ className, ...props }: RadioGroupPrimitive.Props) {
  return <RadioGroupPrimitive data-slot="radio-group" className={cn("flex flex-col gap-3", className)} {...props} />;
}

export function Radio({ className, ...props }: RadioPrimitive.Root.Props) {
  return (
    <RadioPrimitive.Root
      data-slot="radio"
      className={cn(
        "relative inline-flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-full bg-input outline-none transition-colors after:absolute after:-inset-2 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background data-checked:bg-primary data-disabled:cursor-not-allowed data-disabled:opacity-50",
        className,
      )}
      {...props}
    >
      <RadioPrimitive.Indicator data-slot="radio-indicator" className="size-1.5 rounded-full bg-primary-foreground" />
    </RadioPrimitive.Root>
  );
}
