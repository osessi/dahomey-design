// Adapted from shadcn/ui (https://ui.shadcn.com), MIT License, Copyright (c) 2023 shadcn.
"use client";

import { Tabs as TabsPrimitive } from "@base-ui/react/tabs";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

function Tabs({ className, orientation = "horizontal", ...props }: TabsPrimitive.Root.Props) {
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      data-orientation={orientation}
      orientation={orientation}
      className={cn("group/tabs flex gap-3 data-[orientation=horizontal]:flex-col", className)}
      {...props}
    />
  );
}

const tabsListVariants = cva(
  "group/tabs-list relative isolate inline-flex w-fit items-center text-muted-foreground group-data-[orientation=vertical]/tabs:h-fit group-data-[orientation=vertical]/tabs:flex-col group-data-[orientation=vertical]/tabs:items-stretch",
  {
    variants: {
      variant: {
        /** A tray on surface 3; the active tab is a lighter tile that slides. */
        default: "gap-0.5 rounded-md bg-[var(--surface-3,var(--accent))] p-[3px] group-data-[orientation=horizontal]/tabs:h-9",
        /** Bare tabs; the active one is underlined by a bar that slides. */
        line: "gap-1 group-data-[orientation=horizontal]/tabs:h-9",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

function TabsList({
  className,
  variant = "default",
  activateOnFocus = true,
  children,
  ...props
}: TabsPrimitive.List.Props & VariantProps<typeof tabsListVariants>) {
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      data-variant={variant}
      // Arrow keys select as they move: panels are already rendered, so there is no cost.
      activateOnFocus={activateOnFocus}
      className={cn(tabsListVariants({ variant }), className)}
      {...props}
    >
      {children}
      <TabsIndicator />
    </TabsPrimitive.List>
  );
}

/** The sliding tile (or bar, in the line variant) behind the active tab. Rendered by TabsList. */
function TabsIndicator({ className, ...props }: TabsPrimitive.Indicator.Props) {
  return (
    <TabsPrimitive.Indicator
      data-slot="tabs-indicator"
      aria-hidden="true"
      // Places the indicator before hydration, so a server-rendered page never shows it late.
      renderBeforeHydration
      className={cn(
        "pointer-events-none absolute top-0 left-0 -z-10 translate-x-(--active-tab-left) translate-y-(--active-tab-top)",
        "transition-[translate,width,height] duration-350 ease-[cubic-bezier(.6,0,.2,1)] motion-reduce:transition-none",
        // default: a tile the size of the active tab
        "group-data-[variant=default]/tabs-list:h-(--active-tab-height) group-data-[variant=default]/tabs-list:w-(--active-tab-width) group-data-[variant=default]/tabs-list:rounded-sm group-data-[variant=default]/tabs-list:bg-[var(--surface-1,var(--card))]",
        // line, horizontal: a 2px bar under the active tab
        "group-data-[variant=line]/tabs-list:bg-primary group-data-[orientation=horizontal]/tabs:group-data-[variant=line]/tabs-list:h-0.5 group-data-[orientation=horizontal]/tabs:group-data-[variant=line]/tabs-list:w-(--active-tab-width) group-data-[orientation=horizontal]/tabs:group-data-[variant=line]/tabs-list:translate-y-[calc(var(--active-tab-top)+var(--active-tab-height))] group-data-[variant=line]/tabs-list:rounded-full",
        // line, vertical: a 2px bar beside the active tab
        "group-data-[orientation=vertical]/tabs:group-data-[variant=line]/tabs-list:h-(--active-tab-height) group-data-[orientation=vertical]/tabs:group-data-[variant=line]/tabs-list:w-0.5 group-data-[orientation=vertical]/tabs:group-data-[variant=line]/tabs-list:-translate-x-1.5",
        className,
      )}
      {...props}
    />
  );
}

function TabsTrigger({ className, ...props }: TabsPrimitive.Tab.Props) {
  return (
    <TabsPrimitive.Tab
      data-slot="tabs-trigger"
      className={cn(
        "relative inline-flex h-full flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-sm px-3 text-sm font-medium whitespace-nowrap select-none",
        "text-muted-foreground transition-colors duration-200 outline-none hover:text-foreground data-active:text-foreground",
        "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
        "disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50",
        "group-data-[orientation=vertical]/tabs:h-8 group-data-[orientation=vertical]/tabs:justify-start",
        "group-data-[variant=line]/tabs-list:px-2",
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      {...props}
    />
  );
}

function TabsContent({ className, ...props }: TabsPrimitive.Panel.Props) {
  return (
    <TabsPrimitive.Panel
      data-slot="tabs-content"
      className={cn(
        "flex-1 rounded-md text-sm outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        className,
      )}
      {...props}
    />
  );
}

export { Tabs, TabsList, TabsTrigger, TabsContent, TabsIndicator, tabsListVariants };
