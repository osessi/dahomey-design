"use client";

/**
 * dropdown-menu (Dahomey, on Base UI, with the shadcn/ui API), from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as React from "react";
import { Menu as MenuPrimitive } from "@base-ui/react/menu";
import { ChevronRight, Circle } from "lucide-react";
import { PreviewOpen } from "../kit/preview-open";
import { Rosette } from "../kit/rosette";
import { cn } from "@/lib/utils";

type AsChild = { asChild?: boolean; children?: React.ReactNode };

/** Radix's `asChild`: the child element becomes the rendered element (Base UI's `render`). */
function slot({ asChild, children }: AsChild) {
  return asChild && React.isValidElement(children) ? { render: children as React.ReactElement<Record<string, unknown>> } : { children };
}

const ITEM =
  "relative flex min-h-9 cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm outline-none select-none data-disabled:pointer-events-none data-disabled:opacity-50 data-highlighted:bg-accent data-highlighted:text-accent-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4";

function DropdownMenu(props: MenuPrimitive.Root.Props) {
  const preview = React.useContext(PreviewOpen);
  return <MenuPrimitive.Root {...props} {...(preview ? { defaultOpen: true, modal: false } : {})} />;
}

function DropdownMenuTrigger({ asChild, children, ...props }: Omit<MenuPrimitive.Trigger.Props, "children"> & AsChild) {
  return <MenuPrimitive.Trigger data-slot="dropdown-menu-trigger" {...props} {...slot({ asChild, children })} />;
}

type ContentProps = Omit<MenuPrimitive.Popup.Props, "children"> &
  Pick<MenuPrimitive.Positioner.Props, "align" | "side" | "sideOffset" | "alignOffset"> & { children?: React.ReactNode };

function DropdownMenuContent({ className, align = "start", side, sideOffset = 6, alignOffset, children, ...props }: ContentProps) {
  // In a catalogue preview the popup opens under its trigger, inside the preview's frame.
  const preview = React.useContext(PreviewOpen);
  if (preview) {
    side = "bottom";
    align = "center";
  }
  return (
    <MenuPrimitive.Portal container={preview ?? undefined}>
      <MenuPrimitive.Positioner align={align} side={side} sideOffset={sideOffset} alignOffset={alignOffset} collisionAvoidance={preview ? { side: "none", align: "none", fallbackAxisSide: "none" } : undefined} className="isolate z-50">
        <MenuPrimitive.Popup data-slot="dropdown-menu-content" className={cn("z-50 min-w-40 rounded-lg p-1 origin-(--transform-origin) bg-popover text-popover-foreground ring-1 ring-border outline-none transition-[opacity,scale] duration-150 ease-out data-ending-style:scale-[0.97] data-ending-style:opacity-0 data-starting-style:scale-[0.97] data-starting-style:opacity-0 motion-reduce:transition-none", className)} {...props}>
          {children}
        </MenuPrimitive.Popup>
      </MenuPrimitive.Positioner>
    </MenuPrimitive.Portal>
  );
}

function DropdownMenuGroup(props: MenuPrimitive.Group.Props) {
  return <MenuPrimitive.Group data-slot="dropdown-menu-group" {...props} />;
}

function DropdownMenuLabel({ className, inset, ...props }: React.ComponentProps<"div"> & { inset?: boolean }) {
  return <div data-slot="dropdown-menu-label" className={cn("px-2 pt-1.5 pb-1 font-mono text-[11px] tracking-wide text-muted-foreground uppercase", inset && "pl-8", className)} {...props} />;
}

type ItemProps = Omit<MenuPrimitive.Item.Props, "children"> & AsChild & { inset?: boolean; variant?: "default" | "destructive"; onSelect?: (event: Event) => void };

function DropdownMenuItem({ className, inset, variant = "default", onSelect, onClick, asChild, children, ...props }: ItemProps) {
  return (
    <MenuPrimitive.Item
      data-slot="dropdown-menu-item"
      data-variant={variant}
      className={cn(ITEM, inset && "pl-8", variant === "destructive" && "text-destructive data-highlighted:bg-destructive/10 data-highlighted:text-destructive", className)}
      onClick={(event) => {
        onClick?.(event);
        onSelect?.(event.nativeEvent);
      }}
      {...props}
      {...slot({ asChild, children })}
    />
  );
}

function DropdownMenuCheckboxItem({ className, children, ...props }: MenuPrimitive.CheckboxItem.Props) {
  return (
    <MenuPrimitive.CheckboxItem data-slot="dropdown-menu-checkbox-item" className={cn(ITEM, "pl-8", className)} {...props}>
      <span className="pointer-events-none absolute left-2 flex size-4 items-center justify-center">
        <MenuPrimitive.CheckboxItemIndicator>
          <Rosette className="size-4 text-primary" />
        </MenuPrimitive.CheckboxItemIndicator>
      </span>
      {children}
    </MenuPrimitive.CheckboxItem>
  );
}

function DropdownMenuRadioGroup(props: MenuPrimitive.RadioGroup.Props) {
  return <MenuPrimitive.RadioGroup data-slot="dropdown-menu-radio-group" {...props} />;
}

function DropdownMenuRadioItem({ className, children, ...props }: MenuPrimitive.RadioItem.Props) {
  return (
    <MenuPrimitive.RadioItem data-slot="dropdown-menu-radio-item" className={cn(ITEM, "pl-8", className)} {...props}>
      <span className="pointer-events-none absolute left-2 flex size-4 items-center justify-center">
        <MenuPrimitive.RadioItemIndicator>
          <Circle className="size-2 fill-current text-primary" />
        </MenuPrimitive.RadioItemIndicator>
      </span>
      {children}
    </MenuPrimitive.RadioItem>
  );
}

function DropdownMenuSeparator({ className, ...props }: MenuPrimitive.Separator.Props) {
  return <MenuPrimitive.Separator data-slot="dropdown-menu-separator" className={cn("-mx-1 my-1 h-px bg-border", className)} {...props} />;
}

function DropdownMenuShortcut({ className, ...props }: React.ComponentProps<"span">) {
  return <span data-slot="dropdown-menu-shortcut" className={cn("ml-auto font-mono text-[11px] tracking-widest text-muted-foreground", className)} {...props} />;
}

function DropdownMenuSub(props: MenuPrimitive.SubmenuRoot.Props) {
  return <MenuPrimitive.SubmenuRoot {...props} />;
}

function DropdownMenuSubTrigger({ className, inset, children, ...props }: MenuPrimitive.SubmenuTrigger.Props & { inset?: boolean }) {
  return (
    <MenuPrimitive.SubmenuTrigger data-slot="dropdown-menu-sub-trigger" className={cn(ITEM, inset && "pl-8", className)} {...props}>
      {children}
      <ChevronRight className="ml-auto size-4" />
    </MenuPrimitive.SubmenuTrigger>
  );
}

function DropdownMenuSubContent({ className, children, ...props }: Omit<MenuPrimitive.Popup.Props, "children"> & { children?: React.ReactNode }) {
  return (
    <MenuPrimitive.Portal>
      <MenuPrimitive.Positioner sideOffset={4} className="isolate z-50">
        <MenuPrimitive.Popup data-slot="dropdown-menu-sub-content" className={cn("z-50 min-w-36 rounded-lg p-1 origin-(--transform-origin) bg-popover text-popover-foreground ring-1 ring-border outline-none transition-[opacity,scale] duration-150 ease-out data-ending-style:scale-[0.97] data-ending-style:opacity-0 data-starting-style:scale-[0.97] data-starting-style:opacity-0 motion-reduce:transition-none", className)} {...props}>
          {children}
        </MenuPrimitive.Popup>
      </MenuPrimitive.Positioner>
    </MenuPrimitive.Portal>
  );
}

function DropdownMenuPortal({ children }: { children?: React.ReactNode }) {
  return <>{children}</>;
}

export {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
  DropdownMenuPortal,
};
