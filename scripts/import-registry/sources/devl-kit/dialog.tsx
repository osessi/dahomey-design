"use client";

import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { XIcon } from "lucide-react";
import type * as React from "react";
import { cn } from "@/lib/utils";
import { BACKDROP, Footer, Header, POPUP, VIEWPORT } from "./_dialog";

export const Dialog = DialogPrimitive.Root;
export const DialogTrigger = DialogPrimitive.Trigger;
export const DialogClose = DialogPrimitive.Close;

export function DialogPopup({ className, children, showCloseButton = true, ...props }: DialogPrimitive.Popup.Props & { showCloseButton?: boolean }) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Backdrop className={BACKDROP} />
      <DialogPrimitive.Viewport className={VIEWPORT}>
        <DialogPrimitive.Popup data-slot="dialog-popup" className={cn(POPUP, className)} {...props}>
          {children}
          {showCloseButton && (
            <DialogPrimitive.Close aria-label="Close" className="absolute end-3 top-3 inline-flex size-7 cursor-pointer items-center justify-center rounded-sm text-muted-foreground outline-none transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring">
              <XIcon className="size-4" />
            </DialogPrimitive.Close>
          )}
        </DialogPrimitive.Popup>
      </DialogPrimitive.Viewport>
    </DialogPrimitive.Portal>
  );
}

export const DialogHeader = Header;
export const DialogFooter = Footer;

export function DialogPanel({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="dialog-panel" className={cn("overflow-y-auto px-6 pb-6", className)} {...props} />;
}

export function DialogTitle({ className, ...props }: DialogPrimitive.Title.Props) {
  return <DialogPrimitive.Title data-slot="dialog-title" className={cn("text-lg font-semibold leading-snug", className)} {...props} />;
}

export function DialogDescription({ className, ...props }: DialogPrimitive.Description.Props) {
  return <DialogPrimitive.Description data-slot="dialog-description" className={cn("text-sm text-muted-foreground", className)} {...props} />;
}
