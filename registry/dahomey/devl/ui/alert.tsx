/**
 * Part of the primitives devl items are built with, written for Dahomey Design on Base UI.
 * Same component names and props as the kit devl calls (button, menu, select…), Dahomey's
 * look: surfaces by tint, radii 6/8/12, no shadows. Not coss ui code. MIT, Dahomey Design.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import type * as React from "react";
import { cn } from "@/lib/utils";

const TONE = {
  default: "bg-accent text-foreground",
  info: "bg-[color-mix(in_srgb,var(--brand-2)_12%,transparent)] [&_svg]:text-[color-mix(in_srgb,var(--brand-2)_70%,var(--foreground))]",
  success: "bg-[color-mix(in_srgb,var(--brand-3)_12%,transparent)] [&_svg]:text-[color-mix(in_srgb,var(--brand-3)_70%,var(--foreground))]",
  warning: "bg-[color-mix(in_srgb,var(--primary)_12%,transparent)] [&_svg]:text-[color-mix(in_srgb,var(--primary)_70%,var(--foreground))]",
  error: "bg-[color-mix(in_srgb,var(--destructive)_12%,transparent)] [&_svg]:text-[color-mix(in_srgb,var(--destructive)_70%,var(--foreground))]",
} as const;

export function Alert({ className, variant = "default", ...props }: React.ComponentProps<"div"> & { variant?: keyof typeof TONE }) {
  return (
    <div
      data-slot="alert"
      role="alert"
      className={cn("relative grid w-full grid-cols-[auto_1fr_auto] items-start gap-x-3 gap-y-0.5 rounded-lg px-4 py-3 text-sm has-[>svg]:grid-cols-[auto_1fr_auto] [&>svg]:mt-0.5 [&>svg]:size-4 [&>svg]:row-span-2", TONE[variant], className)}
      {...props}
    />
  );
}

export function AlertTitle({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="alert-title" className={cn("col-start-2 font-medium", className)} {...props} />;
}

export function AlertDescription({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="alert-description" className={cn("col-start-2 text-muted-foreground", className)} {...props} />;
}

export function AlertAction({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="alert-action" className={cn("col-start-3 row-span-2 row-start-1 flex items-center gap-2 self-center", className)} {...props} />;
}
