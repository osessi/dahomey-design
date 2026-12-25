"use client";

import { LayoutGroup, motion } from "motion/react";
import * as React from "react";
import { cn } from "@/lib/utils";
import { SPRING } from "@/components/dahomey/motion/motion-tokens";
import { usePrefersReducedMotion } from "@/components/dahomey/motion/use-in-view";

type Ctx = { id: string; value: string; hovered: string | null; setHovered: (v: string | null) => void; reduced: boolean };
const MarkerContext = React.createContext<Ctx | null>(null);

export type ActiveMarkerProps = {
  /** The value of the current item. */
  value: string;
  /** Also follow the pointer and keyboard focus, then return to the current item. Default true. */
  follow?: boolean;
  children: React.ReactNode;
  className?: string;
};

/**
 * A marker that glides between items: navigation, tabs, filters, menus. One shared
 * element (Motion `layoutId`) moves from the current item to the next with a spring
 * instead of disappearing and reappearing; with `follow` it previews the item under the
 * pointer or focus. Render `ActiveMarkerItem`s inside. Under reduced motion it jumps.
 */
export function ActiveMarker({ value, follow = true, children, className }: ActiveMarkerProps) {
  const id = React.useId();
  const reduced = usePrefersReducedMotion();
  const [hovered, setHovered] = React.useState<string | null>(null);
  const ctx = React.useMemo(() => ({ id, value, hovered: follow ? hovered : null, setHovered, reduced }), [id, value, hovered, follow, reduced]);
  return (
    <MarkerContext.Provider value={ctx}>
      <LayoutGroup id={id}>
        <div data-slot="active-marker" className={className} onPointerLeave={() => setHovered(null)}>
          {children}
        </div>
      </LayoutGroup>
    </MarkerContext.Provider>
  );
}

export type ActiveMarkerItemProps = {
  /** This item's value. */
  value: string;
  /** Classes of the marker drawn behind the item. Default a tinted pill. */
  markerClassName?: string;
  /** Render the item as its child (a link or a button), with the marker inside. */
  children: React.ReactElement<{ className?: string; children?: React.ReactNode; onPointerEnter?: React.PointerEventHandler; onFocus?: React.FocusEventHandler; onBlur?: React.FocusEventHandler }>;
};

/** One item of an `ActiveMarker` group: give it a link or a button as its only child. */
export function ActiveMarkerItem({ value, markerClassName, children }: ActiveMarkerItemProps) {
  const ctx = React.useContext(MarkerContext);
  if (!ctx) throw new Error("ActiveMarkerItem must be rendered inside ActiveMarker");
  const target = ctx.hovered ?? ctx.value;
  const child = children;
  return React.cloneElement(child, {
    className: cn("relative isolate", child.props.className),
    onPointerEnter: (e: React.PointerEvent) => {
      child.props.onPointerEnter?.(e);
      if (e.pointerType === "mouse") ctx.setHovered(value);
    },
    onFocus: (e: React.FocusEvent) => {
      child.props.onFocus?.(e);
      if ((e.target as HTMLElement).matches(":focus-visible")) ctx.setHovered(value);
    },
    onBlur: (e: React.FocusEvent) => {
      child.props.onBlur?.(e);
      ctx.setHovered(null);
    },
    children: (
      <>
        {target === value && (
          <motion.span
            aria-hidden="true"
            layoutId={`${ctx.id}-marker`}
            data-slot="active-marker-indicator"
            className={cn("absolute inset-0 -z-10 rounded-md bg-muted", markerClassName)}
            transition={ctx.reduced ? { duration: 0 } : SPRING.settle}
          />
        )}
        {child.props.children}
      </>
    ),
  });
}
