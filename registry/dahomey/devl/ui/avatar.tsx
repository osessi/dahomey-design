"use client";

/**
 * Part of the primitives devl items are built with, written for Dahomey Design on Base UI.
 * Same component names and props as the kit devl calls (button, menu, select…), Dahomey's
 * look: surfaces by tint, radii 6/8/12, no shadows. Not coss ui code. MIT, Dahomey Design.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Avatar as AvatarPrimitive } from "@base-ui/react/avatar";
import type * as React from "react";
import { cn } from "@/lib/utils";

export function Avatar({ className, ...props }: AvatarPrimitive.Root.Props) {
  return (
    <AvatarPrimitive.Root
      data-slot="avatar"
      className={cn("relative inline-flex size-(--avatar-size,--spacing(8)) shrink-0 items-center justify-center overflow-hidden rounded-full bg-accent align-middle text-xs font-medium select-none", className)}
      {...props}
    />
  );
}

export function AvatarImage({ className, ...props }: AvatarPrimitive.Image.Props) {
  return <AvatarPrimitive.Image data-slot="avatar-image" className={cn("size-full object-cover", className)} {...props} />;
}

export function AvatarFallback({ className, ...props }: AvatarPrimitive.Fallback.Props) {
  return <AvatarPrimitive.Fallback data-slot="avatar-fallback" className={cn("flex size-full items-center justify-center rounded-full bg-accent text-accent-foreground", className)} {...props} />;
}

export function AvatarGroup({ className, topmost = "first", ...props }: React.ComponentProps<"div"> & { topmost?: "first" | "last" }) {
  return (
    <div
      data-slot="avatar-group"
      className={cn("flex -space-x-2 *:data-[slot=avatar]:ring-2 *:data-[slot=avatar]:ring-background", topmost === "first" && "*:data-[slot=avatar]:[&:nth-child(1)]:z-30 *:data-[slot=avatar]:[&:nth-child(2)]:z-20 *:data-[slot=avatar]:[&:nth-child(3)]:z-10", className)}
      {...props}
    />
  );
}

export function AvatarGroupCount({ className, ...props }: AvatarPrimitive.Root.Props) {
  return <Avatar data-slot="avatar" className={cn("bg-surface-3 text-muted-foreground tabular-nums", className)} {...props} />;
}
