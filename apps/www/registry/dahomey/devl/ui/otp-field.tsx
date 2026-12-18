"use client";

/**
 * Part of the primitives devl items are built with, written for Dahomey Design on Base UI.
 * Same component names and props as the kit devl calls (button, menu, select…), Dahomey's
 * look: surfaces by tint, radii 6/8/12, no shadows. Not coss ui code. MIT, Dahomey Design.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { OTPField as OTPFieldPrimitive } from "@base-ui/react/otp-field";
import type * as React from "react";
import { cn } from "@/lib/utils";

export function OTPField({ className, size = "default", ...props }: OTPFieldPrimitive.Root.Props & { size?: "sm" | "default" | "lg" }) {
  return <OTPFieldPrimitive.Root data-slot="otp-field" data-size={size} className={cn("group/otp flex items-center gap-2", className)} {...props} />;
}

export function OTPFieldInput({ className, ...props }: OTPFieldPrimitive.Input.Props) {
  return (
    <OTPFieldPrimitive.Input
      data-slot="otp-field-input"
      className={cn(
        "h-10 w-9 rounded-md group-data-[size=lg]/otp:h-12 group-data-[size=lg]/otp:w-11 group-data-[size=sm]/otp:h-8 group-data-[size=sm]/otp:w-7 group-data-[size=sm]/otp:text-base bg-input/70 text-center font-mono text-lg text-foreground tabular-nums outline-none transition-[background-color,box-shadow] duration-150 hover:bg-input focus-visible:inset-ring-1 focus-visible:inset-ring-ring focus-visible:ring-3 focus-visible:ring-ring/20 disabled:opacity-50 aria-invalid:inset-ring-1 aria-invalid:inset-ring-destructive motion-reduce:transition-none",
        className,
      )}
      {...props}
    />
  );
}

export function OTPFieldSeparator({ className, ...props }: React.ComponentProps<"span">) {
  return <span data-slot="otp-field-separator" aria-hidden className={cn("h-px w-3 bg-border", className)} {...props} />;
}
