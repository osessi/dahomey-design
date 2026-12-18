/*
 * Based on the Label component of shadcn/ui (https://ui.shadcn.com).
 * MIT License, Copyright (c) 2023 shadcn. Restyled for Dahomey Design.
 */
import * as React from "react";
import { cn } from "@/lib/utils";

/** A form label. Wrap a Checkbox, RadioGroupItem or Switch in it, or point it at a field with htmlFor. */
function Label({ className, ...props }: React.ComponentProps<"label">) {
  return (
    <label
      data-slot="label"
      className={cn(
        "inline-flex items-center gap-2.5 text-[13px] leading-snug font-medium text-foreground select-none has-data-disabled:cursor-not-allowed has-data-disabled:opacity-50 peer-disabled:cursor-not-allowed peer-disabled:opacity-50 group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-50",
        className,
      )}
      {...props}
    />
  );
}

export { Label };
