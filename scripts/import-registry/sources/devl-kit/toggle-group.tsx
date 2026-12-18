"use client";

import { Toggle as TogglePrimitive } from "@base-ui/react/toggle";
import { ToggleGroup as ToggleGroupPrimitive } from "@base-ui/react/toggle-group";
import { cn } from "@/lib/utils";
import { TOGGLE } from "./toggle";

export function ToggleGroup({ className, size = "default", variant = "default", ...props }: ToggleGroupPrimitive.Props & { size?: "sm" | "default" | "lg"; variant?: "default" | "outline" }) {
  return (
    <ToggleGroupPrimitive
      data-slot="toggle-group"
      data-size={size}
      data-variant={variant}
      className={cn("group/toggle-group inline-flex items-center gap-0.5", variant === "outline" && "rounded-md bg-[color-mix(in_srgb,var(--foreground)_6%,transparent)] p-0.5", className)}
      {...props}
    />
  );
}

export function ToggleGroupItem({ className, ...props }: TogglePrimitive.Props) {
  return <TogglePrimitive data-slot="toggle-group-item" className={cn(TOGGLE, "group-data-[size=sm]/toggle-group:h-7 group-data-[size=sm]/toggle-group:min-w-7", className)} {...props} />;
}
