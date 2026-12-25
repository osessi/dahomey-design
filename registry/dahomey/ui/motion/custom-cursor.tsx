"use client";

import { AnimatePresence, motion, useMotionValue, useSpring } from "motion/react";
import * as React from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";
import { DURATION, EASE, SPRING } from "@/components/dahomey/motion/motion-tokens";
import { usePrefersReducedMotion } from "@/components/dahomey/motion/use-in-view";

const INTERACTIVE = 'a[href], button, [role="button"], [role="link"], summary, label, select, [data-cursor]';
const TEXT = 'input:not([type="checkbox"]):not([type="radio"]):not([type="range"]):not([type="button"]):not([type="submit"]), textarea, [contenteditable="true"]';

type Mode = { kind: "idle" } | { kind: "hover" } | { kind: "label"; text: string } | { kind: "text" };

/** What the cursor becomes over `target`: a label (`data-cursor="Voir"`), a hover ring, the text caret, or idle. */
export function cursorMode(target: Element | null): Mode {
  if (!target) return { kind: "idle" };
  if (target.closest(TEXT)) return { kind: "text" };
  const hit = target.closest(INTERACTIVE);
  if (!hit) return { kind: "idle" };
  const text = hit.getAttribute("data-cursor");
  return text ? { kind: "label", text } : { kind: "hover" };
}

export type CustomCursorProps = {
  /** The element the cursor lives in; default the whole page. */
  scope?: React.RefObject<HTMLElement | null>;
  /** Size of the ring at rest, in pixels. Default 30. */
  size?: number;
  className?: string;
};

/**
 * A two-part cursor: a dot that sits on the pointer and a ring that follows it with a
 * spring. Over links and buttons the ring opens up; over an element with
 * `data-cursor="Voir"` it becomes a pill with that word; over text fields it steps aside
 * for the caret. Only with a mouse and when motion is allowed: touch, pen, keyboard and
 * reduced motion keep the system cursor.
 */
export function CustomCursor({ scope, size = 30, className }: CustomCursorProps) {
  const reduced = usePrefersReducedMotion();
  const [fine, setFine] = React.useState(false);
  const [inside, setInside] = React.useState(false);
  const [pressed, setPressed] = React.useState(false);
  const [mode, setMode] = React.useState<Mode>({ kind: "idle" });
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const rx = useSpring(x, SPRING.follow);
  const ry = useSpring(y, SPRING.follow);
  const active = fine && !reduced;

  React.useEffect(() => {
    const query = window.matchMedia("(pointer: fine)");
    const update = () => setFine(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  React.useEffect(() => {
    if (!active) return;
    const root: HTMLElement = scope?.current ?? document.documentElement;
    root.setAttribute("data-custom-cursor", "");
    // The scope and its children hide the system cursor, except text fields, which keep their caret.
    const style = document.createElement("style");
    style.textContent = `[data-custom-cursor],[data-custom-cursor] *:not(${TEXT.split(", ").join("):not(")}){cursor:none!important}`;
    document.head.appendChild(style);

    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return setInside(false);
      x.set(event.clientX);
      y.set(event.clientY);
      setInside(true);
      setMode((prev) => {
        const next = cursorMode(event.target as Element);
        return prev.kind === next.kind && (prev.kind !== "label" || (next.kind === "label" && prev.text === next.text)) ? prev : next;
      });
    };
    const leave = () => setInside(false);
    const down = () => setPressed(true);
    const up = () => setPressed(false);
    root.addEventListener("pointermove", move);
    root.addEventListener("pointerleave", leave);
    root.addEventListener("pointerdown", down);
    window.addEventListener("pointerup", up);
    return () => {
      root.removeAttribute("data-custom-cursor");
      style.remove();
      root.removeEventListener("pointermove", move);
      root.removeEventListener("pointerleave", leave);
      root.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
    };
  }, [active, scope, x, y]);

  if (!active) return null;

  const label = mode.kind === "label" ? mode.text : null;
  const ring =
    mode.kind === "label"
      ? { width: Math.max(64, label!.length * 8 + 28), height: 30, opacity: 1 }
      : mode.kind === "hover"
        ? { width: size * 1.6, height: size * 1.6, opacity: 1 }
        : mode.kind === "text"
          ? { width: 4, height: 4, opacity: 0 }
          : { width: size, height: size, opacity: 1 };
  const shown = inside ? 1 : 0;

  // In a portal: a transformed ancestor would otherwise become the containing block of `fixed`.
  return createPortal(
    <div aria-hidden="true" data-slot="custom-cursor" data-mode={mode.kind} className={cn("pointer-events-none fixed inset-0 z-[9999]", className)}>
      <motion.div className="absolute top-0 left-0" style={{ x: rx, y: ry }}>
        <motion.div
          className={cn(
            "flex -translate-x-1/2 -translate-y-1/2 items-center justify-center overflow-hidden rounded-full",
            mode.kind === "label" ? "bg-primary text-primary-foreground" : mode.kind === "hover" ? "bg-primary/15 ring-1 ring-primary" : "ring-1 ring-foreground/50",
          )}
          initial={false}
          animate={{ ...ring, opacity: ring.opacity * shown, scale: pressed ? 0.86 : 1 }}
          transition={{ duration: DURATION.base, ease: EASE.arrive, scale: SPRING.pop, opacity: { duration: DURATION.fast } }}
        >
          <AnimatePresence mode="wait">
            {label && (
              <motion.span
                key={label}
                className="font-mono text-[11px] font-medium whitespace-nowrap uppercase tracking-[0.06em]"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: DURATION.fast, ease: EASE.arrive }}
              >
                {label}
              </motion.span>
            )}
          </AnimatePresence>
        </motion.div>
      </motion.div>
      <motion.div className="absolute top-0 left-0" style={{ x, y }}>
        <motion.div
          className="size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-foreground"
          initial={false}
          animate={{ opacity: mode.kind === "idle" || mode.kind === "hover" ? shown : 0, scale: pressed ? 0.6 : 1 }}
          transition={{ duration: DURATION.fast }}
        />
      </motion.div>
    </div>,
    document.body,
  );
}
