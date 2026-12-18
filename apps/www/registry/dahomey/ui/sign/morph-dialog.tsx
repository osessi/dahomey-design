"use client";

/*
 * A modal that grows out of the element that opened it and shrinks back into it.
 * The surface (a plain background layer) moves from the origin's box to the
 * dialog's box with a Motion layout animation, so its corners stay round; the
 * content fades in once the surface has landed, so text never stretches.
 * Focus is trapped inside, Escape and the backdrop close it, focus goes back to
 * the origin, page scroll is locked. Under prefers-reduced-motion it simply
 * appears and disappears.
 */

import * as React from "react";
import { createPortal } from "react-dom";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

type Box = { top: number; left: number; width: number; height: number; radius: number };
type Phase = "closed" | "from" | "open" | "to";

const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';
const SPRING = { type: "spring", stiffness: 380, damping: 34, mass: 0.9 } as const;

function boxOf(el: HTMLElement | null | undefined): Box | null {
  if (!el || !el.isConnected) return null;
  const r = el.getBoundingClientRect();
  if (r.width === 0 && r.height === 0) return null;
  const radius = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 8;
  return { top: r.top, left: r.left, width: r.width, height: r.height, radius: Math.min(radius, r.height / 2) };
}

export type MorphDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The element the dialog grows from and returns to (and gives focus back to). */
  originRef?: React.RefObject<HTMLElement | null>;
  /** Accessible name. */
  title: string;
  /** Visible title row; defaults to the title. */
  header?: React.ReactNode;
  description?: string;
  children: React.ReactNode;
  className?: string;
  /** Called once the closing animation has finished. */
  onClosed?: () => void;
};

export function MorphDialog({ open, onOpenChange, originRef, title, header, description, children, className, onClosed }: MorphDialogProps) {
  const reduce = useReducedMotion();
  const [phase, setPhase] = React.useState<Phase>("closed");
  const [origin, setOrigin] = React.useState<Box | null>(null);
  const panelRef = React.useRef<HTMLDivElement>(null);
  const titleId = React.useId();
  const descId = React.useId();

  // Open: measure the origin, render the surface on it, then let it grow.
  React.useLayoutEffect(() => {
    if (open && (phase === "closed" || phase === "to")) {
      const box = boxOf(originRef?.current);
      setOrigin(box);
      setPhase(box && !reduce ? "from" : "open");
    } else if (!open && (phase === "open" || phase === "from")) {
      const box = boxOf(originRef?.current) ?? origin;
      setOrigin(box);
      if (box && !reduce) setPhase("to");
      else setPhase("closed");
    }
  }, [open, phase, reduce, originRef, origin]);

  React.useEffect(() => {
    if (phase !== "from") return;
    const frame = requestAnimationFrame(() => setPhase("open"));
    return () => cancelAnimationFrame(frame);
  }, [phase]);

  // Safety net: if the surface had nothing to animate, close anyway.
  React.useEffect(() => {
    if (phase !== "to") return;
    const timer = window.setTimeout(() => setPhase("closed"), 650);
    return () => window.clearTimeout(timer);
  }, [phase]);

  // Focus inside on open; back to the origin when closed.
  React.useEffect(() => {
    if (phase !== "open") return;
    const panel = panelRef.current;
    const first = panel?.querySelector<HTMLElement>("[data-autofocus]") ?? panel?.querySelector<HTMLElement>(FOCUSABLE);
    (first ?? panel)?.focus({ preventScroll: true });
  }, [phase]);

  const wasOpen = React.useRef(false);
  React.useEffect(() => {
    if (phase !== "closed") wasOpen.current = true;
    else if (wasOpen.current) {
      wasOpen.current = false;
      originRef?.current?.focus({ preventScroll: true });
      onClosed?.();
    }
  }, [phase, originRef, onClosed]);

  // Lock page scroll while shown.
  const shown = phase !== "closed";
  React.useEffect(() => {
    if (!shown) return;
    const { overflow, paddingRight } = document.body.style;
    const gap = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = "hidden";
    if (gap > 0) document.body.style.paddingRight = `${gap}px`;
    return () => {
      document.body.style.overflow = overflow;
      document.body.style.paddingRight = paddingRight;
    };
  }, [shown]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      onOpenChange(false);
      return;
    }
    if (e.key !== "Tab") return;
    const items = [...(panelRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? [])].filter((el) => el.offsetParent !== null || el === document.activeElement);
    if (items.length === 0) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  if (!shown || typeof document === "undefined") return null;
  const atOrigin = (phase === "from" || phase === "to") && origin;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6" data-slot="morph-dialog" data-phase={phase}>
      <motion.div
        aria-hidden="true"
        className="absolute inset-0 bg-black/45 dark:bg-black/65"
        initial={{ opacity: reduce ? 1 : 0 }}
        animate={{ opacity: phase === "open" ? 1 : 0 }}
        transition={{ duration: reduce ? 0 : 0.22 }}
        onClick={() => onOpenChange(false)}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descId : undefined}
        tabIndex={-1}
        onKeyDown={onKeyDown}
        className={cn("relative flex max-h-[calc(100dvh-24px)] w-full max-w-[560px] flex-col outline-none", className)}
      >
        <motion.div
          aria-hidden="true"
          layout
          transition={reduce ? { duration: 0 } : SPRING}
          onLayoutAnimationComplete={() => {
            if (phase === "to") setPhase("closed");
          }}
          className={cn("bg-surface-1", atOrigin ? "fixed" : "absolute inset-0")}
          style={
            atOrigin
              ? { top: origin.top, left: origin.left, width: origin.width, height: origin.height, borderRadius: origin.radius }
              : { borderRadius: 16 }
          }
        />
        <motion.div
          className="relative flex min-h-0 flex-col"
          initial={{ opacity: 0, y: reduce ? 0 : 6 }}
          animate={phase === "open" ? { opacity: 1, y: 0 } : { opacity: 0, y: reduce ? 0 : 4 }}
          transition={phase === "open" ? { duration: reduce ? 0 : 0.2, delay: reduce ? 0 : 0.1 } : { duration: reduce ? 0 : 0.1 }}
          style={{ pointerEvents: phase === "open" ? "auto" : "none" }}
        >
          <div className="flex items-start gap-3 px-5 pt-4 pb-1 sm:px-6 sm:pt-5">
            <div className="min-w-0 flex-1">
              <h2 id={titleId} className="text-[15px] font-semibold tracking-[-0.01em]">
                {header ?? title}
              </h2>
              {description && (
                <p id={descId} className="mt-0.5 text-[13px] text-muted-foreground">
                  {description}
                </p>
              )}
            </div>
            <button
              type="button"
              aria-label="Fermer"
              onClick={() => onOpenChange(false)}
              className="-mt-1 -mr-2 inline-grid size-8 shrink-0 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-surface-2 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          </div>
          <div className="min-h-0 overflow-y-auto px-5 pt-3 pb-5 sm:px-6 sm:pb-6">{children}</div>
        </motion.div>
      </div>
    </div>,
    document.body,
  );
}
