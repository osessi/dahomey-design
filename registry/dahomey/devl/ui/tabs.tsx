"use client";

/**
 * Part of the primitives devl items are built with, written for Dahomey Design on Base UI.
 * Same component names and props as the kit devl calls (button, menu, select…), Dahomey's
 * look: surfaces by tint, radii 6/8/12, no shadows. Not coss ui code. MIT, Dahomey Design.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Tabs as TabsPrimitive } from "@base-ui/react/tabs";
import { cn } from "@/lib/utils";

type TabsVariant = "default" | "underline";
type TabsSize = "sm" | "default" | "lg";

export function Tabs({ className, ...props }: TabsPrimitive.Root.Props) {
  return <TabsPrimitive.Root data-slot="tabs" className={cn("flex flex-col gap-2 data-[orientation=vertical]:flex-row", className)} {...props} />;
}

export function TabsList({ className, variant = "default", size = "default", children, ...props }: TabsPrimitive.List.Props & { variant?: TabsVariant; size?: TabsSize }) {
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      data-variant={variant}
      data-size={size}
      className={cn(
        "group/tabs-list relative z-0 flex w-fit items-center gap-0.5 text-muted-foreground data-[orientation=vertical]:flex-col",
        variant === "default" ? "rounded-md bg-[color-mix(in_srgb,var(--foreground)_6%,transparent)] p-0.5" : "gap-3 shadow-[inset_0_-1px_var(--border)] data-[orientation=vertical]:shadow-[inset_-1px_0_var(--border)]",
        className,
      )}
      {...props}
    >
      {children}
      <TabsPrimitive.Indicator
        data-slot="tabs-indicator"
        className={cn(
          "absolute -z-1 transition-[width,height,translate] duration-200 ease-out motion-reduce:transition-none",
          variant === "default"
            ? "top-(--active-tab-top) left-(--active-tab-left) h-(--active-tab-height) w-(--active-tab-width) rounded-sm bg-[var(--surface-1,var(--background))] dark:bg-[color-mix(in_srgb,var(--foreground)_12%,transparent)]"
            : "bottom-0 left-(--active-tab-left) h-0.5 w-(--active-tab-width) translate-y-px rounded-full bg-foreground data-[orientation=vertical]:top-(--active-tab-top) data-[orientation=vertical]:right-0 data-[orientation=vertical]:left-auto data-[orientation=vertical]:h-(--active-tab-height) data-[orientation=vertical]:w-0.5",
        )}
      />
    </TabsPrimitive.List>
  );
}

const TAB_SIZE: Record<TabsSize, string> = { sm: "h-6 px-2 text-xs", default: "h-7 px-2.5 text-sm", lg: "h-8 px-3 text-sm" };

export function TabsTab({ className, size, ...props }: TabsPrimitive.Tab.Props & { size?: TabsSize }) {
  return (
    <TabsPrimitive.Tab
      data-slot="tabs-tab"
      className={cn(
        "relative inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-sm font-medium whitespace-nowrap outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring data-active:text-foreground data-disabled:pointer-events-none data-disabled:opacity-50 group-data-[variant=underline]/tabs-list:px-0.5 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        size ? TAB_SIZE[size] : "h-7 px-2.5 text-sm group-data-[size=sm]/tabs-list:h-6 group-data-[size=sm]/tabs-list:px-2 group-data-[size=sm]/tabs-list:text-xs group-data-[size=lg]/tabs-list:h-8",
        className,
      )}
      {...props}
    />
  );
}

export function TabsPanel({ className, ...props }: TabsPrimitive.Panel.Props) {
  return <TabsPrimitive.Panel data-slot="tabs-panel" className={cn("flex-1 outline-none", className)} {...props} />;
}
