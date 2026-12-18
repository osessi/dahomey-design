"use client";

/**
 * Input, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Input as InputPrimitive } from "@base-ui/react/input";
import { cn } from "@/lib/utils";
import type { ComponentProps } from "react";

export type InputProps = Omit<
  ComponentProps<typeof InputPrimitive>,
  "className"
> & {
  /** Optional CSS class names */
  className?: string;
};

/** Same surface as `FieldControl` so the two are visually interchangeable. */
const INPUT_CLASS =
  "flex h-9 w-full min-w-0 rounded-md border border-foreground/25 bg-background px-3 text-base md:text-sm shadow-xs outline-none transition-[background-color,border-color,color,box-shadow] duration-150 ease-out motion-reduce:transition-none file:border-0 file:bg-transparent file:font-medium file:text-sm placeholder:text-muted-foreground/60 focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/80 disabled:cursor-not-allowed disabled:border-foreground/20 disabled:bg-muted disabled:text-muted-foreground disabled:placeholder:text-muted-foreground/70 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40";

/**
 * SmoothUI Input — Base UI primitive (no Radix twin; Radix has no Input).
 * Works standalone and automatically inside `Field` (label, description, error).
 */
const Input = ({ className, type = "text", ...props }: InputProps) => (
  <InputPrimitive
    className={cn(INPUT_CLASS, className)}
    data-slot="input"
    type={type}
    {...props}
  />
);

export default Input;
