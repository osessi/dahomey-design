/**
 * Part of the primitives devl items are built with, written for Dahomey Design on Base UI.
 * Same component names and props as the kit devl calls (button, menu, select…), Dahomey's
 * look: surfaces by tint, radii 6/8/12, no shadows. Not coss ui code. MIT, Dahomey Design.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cn } from "@/lib/utils";

export type SegmentedControlSize = "default" | "lg" | "sm";

const ITEM_SIZE: Record<SegmentedControlSize, string> = { sm: "h-6 px-2 text-xs", default: "h-7 px-2.5 text-sm", lg: "h-8 px-3 text-sm" };

export function SegmentedControl({ className, size = "default", render, ...props }: useRender.ComponentProps<"div"> & { size?: SegmentedControlSize }) {
  const defaultProps = {
    className: cn("group/segmented inline-flex items-center gap-0.5 rounded-md bg-[color-mix(in_srgb,var(--foreground)_6%,transparent)] p-0.5", className),
    "data-size": size,
    "data-slot": "segmented-control",
    role: "group",
  };
  return useRender({ defaultTagName: "div", render, props: mergeProps<"div">(defaultProps, props) });
}

export function SegmentedControlItem({ className, size, render, ...props }: useRender.ComponentProps<"button"> & { size?: SegmentedControlSize }) {
  const defaultProps = {
        type: "button" as const,
        className: cn(
          "relative inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-sm font-medium whitespace-nowrap text-muted-foreground outline-none transition-[background-color,color] duration-150 select-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
          "aria-[current=page]:bg-[var(--surface-1,var(--background))] aria-[current=page]:text-foreground data-checked:bg-[var(--surface-1,var(--background))] data-checked:text-foreground data-pressed:bg-[var(--surface-1,var(--background))] data-pressed:text-foreground dark:aria-[current=page]:bg-[color-mix(in_srgb,var(--foreground)_12%,transparent)] dark:data-checked:bg-[color-mix(in_srgb,var(--foreground)_12%,transparent)] dark:data-pressed:bg-[color-mix(in_srgb,var(--foreground)_12%,transparent)]",
          size ? ITEM_SIZE[size] : "h-7 px-2.5 text-sm group-data-[size=sm]/segmented:h-6 group-data-[size=sm]/segmented:px-2 group-data-[size=sm]/segmented:text-xs group-data-[size=lg]/segmented:h-8",
          className,
        ),
        "data-slot": "segmented-control-item",
  };
  return useRender({ defaultTagName: "button", render, props: mergeProps<"button">(defaultProps, props) });
}
