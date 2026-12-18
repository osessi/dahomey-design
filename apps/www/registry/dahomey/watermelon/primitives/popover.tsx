"use client";

/**
 * popover (Dahomey, on Base UI, with the shadcn/ui API), from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as React from "react";
import { Popover as PopoverPrimitive } from "@base-ui/react/popover";
import { PreviewOpen } from "../kit/preview-open";
import { cn } from "@/lib/utils";

type AsChild = { asChild?: boolean; children?: React.ReactNode };

/** Radix's `asChild`: the child element becomes the rendered element (Base UI's `render`). */
function slot({ asChild, children }: AsChild) {
  return asChild && React.isValidElement(children) ? { render: children as React.ReactElement<Record<string, unknown>> } : { children };
}

function Popover(props: PopoverPrimitive.Root.Props) {
  const preview = React.useContext(PreviewOpen);
  return <PopoverPrimitive.Root {...props} {...(preview ? { defaultOpen: true } : {})} />;
}

function PopoverTrigger({ asChild, children, ...props }: Omit<PopoverPrimitive.Trigger.Props, "children"> & AsChild) {
  return <PopoverPrimitive.Trigger data-slot="popover-trigger" {...props} {...slot({ asChild, children })} />;
}

type ContentProps = Omit<PopoverPrimitive.Popup.Props, "children"> &
  Pick<PopoverPrimitive.Positioner.Props, "align" | "side" | "sideOffset" | "alignOffset"> & { children?: React.ReactNode };

function PopoverContent({ className, align = "center", side, sideOffset = 6, alignOffset, children, ...props }: ContentProps) {
  // In a catalogue preview the popup opens under its trigger, inside the preview's frame.
  const preview = React.useContext(PreviewOpen);
  if (preview) {
    side = "bottom";
    align = "center";
  }
  return (
    <PopoverPrimitive.Portal container={preview ?? undefined}>
      <PopoverPrimitive.Positioner align={align} side={side} sideOffset={sideOffset} alignOffset={alignOffset} collisionAvoidance={preview ? { side: "none", align: "none", fallbackAxisSide: "none" } : undefined} className="isolate z-50">
        <PopoverPrimitive.Popup data-slot="popover-content" className={cn("z-50 w-72 rounded-xl p-4 origin-(--transform-origin) bg-popover text-popover-foreground ring-1 ring-border outline-none transition-[opacity,scale] duration-150 ease-out data-ending-style:scale-[0.97] data-ending-style:opacity-0 data-starting-style:scale-[0.97] data-starting-style:opacity-0 motion-reduce:transition-none", className)} {...props}>
          {children}
        </PopoverPrimitive.Popup>
      </PopoverPrimitive.Positioner>
    </PopoverPrimitive.Portal>
  );
}

function PopoverAnchor({ children }: { children?: React.ReactNode }) {
  return <>{children}</>;
}

export { Popover, PopoverTrigger, PopoverContent, PopoverAnchor };
