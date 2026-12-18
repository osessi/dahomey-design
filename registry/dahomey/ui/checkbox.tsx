/*
 * Based on the Checkbox component of shadcn/ui (https://ui.shadcn.com).
 * MIT License, Copyright (c) 2023 shadcn. Restyled for Dahomey Design.
 */
"use client";

import { Checkbox as CheckboxPrimitive } from "@base-ui/react/checkbox";
import { cn } from "@/lib/utils";

/** Checkbox with a tick that draws itself in, and an indeterminate (mixed) state. */
function Checkbox({ className, ...props }: CheckboxPrimitive.Root.Props) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        "peer relative inline-flex size-[18px] shrink-0 cursor-pointer items-center justify-center rounded-[5px] bg-input text-primary-foreground outline-none transition-colors duration-150 after:absolute after:-inset-2 hover:not-data-checked:not-data-indeterminate:bg-[color-mix(in_srgb,var(--input),var(--foreground)_10%)] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background data-checked:bg-primary data-indeterminate:bg-primary data-disabled:cursor-not-allowed data-disabled:opacity-50 aria-invalid:inset-ring-1 aria-invalid:inset-ring-destructive motion-reduce:transition-none",
        className,
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        className="group/indicator grid place-content-center text-current"
      >
        <svg
          viewBox="0 0 18 18"
          className="size-[14px] fill-none stroke-current stroke-[2.25] [stroke-linecap:round] [stroke-linejoin:round]"
          aria-hidden="true"
        >
          {/* Tick, drawn in by animating its dash offset; a dash when indeterminate. */}
          <path
            d="M4 9.5 7.5 13 14 5.5"
            pathLength={1}
            className="[stroke-dasharray:1] [stroke-dashoffset:0] transition-[stroke-dashoffset] duration-200 ease-out group-data-ending-style/indicator:[stroke-dashoffset:1] group-data-indeterminate/indicator:hidden group-data-starting-style/indicator:[stroke-dashoffset:1] motion-reduce:transition-none"
          />
          <path d="M4.5 9h9" className="hidden group-data-indeterminate/indicator:block" />
        </svg>
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
}

export { Checkbox };
