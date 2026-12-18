"use client";

/**
 * Part of the primitives devl items are built with, written for Dahomey Design on Base UI.
 * Same component names and props as the kit devl calls (button, menu, select…), Dahomey's
 * look: surfaces by tint, radii 6/8/12, no shadows. Not coss ui code. MIT, Dahomey Design.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Slider as SliderPrimitive } from "@base-ui/react/slider";
import { cn } from "@/lib/utils";

type ThumbLabels = Pick<SliderPrimitive.Thumb.Props, "getAriaLabel" | "getAriaValueText">;

export function Slider({ className, defaultValue, value, min = 0, max = 100, getAriaLabel, getAriaValueText, ...props }: SliderPrimitive.Root.Props & ThumbLabels) {
  const values = Array.isArray(value) ? value : value !== undefined ? [value] : Array.isArray(defaultValue) ? defaultValue : defaultValue !== undefined ? [defaultValue] : [min];
  return (
    <SliderPrimitive.Root data-slot="slider" className={cn("data-[orientation=horizontal]:w-full", className)} defaultValue={defaultValue} value={value} min={min} max={max} {...props}>
      <SliderPrimitive.Control data-slot="slider-control" className="flex touch-none items-center py-2 select-none data-disabled:opacity-50 data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full data-[orientation=vertical]:flex-col">
        <SliderPrimitive.Track data-slot="slider-track" className="relative grow rounded-full bg-input data-[orientation=horizontal]:h-1 data-[orientation=horizontal]:w-full data-[orientation=vertical]:w-1">
          <SliderPrimitive.Indicator data-slot="slider-range" className="rounded-full bg-primary data-[orientation=horizontal]:h-full data-[orientation=vertical]:w-full" />
          {values.map((_, i) => (
            <SliderPrimitive.Thumb
              key={i}
              index={i}
              getAriaLabel={getAriaLabel}
              getAriaValueText={getAriaValueText}
              data-slot="slider-thumb"
              className="block size-4 shrink-0 rounded-full bg-foreground outline-none transition-[scale] has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-background data-dragging:scale-110 motion-reduce:transition-none"
            />
          ))}
        </SliderPrimitive.Track>
      </SliderPrimitive.Control>
    </SliderPrimitive.Root>
  );
}
