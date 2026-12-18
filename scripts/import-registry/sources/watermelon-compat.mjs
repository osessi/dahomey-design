// Primitives Watermelon's variants use and Dahomey does not ship, rewritten on Base UI (which the
// site carries) with the Radix-style API the variants call: `asChild` on triggers, `onOpenChange`,
// `onCheckedChange`, `sideOffset`. Styled with Dahomey's tokens: surfaces by tint, radii 6/8/12,
// a hairline ring instead of a border. They travel with the items that use them.

const SLOT = `type AsChild = { asChild?: boolean; children?: React.ReactNode };

/** Radix's \`asChild\`: the child element becomes the rendered element (Base UI's \`render\`). */
function slot({ asChild, children }: AsChild) {
  return asChild && React.isValidElement(children) ? { render: children as React.ReactElement<Record<string, unknown>> } : { children };
}`;

const POPUP = "origin-(--transform-origin) bg-popover text-popover-foreground ring-1 ring-border outline-none transition-[opacity,scale] duration-150 ease-out data-ending-style:scale-[0.97] data-ending-style:opacity-0 data-starting-style:scale-[0.97] data-starting-style:opacity-0 motion-reduce:transition-none";

/** Set by the site's previews so a popover, menu or hover card shows open at rest. Off (false) in an app. */
export const PREVIEW_OPEN_KIT = `"use client";

import { createContext } from "react";

/**
 * Set inside a catalogue preview to the preview's own frame: popovers, menus and hover cards open at
 * rest, inside that frame, so the open state shows without leaving the card. Null (off) in an app.
 */
export const PreviewOpen = createContext<HTMLElement | null>(null);
`;

export const COMPAT = {
  popover: `"use client";

import * as React from "react";
import { Popover as PopoverPrimitive } from "@base-ui/react/popover";
import { PreviewOpen } from "../kit/preview-open";
import { cn } from "@/lib/utils";

${SLOT}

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
        <PopoverPrimitive.Popup data-slot="popover-content" className={cn("z-50 w-72 rounded-xl p-4 ${POPUP}", className)} {...props}>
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
`,

  collapsible: `"use client";

import * as React from "react";
import { Collapsible as CollapsiblePrimitive } from "@base-ui/react/collapsible";

${SLOT}

function Collapsible(props: CollapsiblePrimitive.Root.Props) {
  return <CollapsiblePrimitive.Root data-slot="collapsible" {...props} />;
}

function CollapsibleTrigger({ asChild, children, ...props }: Omit<CollapsiblePrimitive.Trigger.Props, "children"> & AsChild) {
  return <CollapsiblePrimitive.Trigger data-slot="collapsible-trigger" {...props} {...slot({ asChild, children })} />;
}

function CollapsibleContent(props: CollapsiblePrimitive.Panel.Props) {
  return <CollapsiblePrimitive.Panel data-slot="collapsible-content" {...props} />;
}

export { Collapsible, CollapsibleTrigger, CollapsibleContent };
`,

  "scroll-area": `"use client";

import * as React from "react";
import { ScrollArea as ScrollAreaPrimitive } from "@base-ui/react/scroll-area";
import { cn } from "@/lib/utils";

function ScrollArea({ className, children, ...props }: ScrollAreaPrimitive.Root.Props) {
  return (
    <ScrollAreaPrimitive.Root data-slot="scroll-area" className={cn("relative overflow-hidden", className)} {...props}>
      <ScrollAreaPrimitive.Viewport data-slot="scroll-area-viewport" className="size-full rounded-[inherit] outline-none focus-visible:ring-2 focus-visible:ring-ring">
        {children}
      </ScrollAreaPrimitive.Viewport>
      <ScrollBar />
      <ScrollAreaPrimitive.Corner />
    </ScrollAreaPrimitive.Root>
  );
}

function ScrollBar({ className, orientation = "vertical", ...props }: ScrollAreaPrimitive.Scrollbar.Props) {
  return (
    <ScrollAreaPrimitive.Scrollbar
      data-slot="scroll-area-scrollbar"
      orientation={orientation}
      className={cn("flex touch-none p-px transition-colors select-none data-[orientation=horizontal]:h-2 data-[orientation=horizontal]:flex-col data-[orientation=vertical]:w-2", className)}
      {...props}
    >
      <ScrollAreaPrimitive.Thumb data-slot="scroll-area-thumb" className="relative flex-1 rounded-full bg-foreground/20" />
    </ScrollAreaPrimitive.Scrollbar>
  );
}

export { ScrollArea, ScrollBar };
`,

  separator: `"use client";

import * as React from "react";
import { Separator as SeparatorPrimitive } from "@base-ui/react/separator";
import { cn } from "@/lib/utils";

function Separator({ className, orientation = "horizontal", decorative, ...props }: SeparatorPrimitive.Props & { decorative?: boolean }) {
  void decorative;
  return (
    <SeparatorPrimitive
      data-slot="separator"
      orientation={orientation}
      className={cn("shrink-0 bg-border data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full data-[orientation=vertical]:w-px data-[orientation=vertical]:self-stretch", className)}
      {...props}
    />
  );
}

export { Separator };
`,

  progress: `"use client";

import * as React from "react";
import { Progress as ProgressPrimitive } from "@base-ui/react/progress";
import { cn } from "@/lib/utils";

function Progress({ className, value = null, ...props }: Omit<ProgressPrimitive.Root.Props, "value"> & { value?: number | null }) {
  return (
    <ProgressPrimitive.Root value={value} data-slot="progress" className={cn("relative h-2 w-full overflow-hidden rounded-full bg-[color-mix(in_srgb,var(--primary)_14%,transparent)]", className)} {...props}>
      <ProgressPrimitive.Track className="h-full">
        <ProgressPrimitive.Indicator data-slot="progress-indicator" className="h-full bg-primary transition-all duration-300 motion-reduce:transition-none" />
      </ProgressPrimitive.Track>
    </ProgressPrimitive.Root>
  );
}

export { Progress };
`,

  "hover-card": `"use client";

import * as React from "react";
import { PreviewCard as PreviewCardPrimitive } from "@base-ui/react/preview-card";
import { PreviewOpen } from "../kit/preview-open";
import { cn } from "@/lib/utils";

${SLOT}

function HoverCard({ openDelay, closeDelay, ...props }: PreviewCardPrimitive.Root.Props & { openDelay?: number; closeDelay?: number }) {
  void openDelay;
  void closeDelay;
  const preview = React.useContext(PreviewOpen);
  return <PreviewCardPrimitive.Root {...props} {...(preview ? { defaultOpen: true } : {})} />;
}

function HoverCardTrigger({ asChild, children, ...props }: Omit<PreviewCardPrimitive.Trigger.Props, "children"> & AsChild) {
  return <PreviewCardPrimitive.Trigger data-slot="hover-card-trigger" {...props} {...slot({ asChild, children })} />;
}

type ContentProps = Omit<PreviewCardPrimitive.Popup.Props, "children"> &
  Pick<PreviewCardPrimitive.Positioner.Props, "align" | "side" | "sideOffset" | "alignOffset"> & { children?: React.ReactNode };

function HoverCardContent({ className, align = "center", side, sideOffset = 6, alignOffset, children, ...props }: ContentProps) {
  // In a catalogue preview the popup opens under its trigger, inside the preview's frame.
  const preview = React.useContext(PreviewOpen);
  if (preview) {
    side = "bottom";
    align = "center";
  }
  return (
    <PreviewCardPrimitive.Portal container={preview ?? undefined}>
      <PreviewCardPrimitive.Positioner align={align} side={side} sideOffset={sideOffset} alignOffset={alignOffset} collisionAvoidance={preview ? { side: "none", align: "none", fallbackAxisSide: "none" } : undefined} className="isolate z-50">
        <PreviewCardPrimitive.Popup data-slot="hover-card-content" className={cn("z-50 w-64 rounded-xl p-4 ${POPUP}", className)} {...props}>
          {children}
        </PreviewCardPrimitive.Popup>
      </PreviewCardPrimitive.Positioner>
    </PreviewCardPrimitive.Portal>
  );
}

export { HoverCard, HoverCardTrigger, HoverCardContent };
`,

  "dropdown-menu": `"use client";

import * as React from "react";
import { Menu as MenuPrimitive } from "@base-ui/react/menu";
import { ChevronRight, Circle } from "lucide-react";
import { PreviewOpen } from "../kit/preview-open";
import { Rosette } from "../kit/rosette";
import { cn } from "@/lib/utils";

${SLOT}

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
        <MenuPrimitive.Popup data-slot="dropdown-menu-content" className={cn("z-50 min-w-40 rounded-lg p-1 ${POPUP}", className)} {...props}>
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
        <MenuPrimitive.Popup data-slot="dropdown-menu-sub-content" className={cn("z-50 min-w-36 rounded-lg p-1 ${POPUP}", className)} {...props}>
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
`,

  sheet: `"use client";

import * as React from "react";
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

${SLOT}

function Sheet(props: DialogPrimitive.Root.Props) {
  return <DialogPrimitive.Root {...props} />;
}

function SheetTrigger({ asChild, children, ...props }: Omit<DialogPrimitive.Trigger.Props, "children"> & AsChild) {
  return <DialogPrimitive.Trigger data-slot="sheet-trigger" {...props} {...slot({ asChild, children })} />;
}

function SheetClose({ asChild, children, ...props }: Omit<DialogPrimitive.Close.Props, "children"> & AsChild) {
  return <DialogPrimitive.Close data-slot="sheet-close" {...props} {...slot({ asChild, children })} />;
}

const SIDE = {
  right: "inset-y-0 right-0 h-full w-3/4 sm:max-w-sm data-ending-style:translate-x-full data-starting-style:translate-x-full",
  left: "inset-y-0 left-0 h-full w-3/4 sm:max-w-sm data-ending-style:-translate-x-full data-starting-style:-translate-x-full",
  top: "inset-x-0 top-0 h-auto data-ending-style:-translate-y-full data-starting-style:-translate-y-full",
  bottom: "inset-x-0 bottom-0 h-auto data-ending-style:translate-y-full data-starting-style:translate-y-full",
};

function SheetContent({ className, children, side = "right", showCloseButton = true, ...props }: Omit<DialogPrimitive.Popup.Props, "children"> & { children?: React.ReactNode; side?: keyof typeof SIDE; showCloseButton?: boolean }) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Backdrop className="fixed inset-0 z-50 bg-black/50 transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0" />
      <DialogPrimitive.Popup data-slot="sheet-content" className={cn("fixed z-50 flex flex-col gap-4 bg-surface-1 text-foreground outline-none transition-transform duration-300 ease-out motion-reduce:transition-none", SIDE[side], className)} {...props}>
        {children}
        {showCloseButton ? (
          <DialogPrimitive.Close className="absolute top-4 right-4 flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground">
            <X className="size-4" />
            <span className="sr-only">Fermer</span>
          </DialogPrimitive.Close>
        ) : null}
      </DialogPrimitive.Popup>
    </DialogPrimitive.Portal>
  );
}

function SheetHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="sheet-header" className={cn("flex flex-col gap-1.5 p-4", className)} {...props} />;
}

function SheetFooter({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="sheet-footer" className={cn("mt-auto flex flex-col gap-2 p-4", className)} {...props} />;
}

function SheetTitle({ className, ...props }: DialogPrimitive.Title.Props) {
  return <DialogPrimitive.Title data-slot="sheet-title" className={cn("font-semibold text-foreground", className)} {...props} />;
}

function SheetDescription({ className, ...props }: DialogPrimitive.Description.Props) {
  return <DialogPrimitive.Description data-slot="sheet-description" className={cn("text-sm text-muted-foreground", className)} {...props} />;
}

export { Sheet, SheetTrigger, SheetClose, SheetContent, SheetHeader, SheetFooter, SheetTitle, SheetDescription };
`,

  "alert-dialog": `"use client";

import * as React from "react";
import { AlertDialog as AlertDialogPrimitive } from "@base-ui/react/alert-dialog";
import { buttonVariants } from "@/components/dahomey/button";
import { cn } from "@/lib/utils";

${SLOT}

function AlertDialog(props: AlertDialogPrimitive.Root.Props) {
  return <AlertDialogPrimitive.Root {...props} />;
}

function AlertDialogTrigger({ asChild, children, ...props }: Omit<AlertDialogPrimitive.Trigger.Props, "children"> & AsChild) {
  return <AlertDialogPrimitive.Trigger data-slot="alert-dialog-trigger" {...props} {...slot({ asChild, children })} />;
}

function AlertDialogContent({ className, children, size, ...props }: Omit<AlertDialogPrimitive.Popup.Props, "children"> & { children?: React.ReactNode; size?: "default" | "sm" }) {
  return (
    <AlertDialogPrimitive.Portal>
      <AlertDialogPrimitive.Backdrop className="fixed inset-0 z-50 bg-black/50 transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0" />
      <AlertDialogPrimitive.Popup
        data-slot="alert-dialog-content"
        className={cn("fixed top-1/2 left-1/2 z-50 grid w-full max-w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 gap-4 rounded-xl bg-surface-1 p-6 text-foreground outline-none transition-[opacity,scale] duration-200 data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0", size === "sm" ? "sm:max-w-sm" : "sm:max-w-lg", className)}
        {...props}
      >
        {children}
      </AlertDialogPrimitive.Popup>
    </AlertDialogPrimitive.Portal>
  );
}

function AlertDialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="alert-dialog-header" className={cn("flex flex-col gap-2 text-left", className)} {...props} />;
}

function AlertDialogFooter({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="alert-dialog-footer" className={cn("flex flex-col-reverse gap-2 sm:flex-row sm:justify-end", className)} {...props} />;
}

function AlertDialogTitle({ className, ...props }: AlertDialogPrimitive.Title.Props) {
  return <AlertDialogPrimitive.Title data-slot="alert-dialog-title" className={cn("text-lg font-semibold", className)} {...props} />;
}

function AlertDialogDescription({ className, ...props }: AlertDialogPrimitive.Description.Props) {
  return <AlertDialogPrimitive.Description data-slot="alert-dialog-description" className={cn("text-sm text-muted-foreground", className)} {...props} />;
}

function AlertDialogAction({ className, asChild, children, ...props }: Omit<AlertDialogPrimitive.Close.Props, "children"> & AsChild) {
  return <AlertDialogPrimitive.Close data-slot="alert-dialog-action" className={cn(buttonVariants(), className)} {...props} {...slot({ asChild, children })} />;
}

function AlertDialogCancel({ className, asChild, children, ...props }: Omit<AlertDialogPrimitive.Close.Props, "children"> & AsChild) {
  return <AlertDialogPrimitive.Close data-slot="alert-dialog-cancel" className={cn(buttonVariants({ variant: "ghost" }), className)} {...props} {...slot({ asChild, children })} />;
}

export { AlertDialog, AlertDialogTrigger, AlertDialogContent, AlertDialogHeader, AlertDialogFooter, AlertDialogTitle, AlertDialogDescription, AlertDialogAction, AlertDialogCancel };
`,
};
