"use client";

/**
 * preview-card, from Taut UI (https://taut-ui.com).
 * Copyright (c) 2026 Williamlp-dev. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { PreviewCard as PreviewCardPrimitive } from "@base-ui/react/preview-card";
import type React from "react";
import { cn } from "@/lib/utils";

export const PreviewCardCreateHandle: typeof PreviewCardPrimitive.createHandle =
  PreviewCardPrimitive.createHandle;

export const PreviewCard: typeof PreviewCardPrimitive.Root =
  PreviewCardPrimitive.Root;

export const PreviewCardPortal: typeof PreviewCardPrimitive.Portal =
  PreviewCardPrimitive.Portal;

export function PreviewCardTrigger<Payload = unknown>({
  delay = 300,
  ...props
}: PreviewCardPrimitive.Trigger.Props<Payload>): React.ReactElement {
  return (
    <PreviewCardPrimitive.Trigger
      data-slot="preview-card-trigger"
      delay={delay}
      {...props}
    />
  );
}

export type PreviewCardPopupProps = PreviewCardPrimitive.Popup.Props & {
  side?: PreviewCardPrimitive.Positioner.Props["side"];
  align?: PreviewCardPrimitive.Positioner.Props["align"];
  sideOffset?: PreviewCardPrimitive.Positioner.Props["sideOffset"];
  alignOffset?: PreviewCardPrimitive.Positioner.Props["alignOffset"];
  anchor?: PreviewCardPrimitive.Positioner.Props["anchor"];
  portalProps?: PreviewCardPrimitive.Portal.Props;
};

export function PreviewCardPopup({
  className,
  children,
  side = "bottom",
  align = "center",
  sideOffset = 8,
  alignOffset = 0,
  anchor,
  portalProps,
  ...props
}: PreviewCardPopupProps): React.ReactElement {
  return (
    <PreviewCardPortal {...portalProps}>
      <PreviewCardPrimitive.Positioner
        align={align}
        alignOffset={alignOffset}
        anchor={anchor}
        className="z-50 max-w-(--available-width) [transition-duration:350ms] [transition-property:top,left,right,bottom,transform] [transition-timing-function:linear(0,0.42_6%,0.86_14%,1.06_24%,1.07_32%,1.02_46%,0.995_60%,1)] data-instant:transition-none motion-reduce:transition-none"
        data-slot="preview-card-positioner"
        side={side}
        sideOffset={sideOffset}
      >
        <PreviewCardPrimitive.Popup
          className={cn(
            "relative flex w-72 max-w-(--available-width) origin-(--transform-origin) flex-col gap-3 text-balance rounded-xl p-4 text-popover-foreground text-sm outline-none",
            "bg-[color-mix(in_oklab,var(--color-popover),var(--color-primary)_8%)] shadow-[0_0_0_0.0625rem_color-mix(in_oklab,var(--color-popover),var(--color-primary)_22%),0_0.25rem_0.5rem_0.1875rem_rgb(0_0_0/0.15),0_0.0625rem_0.1875rem_0_rgb(0_0_0/0.3)]",
            "[transition-duration:350ms,150ms] [transition-property:scale,opacity] [transition-timing-function:linear(0,0.42_6%,0.86_14%,1.06_24%,1.07_32%,1.02_46%,0.995_60%,1),ease] data-instant:transition-none motion-reduce:transition-none",
            "data-starting-style:scale-75 data-starting-style:opacity-0",
            "data-ending-style:scale-90 data-ending-style:opacity-0 data-ending-style:[transition-duration:100ms] data-ending-style:[transition-timing-function:ease]",
            className,
          )}
          data-slot="preview-card-popup"
          {...props}
        >
          {children}
        </PreviewCardPrimitive.Popup>
      </PreviewCardPrimitive.Positioner>
    </PreviewCardPortal>
  );
}

export {
  PreviewCardPrimitive,
  PreviewCard as HoverCard,
  PreviewCardTrigger as HoverCardTrigger,
  PreviewCardPopup as HoverCardContent,
  PreviewCardPopup as PreviewCardContent,
};
