/*
 * Based on the Input component of shadcn/ui (https://ui.shadcn.com).
 * MIT License, Copyright (c) 2023 shadcn. Restyled for Dahomey Design.
 */
import * as React from "react";
import { Input as InputPrimitive } from "@base-ui/react/input";
import { cn } from "@/lib/utils";

/**
 * Field surface, repeated in Textarea and SelectTrigger: a translucent
 * tone (no border) that reads on any surface, a crisp focus ring, red when
 * aria-invalid.
 */
const FIELD =
  "w-full min-w-0 rounded-md bg-input/70 text-base text-foreground transition-[background-color,box-shadow] duration-150 outline-none placeholder:text-muted-foreground hover:bg-input focus-visible:bg-input/70 focus-visible:inset-ring-1 focus-visible:inset-ring-ring focus-visible:ring-3 focus-visible:ring-ring/20 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:inset-ring-1 aria-invalid:inset-ring-destructive aria-invalid:focus-visible:ring-destructive/20 motion-reduce:transition-none md:text-sm";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(
        FIELD,
        "h-10 px-3 file:mr-3 file:inline-flex file:h-7 file:rounded-sm file:border-0 file:bg-accent file:px-2 file:text-[13px] file:font-medium file:text-foreground",
        className,
      )}
      {...props}
    />
  );
}

export { Input };
