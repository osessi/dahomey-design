"use client";

/**
 * Popover, from Neumorphism UI (https://neumorphism-ui.andongmin.com).
 * Copyright (c) 2026 andongmin94. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Popover as Primitive } from "@base-ui/react/popover";
import { useDirection } from "@base-ui/react/direction-provider";
import { mergeClassName } from "./lib/utils";

const Popover = Primitive.Root;
const PopoverTrigger = Primitive.Trigger;
const PopoverClose = Primitive.Close;

type PopoverContentProps = Primitive.Popup.Props &
  Pick<Primitive.Positioner.Props, "side" | "align" | "sideOffset" | "alignOffset">;

function PopoverContent({ className, side = "bottom", align = "center", sideOffset = 10, alignOffset = 0, ...props }: PopoverContentProps) {
  const direction = useDirection();
  return (
    <Primitive.Portal>
      <Primitive.Positioner dir={direction} side={side} align={align} sideOffset={sideOffset} alignOffset={alignOffset} className="z-50 outline-none">
        <Primitive.Popup dir={direction}
          data-slot="popover-content"
          className={mergeClassName<Primitive.Popup.State>(
            "grid w-80 min-w-0 max-w-[min(calc(100vw-2rem),var(--available-width))] max-h-[var(--available-height)] gap-3 grid-cols-[minmax(0,1fr)] [overflow-wrap:anywhere] overflow-y-auto rounded-[var(--neu-radius-overlay)] border border-[color:var(--neu-edge)] bg-[var(--popover)] [background-image:var(--neu-fill-raised)] p-5 text-sm text-[var(--popover-foreground)] [box-shadow:var(--neu-shadow-floating)] outline-none origin-[var(--transform-origin)] transition-[opacity,transform] duration-[var(--neu-duration)] motion-reduce:transition-none data-[starting-style]:scale-95 data-[starting-style]:opacity-0 data-[ending-style]:scale-95 data-[ending-style]:opacity-0",
            className,
          )}
          {...props}
        />
      </Primitive.Positioner>
    </Primitive.Portal>
  );
}

function PopoverTitle({ className, ...props }: Primitive.Title.Props) {
  return <Primitive.Title data-slot="popover-title" className={mergeClassName<Primitive.Title.State>("font-semibold tracking-tight text-[var(--foreground)]", className)} {...props} />;
}
function PopoverDescription({ className, ...props }: Primitive.Description.Props) {
  return <Primitive.Description data-slot="popover-description" className={mergeClassName<Primitive.Description.State>("text-sm leading-relaxed text-[var(--muted-foreground)]", className)} {...props} />;
}

export { Popover, PopoverTrigger, PopoverClose, PopoverContent, PopoverTitle, PopoverDescription };
export type { PopoverContentProps };
