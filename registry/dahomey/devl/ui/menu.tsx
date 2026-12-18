"use client";

/**
 * Part of the primitives devl items are built with, written for Dahomey Design on Base UI.
 * Same component names and props as the kit devl calls (button, menu, select…), Dahomey's
 * look: surfaces by tint, radii 6/8/12, no shadows. Not coss ui code. MIT, Dahomey Design.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Menu as MenuPrimitive } from "@base-ui/react/menu";
import { CheckIcon, ChevronRightIcon } from "lucide-react";
import type * as React from "react";
import { cn } from "@/lib/utils";
import { ITEM, POPUP } from "./_popup";

export const Menu = MenuPrimitive.Root;
export const MenuPortal = MenuPrimitive.Portal;

export function MenuTrigger(props: MenuPrimitive.Trigger.Props) {
  return <MenuPrimitive.Trigger data-slot="menu-trigger" {...props} />;
}

type Place = Pick<MenuPrimitive.Positioner.Props, "align" | "side" | "sideOffset" | "alignOffset" | "anchor">;

export function MenuPopup({ className, children, align = "center", side = "bottom", sideOffset = 6, alignOffset, anchor, ...props }: MenuPrimitive.Popup.Props & Place) {
  return (
    <MenuPrimitive.Portal>
      <MenuPrimitive.Positioner align={align} side={side} sideOffset={sideOffset} alignOffset={alignOffset} anchor={anchor} className="isolate z-50 outline-none">
        <MenuPrimitive.Popup data-slot="menu-popup" className={cn("max-h-(--available-height) min-w-36 overflow-y-auto p-1", POPUP, className)} {...props}>
          {children}
        </MenuPrimitive.Popup>
      </MenuPrimitive.Positioner>
    </MenuPrimitive.Portal>
  );
}

export function MenuGroup(props: MenuPrimitive.Group.Props) {
  return <MenuPrimitive.Group data-slot="menu-group" {...props} />;
}

type ItemExtras = { inset?: boolean; variant?: "default" | "destructive" };
const itemClass = (inset?: boolean, variant?: string) =>
  cn(ITEM, inset && "ps-8", variant === "destructive" && "text-[color-mix(in_srgb,var(--destructive)_70%,var(--foreground))] data-highlighted:bg-[color-mix(in_srgb,var(--destructive)_12%,transparent)] [&_svg]:text-current!");

export function MenuItem({ className, inset, variant = "default", ...props }: MenuPrimitive.Item.Props & ItemExtras) {
  return <MenuPrimitive.Item data-slot="menu-item" data-variant={variant} className={cn(itemClass(inset, variant), className)} {...props} />;
}

export function MenuLinkItem({ className, inset, variant = "default", ...props }: MenuPrimitive.LinkItem.Props & ItemExtras) {
  return <MenuPrimitive.LinkItem data-slot="menu-link-item" className={cn(itemClass(inset, variant), className)} {...props} />;
}

export function MenuCheckboxItem({ className, children, variant, ...props }: MenuPrimitive.CheckboxItem.Props & { variant?: "default" | "switch" }) {
  void variant;
  return (
    <MenuPrimitive.CheckboxItem data-slot="menu-checkbox-item" className={cn(ITEM, "pe-8", className)} {...props}>
      {children}
      <MenuPrimitive.CheckboxItemIndicator className="absolute end-2 flex size-4 items-center justify-center">
        <CheckIcon className="size-4 text-[color-mix(in_srgb,var(--primary)_75%,var(--foreground))]!" />
      </MenuPrimitive.CheckboxItemIndicator>
    </MenuPrimitive.CheckboxItem>
  );
}

export function MenuRadioGroup(props: MenuPrimitive.RadioGroup.Props) {
  return <MenuPrimitive.RadioGroup data-slot="menu-radio-group" {...props} />;
}

export function MenuRadioItem({ className, children, ...props }: MenuPrimitive.RadioItem.Props) {
  return (
    <MenuPrimitive.RadioItem data-slot="menu-radio-item" className={cn(ITEM, "pe-8", className)} {...props}>
      {children}
      <MenuPrimitive.RadioItemIndicator className="absolute end-2 flex size-4 items-center justify-center">
        <span className="size-1.5 rounded-full bg-[color-mix(in_srgb,var(--primary)_75%,var(--foreground))]" />
      </MenuPrimitive.RadioItemIndicator>
    </MenuPrimitive.RadioItem>
  );
}

export function MenuGroupLabel({ className, inset, ...props }: MenuPrimitive.GroupLabel.Props & { inset?: boolean }) {
  return <MenuPrimitive.GroupLabel data-slot="menu-group-label" className={cn("px-2 pt-1.5 pb-1 text-xs font-medium text-muted-foreground", inset && "ps-8", className)} {...props} />;
}

export function MenuSeparator({ className, ...props }: MenuPrimitive.Separator.Props) {
  return <MenuPrimitive.Separator data-slot="menu-separator" className={cn("-mx-1 my-1 h-px bg-border", className)} {...props} />;
}

export function MenuShortcut({ className, ...props }: React.ComponentProps<"kbd">) {
  return <kbd data-slot="menu-shortcut" className={cn("ms-auto font-sans text-xs tracking-wide text-muted-foreground", className)} {...props} />;
}

export function MenuSub(props: MenuPrimitive.SubmenuRoot.Props) {
  return <MenuPrimitive.SubmenuRoot data-slot="menu-sub" {...props} />;
}

export function MenuSubTrigger({ className, inset, children, ...props }: MenuPrimitive.SubmenuTrigger.Props & { inset?: boolean }) {
  return (
    <MenuPrimitive.SubmenuTrigger data-slot="menu-sub-trigger" className={cn(ITEM, "data-popup-open:bg-accent", inset && "ps-8", className)} {...props}>
      {children}
      <ChevronRightIcon className="ms-auto" />
    </MenuPrimitive.SubmenuTrigger>
  );
}

export function MenuSubPopup({ className, sideOffset = 0, alignOffset = -4, align = "start", ...props }: MenuPrimitive.Popup.Props & Place) {
  return <MenuPopup className={className} side="inline-end" align={align} sideOffset={sideOffset} alignOffset={alignOffset} {...props} />;
}
