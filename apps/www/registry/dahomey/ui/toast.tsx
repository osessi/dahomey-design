/*
 * Toast for Dahomey Design. The public API (`<Toaster />`, `toast()`,
 * `toast.success()`, `toast.promise()`, `toast.dismiss()`) follows the one
 * shadcn/ui exposes through Sonner, https://ui.shadcn.com (MIT License,
 * Copyright (c) 2023 shadcn), so call sites stay the same. It is built on the
 * Base UI toast primitives, which shadcn's base-ui components already use.
 */
"use client";

import * as React from "react";
import { Toast as ToastPrimitive } from "@base-ui/react/toast";
import { cn } from "@/lib/utils";
import { FaLoader } from "@/components/dahomey/fa-loader";

type ToastType = "default" | "success" | "info" | "warning" | "error" | "loading";

export type ToastAction = {
  label: React.ReactNode;
  onClick: (event: React.MouseEvent<HTMLButtonElement>) => void;
};

export type ToastOptions = {
  /** Reuse an id to update a toast in place. */
  id?: string;
  description?: React.ReactNode;
  /** Milliseconds before the toast closes itself. `Infinity` keeps it open. Default 5000. */
  duration?: number;
  /** One action button, e.g. Undo. The toast closes after it runs. */
  action?: ToastAction;
  onDismiss?: () => void;
};

type ToastData = Record<string, never>;

const manager = ToastPrimitive.createToastManager<ToastData>();
let counter = 0;

function show(type: ToastType, title: React.ReactNode, options: ToastOptions = {}): string {
  const { id = `dahomey-toast-${++counter}`, description, duration, action, onDismiss } = options;
  manager.add({
    id,
    title,
    description,
    type,
    // Base UI uses 0 for "never". Loading toasts wait for an update.
    timeout: duration === Infinity || (type === "loading" && duration === undefined) ? 0 : duration,
    onClose: onDismiss,
    actionProps: action
      ? {
          children: action.label,
          onClick: (event) => {
            action.onClick(event);
            if (!event.defaultPrevented) manager.close(id);
          },
        }
      : undefined,
  });
  return id;
}

type PromiseMessages<T> = {
  loading: React.ReactNode;
  success: React.ReactNode | ((value: T) => React.ReactNode);
  error: React.ReactNode | ((error: unknown) => React.ReactNode);
  description?: React.ReactNode;
};

/** Shows a toast and returns its id. */
const toast = Object.assign((title: React.ReactNode, options?: ToastOptions) => show("default", title, options), {
  success: (title: React.ReactNode, options?: ToastOptions) => show("success", title, options),
  info: (title: React.ReactNode, options?: ToastOptions) => show("info", title, options),
  warning: (title: React.ReactNode, options?: ToastOptions) => show("warning", title, options),
  error: (title: React.ReactNode, options?: ToastOptions) => show("error", title, options),
  loading: (title: React.ReactNode, options?: ToastOptions) => show("loading", title, options),
  /** One toast that follows a promise: loading, then success or error. Returns the promise. */
  promise<T>(promise: Promise<T>, messages: PromiseMessages<T>): Promise<T> {
    const id = show("loading", messages.loading, { description: messages.description });
    promise.then(
      (value) => {
        const title = typeof messages.success === "function" ? messages.success(value) : messages.success;
        show("success", title, { id });
      },
      (error: unknown) => {
        const title = typeof messages.error === "function" ? messages.error(error) : messages.error;
        show("error", title, { id });
      },
    );
    return promise;
  },
  /** Closes one toast, or all of them without an id. */
  dismiss: (id?: string) => manager.close(id),
});

function Icon({ type }: { type: ToastType }) {
  if (type === "default") return null;
  if (type === "loading") {
    return (
      <span aria-hidden="true" className="grid size-6 shrink-0 place-items-center">
        <FaLoader size="sm" label="" />
      </span>
    );
  }
  const tone = {
    success: "bg-primary/14 text-primary",
    info: "bg-foreground/8 text-foreground",
    warning: "bg-foreground/8 text-foreground",
    error: "bg-destructive/14 text-destructive",
  }[type];
  const path = {
    success: "M5 12.5 10 17.5 19 7",
    info: "M12 11v6M12 7.5v.01",
    warning: "M12 7v6M12 16.5v.01",
    error: "M7 7l10 10M17 7 7 17",
  }[type];
  return (
    <span aria-hidden="true" className={cn("grid size-6 shrink-0 place-items-center rounded-sm", tone)}>
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-3.5"
      >
        <path d={path} />
      </svg>
    </span>
  );
}

const POSITIONS = {
  "bottom-right": { viewport: "right-4 sm:right-6", swipe: ["right", "down"] },
  "bottom-center": { viewport: "left-1/2 -translate-x-1/2", swipe: ["down"] },
  "bottom-left": { viewport: "left-4 sm:left-6", swipe: ["left", "down"] },
} as const;

/*
 * The stack. Base UI sets --toast-index (0 = newest), --toast-offset-y (sum of
 * the heights in front), --toast-height and the swipe offsets on each toast.
 * Collapsed, older toasts peek out above the newest one, a little smaller;
 * hovered or focused (data-expanded), they spread into a list.
 */
const ROOT_CLASSES = [
  "[--gap:10px] [--peek:8px]",
  "[--scale:calc(max(0,1-var(--toast-index)*0.05))] [--shrink:calc(1-var(--scale))]",
  "[--height:var(--toast-frontmost-height,var(--toast-height))]",
  "[--offset-y:calc(var(--toast-offset-y)*-1-var(--toast-index)*var(--gap)+var(--toast-swipe-movement-y))]",
  "absolute right-0 bottom-0 z-[calc(1000-var(--toast-index))] h-(--height) w-full origin-bottom select-none",
  "[transform:translateX(var(--toast-swipe-movement-x))_translateY(calc(var(--toast-swipe-movement-y)-var(--toast-index)*var(--peek)-var(--shrink)*var(--height)))_scale(var(--scale))]",
  "data-[expanded]:h-(--toast-height) data-[expanded]:[transform:translateX(var(--toast-swipe-movement-x))_translateY(var(--offset-y))]",
  // Hover bridge between expanded toasts, so the stack does not collapse in the gaps.
  "after:absolute after:top-full after:left-0 after:h-[calc(var(--gap)+1px)] after:w-full after:content-['']",
  // Enter from below; leave the same way, or in the swipe direction.
  "data-[starting-style]:[transform:translateY(calc(100%+1.5rem))] data-[starting-style]:opacity-0",
  "[&[data-ending-style]:not([data-limited]):not([data-swipe-direction])]:[transform:translateY(calc(100%+1.5rem))]",
  "data-[ending-style]:data-[swipe-direction=down]:[transform:translateY(calc(var(--toast-swipe-movement-y)+150%))]",
  "data-[ending-style]:data-[swipe-direction=right]:[transform:translateX(calc(var(--toast-swipe-movement-x)+120%))_translateY(var(--offset-y))]",
  "data-[ending-style]:data-[swipe-direction=left]:[transform:translateX(calc(var(--toast-swipe-movement-x)-120%))_translateY(var(--offset-y))]",
  "data-[ending-style]:opacity-0 data-[limited]:opacity-0",
  "[transition:transform_400ms_cubic-bezier(0.2,0,0,1),opacity_300ms,height_150ms]",
  "motion-reduce:transition-none",
  // Surface: popover tone with a neutral hairline, no shadow.
  "rounded-lg bg-popover text-popover-foreground ring-1 ring-foreground/10",
  "focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
].join(" ");

type ToasterProps = {
  position?: keyof typeof POSITIONS;
  /** Toasts kept in the stack; older ones fade out. Default 3. */
  limit?: number;
  /** Default duration in milliseconds. Default 5000. */
  duration?: number;
  /** Show a close button on every toast. */
  closeButton?: boolean;
  className?: string;
};

function ToastList({ closeButton, swipe }: { closeButton: boolean; swipe: readonly ("up" | "down" | "left" | "right")[] }) {
  const { toasts } = ToastPrimitive.useToastManager<ToastData>();
  return toasts.map((t) => {
    const type = (t.type ?? "default") as ToastType;
    return (
      <ToastPrimitive.Root
        key={t.id}
        toast={t}
        swipeDirection={[...swipe]}
        data-slot="toast"
        // Plain notifications are status messages; errors are alerts.
        role={type === "error" ? "alert" : "status"}
        aria-modal={undefined}
        className={ROOT_CLASSES}
      >
        <ToastPrimitive.Content
          className={cn(
            "flex h-full items-center gap-3 overflow-hidden py-3 pr-3 pl-3.5",
            "transition-opacity duration-200 motion-reduce:transition-none",
            "data-[behind]:pointer-events-none data-[behind]:opacity-0",
            "data-[expanded]:pointer-events-auto data-[expanded]:opacity-100",
          )}
        >
          <Icon type={type} />
          <div className="grid min-w-0 flex-1 gap-0.5">
            <ToastPrimitive.Title render={<div />} className="text-sm leading-5 font-medium" />
            <ToastPrimitive.Description render={<div />} className="text-xs leading-4 text-muted-foreground" />
          </div>
          {t.actionProps && (
            <ToastPrimitive.Action
              className={cn(
                "h-7 shrink-0 rounded-sm px-2 text-xs font-medium text-primary",
                "transition-colors duration-150 hover:bg-accent motion-reduce:transition-none",
                "focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
              )}
            />
          )}
          {closeButton && (
            <ToastPrimitive.Close
              aria-label="Close"
              className={cn(
                "grid size-7 shrink-0 place-items-center rounded-sm text-muted-foreground",
                "transition-colors duration-150 hover:bg-accent hover:text-accent-foreground motion-reduce:transition-none",
                "focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
              )}
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="size-3.5">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </ToastPrimitive.Close>
          )}
        </ToastPrimitive.Content>
      </ToastPrimitive.Root>
    );
  });
}

/** Renders the toasts sent with `toast()`. Mount it once, near the root of the app. */
function Toaster({ position = "bottom-right", limit = 3, duration = 5000, closeButton = false, className }: ToasterProps) {
  const pos = POSITIONS[position];
  return (
    <ToastPrimitive.Provider toastManager={manager} limit={limit} timeout={duration}>
      <ToastPrimitive.Portal>
        <ToastPrimitive.Viewport
          data-slot="toaster"
          className={cn("fixed bottom-4 z-[100] w-[calc(100%-2rem)] outline-none sm:bottom-6 sm:w-[356px]", pos.viewport, className)}
        >
          <ToastList closeButton={closeButton} swipe={pos.swipe} />
        </ToastPrimitive.Viewport>
      </ToastPrimitive.Portal>
    </ToastPrimitive.Provider>
  );
}

export { Toaster, toast };
