"use client";

/**
 * Part of the primitives devl items are built with, written for Dahomey Design on Base UI.
 * Same component names and props as the kit devl calls (button, menu, select…), Dahomey's
 * look: surfaces by tint, radii 6/8/12, no shadows. Not coss ui code. MIT, Dahomey Design.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import type * as React from "react";
import { cn } from "@/lib/utils";
import { Input, type InputProps } from "./input";
import { Textarea, type TextareaProps } from "./textarea";

export function InputGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="input-group"
      role="group"
      className={cn(
        "relative flex w-full min-w-0 items-center rounded-md bg-input/70 text-sm text-foreground transition-[background-color,box-shadow] duration-150 hover:bg-input has-[[data-slot=input-group-control]:focus-visible]:inset-ring-1 has-[[data-slot=input-group-control]:focus-visible]:inset-ring-ring has-[[data-slot=input-group-control]:focus-visible]:ring-3 has-[[data-slot=input-group-control]:focus-visible]:ring-ring/20 has-[textarea]:flex-wrap motion-reduce:transition-none",
        className,
      )}
      {...props}
    />
  );
}

const ALIGN = {
  "inline-start": "order-first ps-3 has-[>button]:ps-1",
  "inline-end": "order-last pe-3 has-[>button]:pe-1",
  "block-start": "order-first w-full justify-start px-3 pt-2.5",
  "block-end": "order-last w-full justify-start px-3 pb-2.5",
} as const;

export function InputGroupAddon({ className, align = "inline-start", onMouseDown, ...props }: React.ComponentProps<"div"> & { align?: keyof typeof ALIGN }) {
  return (
    <div
      data-slot="input-group-addon"
      data-align={align}
      onMouseDown={(e) => {
        onMouseDown?.(e);
        if ((e.target as HTMLElement).closest("button,a,input,textarea")) return;
        e.preventDefault();
        e.currentTarget.parentElement?.querySelector<HTMLElement>("[data-slot=input-group-control]")?.focus();
      }}
      className={cn("flex shrink-0 cursor-text items-center gap-2 text-muted-foreground select-none [&_svg:not([class*='size-'])]:size-4", ALIGN[align], className)}
      {...props}
    />
  );
}

export function InputGroupText({ className, ...props }: React.ComponentProps<"span">) {
  return <span data-slot="input-group-text" className={cn("flex items-center gap-2 text-sm text-muted-foreground [&_svg]:pointer-events-none", className)} {...props} />;
}

export function InputGroupInput({ className, ...props }: InputProps) {
  return <Input data-slot="input-group-control" unstyled className={cn("h-8 flex-1 bg-transparent px-3 outline-none placeholder:text-muted-foreground", className)} {...props} />;
}

export function InputGroupTextarea({ className, ...props }: TextareaProps) {
  return <Textarea data-slot="input-group-control" unstyled className={cn("min-h-16 w-full flex-1 resize-none bg-transparent px-3 py-2.5 outline-none placeholder:text-muted-foreground", className)} {...props} />;
}
