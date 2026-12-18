/*
 * Based on the Textarea component of shadcn/ui (https://ui.shadcn.com).
 * MIT License, Copyright (c) 2023 shadcn. Restyled for Dahomey Design.
 */
import * as React from "react";
import { cn } from "@/lib/utils";

/** Same field surface as Input. */
const FIELD =
  "w-full min-w-0 rounded-md bg-input/70 text-base text-foreground transition-[background-color,box-shadow] duration-150 outline-none placeholder:text-muted-foreground hover:bg-input focus-visible:bg-input/70 focus-visible:inset-ring-1 focus-visible:inset-ring-ring focus-visible:ring-3 focus-visible:ring-ring/20 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:inset-ring-1 aria-invalid:inset-ring-destructive aria-invalid:focus-visible:ring-destructive/20 motion-reduce:transition-none md:text-sm";

/** Grows with its content (field-sizing), from three lines. */
function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(FIELD, "flex field-sizing-content min-h-24 resize-y px-3 py-2.5 leading-relaxed", className)}
      {...props}
    />
  );
}

export { Textarea };
