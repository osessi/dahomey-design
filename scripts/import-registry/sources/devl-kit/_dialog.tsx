"use client";

import type * as React from "react";
import { cn } from "@/lib/utils";

export const BACKDROP = "fixed inset-0 z-50 bg-black/50 transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none";
export const VIEWPORT = "fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center";
export const POPUP =
  "relative flex max-h-[calc(100dvh-2rem)] w-full max-w-lg flex-col overflow-hidden rounded-xl bg-popover text-popover-foreground outline-none transition-[opacity,scale] duration-150 ease-out data-ending-style:scale-[0.97] data-ending-style:opacity-0 data-starting-style:scale-[0.97] data-starting-style:opacity-0 motion-reduce:transition-none";

export function Header({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="dialog-header" className={cn("flex flex-col gap-1.5 p-6 pb-3", className)} {...props} />;
}

export function Footer({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="dialog-footer" className={cn("flex flex-col-reverse gap-2 bg-surface-1 px-6 py-4 sm:flex-row sm:justify-end", className)} {...props} />;
}
