"use client";

/**
 * Part of the primitives devl items are built with, written for Dahomey Design on Base UI.
 * Same component names and props as the kit devl calls (button, menu, select…), Dahomey's
 * look: surfaces by tint, radii 6/8/12, no shadows. Not coss ui code. MIT, Dahomey Design.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Combobox as ComboboxPrimitive } from "@base-ui/react/combobox";
import { ChevronsUpDownIcon } from "lucide-react";
import type * as React from "react";
import { cn } from "@/lib/utils";
import { ITEM, POPUP } from "./_popup";

export const Combobox = ComboboxPrimitive.Root;
export { ComboboxPrimitive };

export function ComboboxInput({
  className,
  startAddon,
  triggerProps,
  ...props
}: ComboboxPrimitive.Input.Props & { startAddon?: React.ReactNode; triggerProps?: ComboboxPrimitive.Trigger.Props }) {
  return (
    <ComboboxPrimitive.InputGroup className="relative flex w-full min-w-0 items-center rounded-md bg-input/70 text-sm transition-[background-color,box-shadow] duration-150 hover:bg-input has-focus-visible:inset-ring-1 has-focus-visible:inset-ring-ring has-focus-visible:ring-3 has-focus-visible:ring-ring/20 motion-reduce:transition-none">
      {startAddon && <span className="flex ps-3 text-muted-foreground [&_svg:not([class*='size-'])]:size-4">{startAddon}</span>}
      <ComboboxPrimitive.Input data-slot="combobox-input" className={cn("h-8 min-w-0 flex-1 bg-transparent px-3 text-foreground outline-none placeholder:text-muted-foreground", className)} {...props} />
      <ComboboxPrimitive.Trigger className="me-1 inline-flex size-6 cursor-pointer items-center justify-center rounded-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring" {...triggerProps}>
        <ChevronsUpDownIcon className="size-3.5" />
      </ComboboxPrimitive.Trigger>
    </ComboboxPrimitive.InputGroup>
  );
}

export function ComboboxPopup({ className, children, sideOffset = 4, align = "start", ...props }: ComboboxPrimitive.Popup.Props & Pick<ComboboxPrimitive.Positioner.Props, "sideOffset" | "align">) {
  return (
    <ComboboxPrimitive.Portal>
      <ComboboxPrimitive.Positioner sideOffset={sideOffset} align={align} className="isolate z-50 outline-none">
        <ComboboxPrimitive.Popup data-slot="combobox-popup" className={cn("max-h-80 overflow-y-auto p-1", POPUP, className)} {...props}>
          {children}
        </ComboboxPrimitive.Popup>
      </ComboboxPrimitive.Positioner>
    </ComboboxPrimitive.Portal>
  );
}

export function ComboboxList({ className, ...props }: ComboboxPrimitive.List.Props) {
  return <ComboboxPrimitive.List data-slot="combobox-list" className={cn("outline-none", className)} {...props} />;
}

export function ComboboxItem({ className, ...props }: ComboboxPrimitive.Item.Props) {
  return <ComboboxPrimitive.Item data-slot="combobox-item" className={cn(ITEM, "block", className)} {...props} />;
}

export function ComboboxEmpty({ className, ...props }: ComboboxPrimitive.Empty.Props) {
  return <ComboboxPrimitive.Empty data-slot="combobox-empty" className={cn("px-2 py-1.5 text-sm text-muted-foreground empty:hidden", className)} {...props} />;
}
