"use client";

/*
 * The animated icon family: the frame every icon draws into, the factory that turns a static
 * Phosphor glyph into a gesture, and the hook a parent (a button, a menu row) uses to play the
 * icon it holds.
 *
 * Grammar, for every icon of the family:
 *   - one verb per icon (a bell rings, a gear spins down, a book tips off the shelf);
 *   - played once on hover or focus, never looping, never a plain scale;
 *   - every keyframe track starts and ends at rest, so the glyph at rest is the static icon;
 *   - the 16-unit Phosphor pen never thins: paths are morphed, not scaled through a hinge;
 *   - nothing moves under prefers-reduced-motion.
 *
 * The drawn glyphs follow Phosphor's geometry (github.com/phosphor-icons/core, MIT License,
 * Copyright (c) 2023 Phosphor Icons). Several gestures come from Iconimate
 * (github.com/smammar100/Iconimate, MIT License, Copyright (c) 2026 Muhammad Ammar): each icon
 * says so in its header.
 */
import { motion, type Transition, type Variants } from "motion/react";
import {
  type ComponentType,
  type CSSProperties,
  type DOMAttributes,
  forwardRef,
  type HTMLAttributes,
  type ReactNode,
  type RefObject,
  useImperativeHandle,
  useMemo,
  useRef,
} from "react";
import { DURATION, EASE } from "@/components/dahomey/motion/motion-tokens";
import { useIconMotion } from "@/components/dahomey/animated-icon/use-icon-motion";

/** What an icon's ref exposes: play the gesture, or send the glyph home. */
export interface AnimatedIconHandle {
  start: () => void;
  stop: () => void;
}

export interface AnimatedIconProps extends HTMLAttributes<HTMLSpanElement> {
  /** Width and height, in px. */
  size?: number | undefined;
  /**
   * "hover" (default): the icon plays when it is itself hovered or focused. "manual": only its
   * ref plays it, for an icon driven by its parent through `useIconTrigger`.
   */
  trigger?: "hover" | "manual" | undefined;
}

/** Phosphor's regular weight, as strokes on its 256 grid. */
export const PHOSPHOR_STROKE = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 16,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

/** A transform origin given in the glyph's own 256-unit coordinates. */
export const at = (x: number, y: number) => ({ transformBox: "view-box", originX: x / 256, originY: y / 256 }) as const;

/** How every part glides home when the pointer leaves. */
export const RETURN_TRANSITION: Transition = { duration: DURATION.base, ease: EASE.return };

export interface AnimatedGlyphProps extends AnimatedIconProps {
  readonly children: ReactNode;
  /** Let a gesture travel outside the 256 box (a swinging bell, a sliding card). */
  readonly overflow?: "hidden" | "visible" | undefined;
  /** Paint the children as fills instead of Phosphor strokes. */
  readonly filled?: boolean | undefined;
}

/** The frame of a drawn icon: a 256 × 256 SVG whose motion children answer one controller. */
export const AnimatedGlyph = forwardRef<AnimatedIconHandle, AnimatedGlyphProps>(function AnimatedGlyph(
  { size = 20, style, children, overflow = "hidden", filled = false, trigger = "hover", ...props },
  ref,
) {
  const { controls, start, stop, bind } = useIconMotion();
  useImperativeHandle(ref, () => ({ start, stop }), [start, stop]);
  const box: CSSProperties = { display: "inline-flex", flexShrink: 0, overflow, ...style };
  const paint = filled ? { fill: "currentColor" } : PHOSPHOR_STROKE;
  return (
    <span data-slot="animated-icon" {...props} {...(trigger === "hover" ? bind : null)} style={box}>
      <motion.svg
        xmlns="http://www.w3.org/2000/svg"
        width={size}
        height={size}
        viewBox="0 0 256 256"
        aria-hidden="true"
        focusable="false"
        initial="normal"
        animate={controls}
        style={{ overflow: "visible" }}
        {...paint}
      >
        {children}
      </motion.svg>
    </span>
  );
});

/** A whole-glyph gesture: keyframes per transform, each track starting and ending at rest. */
export interface Gesture {
  readonly keyframes: Readonly<Record<string, readonly number[]>>;
  /** Seconds. */
  readonly duration: number;
  /** The hinge, in fractions of the glyph box: a book tips from its foot, a page from its top. */
  readonly origin?: readonly [number, number] | undefined;
}

function variantsOf(gesture: Gesture): Variants {
  const rest = Object.fromEntries(Object.keys(gesture.keyframes).map((key) => [key, 0]));
  return {
    normal: { ...rest, transition: RETURN_TRANSITION },
    animate: { ...(gesture.keyframes as Record<string, number[]>), transition: { duration: gesture.duration, ease: EASE.arrive } },
  };
}

/**
 * Turns any glyph that draws itself at `size` (a Phosphor icon, your own logo) into an animated
 * icon that plays `gesture` once on hover or focus. The glyph moves as one rigid object.
 */
export function gestureIcon(Glyph: ComponentType<{ readonly size?: number }>, gesture: Gesture, displayName: string) {
  const variants = variantsOf(gesture);
  const [ox, oy] = gesture.origin ?? [0.5, 0.5];
  const Component = forwardRef<AnimatedIconHandle, AnimatedIconProps>(function GestureIcon(
    { size = 20, style, trigger = "hover", ...props },
    ref,
  ) {
    const { controls, start, stop, bind } = useIconMotion();
    useImperativeHandle(ref, () => ({ start, stop }), [start, stop]);
    return (
      <span
        data-slot="animated-icon"
        {...props}
        {...(trigger === "hover" ? bind : null)}
        style={{ display: "inline-flex", flexShrink: 0, ...style }}
      >
        <motion.span
          aria-hidden="true"
          initial="normal"
          animate={controls}
          variants={variants}
          style={{ display: "inline-flex", originX: ox, originY: oy }}
        >
          <Glyph size={size} />
        </motion.span>
      </span>
    );
  });
  Component.displayName = displayName;
  return Component;
}

/**
 * Lets a parent play the icon it holds: spread `triggerProps` on the button, link or row, and
 * pass `iconRef` with `trigger="manual"` to the icon. Hovering or focusing anywhere on the
 * parent plays the gesture.
 */
export function useIconTrigger(): {
  iconRef: RefObject<AnimatedIconHandle | null>;
  triggerProps: Pick<DOMAttributes<Element>, "onMouseEnter" | "onMouseLeave" | "onFocus" | "onBlur">;
} {
  const iconRef = useRef<AnimatedIconHandle | null>(null);
  const triggerProps = useMemo(
    () => ({
      onMouseEnter: () => iconRef.current?.start(),
      onMouseLeave: () => iconRef.current?.stop(),
      onFocus: () => iconRef.current?.start(),
      onBlur: () => iconRef.current?.stop(),
    }),
    [],
  );
  return { iconRef, triggerProps };
}
