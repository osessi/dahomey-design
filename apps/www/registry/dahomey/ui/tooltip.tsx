/*
 * Based on the shadcn/ui Tooltip (base-ui flavour), https://ui.shadcn.com
 * MIT License, Copyright (c) 2023 shadcn. Restyled for Dahomey Design.
 */
"use client";

import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip";
import { cn } from "@/lib/utils";

/** Shares open delays between tooltips: once one is open, the next opens at once. */
function TooltipProvider({ delay = 400, ...props }: TooltipPrimitive.Provider.Props) {
  return <TooltipPrimitive.Provider data-slot="tooltip-provider" delay={delay} {...props} />;
}

function Tooltip(props: TooltipPrimitive.Root.Props) {
  return <TooltipPrimitive.Root data-slot="tooltip" {...props} />;
}

function TooltipTrigger(props: TooltipPrimitive.Trigger.Props) {
  return <TooltipPrimitive.Trigger data-slot="tooltip-trigger" {...props} />;
}

function TooltipContent({
  className,
  side = "top",
  sideOffset = 6,
  align = "center",
  alignOffset = 0,
  children,
  ...props
}: TooltipPrimitive.Popup.Props &
  Pick<TooltipPrimitive.Positioner.Props, "align" | "alignOffset" | "side" | "sideOffset">) {
  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Positioner
        align={align}
        alignOffset={alignOffset}
        side={side}
        sideOffset={sideOffset}
        className="isolate z-50"
      >
        <TooltipPrimitive.Popup
          data-slot="tooltip-content"
          className={cn(
            // Inverted surface: reads on any background without a border or shadow.
            "w-fit max-w-xs origin-(--transform-origin) rounded-sm bg-foreground px-2.5 py-1.5 text-xs leading-snug text-balance text-background",
            "transition-[opacity,scale,translate] duration-150 ease-out data-[ending-style]:duration-100",
            "data-[starting-style]:scale-95 data-[starting-style]:opacity-0",
            "data-[ending-style]:scale-95 data-[ending-style]:opacity-0",
            "data-[side=top]:data-[starting-style]:translate-y-0.5 data-[side=bottom]:data-[starting-style]:-translate-y-0.5",
            "data-[side=left]:data-[starting-style]:translate-x-0.5 data-[side=right]:data-[starting-style]:-translate-x-0.5",
            // Moving between tooltips of a provider: swap without animating.
            "data-[instant]:transition-none",
            "motion-reduce:transition-none",
            className,
          )}
          {...props}
        >
          {children}
          <TooltipPrimitive.Arrow
            className={cn(
              "size-2 rotate-45 rounded-[2px] bg-foreground",
              "data-[side=top]:-bottom-1 data-[side=bottom]:-top-1",
              "data-[side=left]:-right-1 data-[side=right]:-left-1",
            )}
          />
        </TooltipPrimitive.Popup>
      </TooltipPrimitive.Positioner>
    </TooltipPrimitive.Portal>
  );
}

export { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger };
