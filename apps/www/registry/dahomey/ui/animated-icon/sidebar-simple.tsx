"use client";

/*
 * SidebarSimple — COLLAPSE / EXPAND. The divider glides toward the frame's edge and the panel
 * it leaves behind fades, then everything comes home: the sidebar folding, drawn with the
 * parts the glyph already has. `intent` picks the direction so the gesture previews what the
 * click will do.
 *
 * Source: Phosphor `sidebar-simple` geometry (MIT); gesture drawn in the Iconimate dialect
 * (one verb, rest-pose parity, played once).
 */
import { motion, type Variants } from "motion/react";
import { forwardRef } from "react";
import {
  AnimatedGlyph,
  type AnimatedIconHandle,
  type AnimatedIconProps,
  RETURN_TRANSITION,
} from "@/components/dahomey/animated-icon/animated-icon";
import { EASE } from "@/components/dahomey/motion/motion-tokens";

const DUR = 0.55;
const TIMES = [0, 0.3, 0.6, 1];

const divider = (to: number): Variants => ({
  normal: { x: 0, transition: RETURN_TRANSITION },
  animate: { x: [0, to, to, 0], transition: { duration: DUR, ease: EASE.arrive, times: TIMES } },
});
const panel: Variants = {
  normal: { opacity: 1, transition: RETURN_TRANSITION },
  animate: {
    opacity: [1, 0.25, 0.25, 1],
    transition: { duration: DUR, ease: "easeInOut", times: TIMES },
  },
};

export interface SidebarSimpleIconProps extends AnimatedIconProps {
  /** Which way the sidebar will go on click; the divider previews it. */
  readonly intent?: "collapse" | "expand" | undefined;
}

export const SidebarSimpleIcon = forwardRef<AnimatedIconHandle, SidebarSimpleIconProps>(function SidebarSimpleIcon(
  { intent = "collapse", ...props },
  ref,
) {
  // Divider at x=88; the frame's inner left edge is at x=40 (collapse), the panel's right
  // edge at x=216 would be too far — expanding just widens the panel to x=136.
  const travel = intent === "collapse" ? -40 : 48;
  return (
    <AnimatedGlyph ref={ref} {...props}>
      <rect x="40" y="56" width="176" height="144" rx="8" />
      <motion.path d="M88,56v144" variants={divider(travel)} />
      <motion.path d="M52,84h20M52,108h20" variants={panel} style={{ transformBox: "view-box", originX: 40 / 256, originY: 0.5 }} />
    </AnimatedGlyph>
  );
});
