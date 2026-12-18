"use client";

/**
 * Part of the primitives devl items are built with, written for Dahomey Design on Base UI.
 * Same component names and props as the kit devl calls (button, menu, select…), Dahomey's
 * look: surfaces by tint, radii 6/8/12, no shadows. Not coss ui code. MIT, Dahomey Design.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Input as InputPrimitive } from "@base-ui/react/input";
import type * as React from "react";
import { cn } from "@/lib/utils";

export const FIELD =
  "w-full min-w-0 rounded-md bg-input/70 text-sm text-foreground transition-[background-color,box-shadow] duration-150 outline-none placeholder:text-muted-foreground hover:bg-input focus-visible:inset-ring-1 focus-visible:inset-ring-ring focus-visible:ring-3 focus-visible:ring-ring/20 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:inset-ring-1 aria-invalid:inset-ring-destructive motion-reduce:transition-none";

const HEIGHT = { sm: "h-7 px-2.5 text-[13px]", default: "h-8 px-3", lg: "h-9 px-3" } as const;

export type InputProps = Omit<React.ComponentProps<"input">, "size"> & { size?: "sm" | "default" | "lg" | number; unstyled?: boolean; nativeInput?: boolean };

export function Input({ className, size = "default", unstyled = false, nativeInput, ...props }: InputProps) {
  void nativeInput;
  const box = typeof size === "number" ? undefined : HEIGHT[size];
  return (
    <InputPrimitive
      data-slot="input"
      size={typeof size === "number" ? size : undefined}
      className={cn(!unstyled && FIELD, !unstyled && box, className)}
      {...props}
    />
  );
}
