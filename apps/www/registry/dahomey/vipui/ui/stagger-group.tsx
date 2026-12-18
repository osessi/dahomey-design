"use client";

/**
 * Stagger Group, from vip/ui (https://vip-ui.dev).
 * Copyright (c) 2026 vip/ui contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { motion, useReducedMotion } from "motion/react";
import type { HTMLAttributes, ReactNode } from "react";
import {
  duration,
  easeOut,
  maxStagger,
  offset,
  transitionFor,
} from "./motion";
import { cn } from "./utils";

type StaggerAttributes = Omit<
  HTMLAttributes<HTMLElement>,
  | "onDrag"
  | "onDragStart"
  | "onDragEnd"
  | "onAnimationStart"
  | "onAnimationEnd"
  | "onAnimationIteration"
>;

export interface StaggerGroupProps extends StaggerAttributes {
  children: ReactNode;
  as?: "div" | "ul" | "ol";
  trigger?: "mount" | "in-view";
  stagger?: number;
}

export function StaggerGroup({
  as = "div",
  trigger = "in-view",
  stagger = 0.08,
  children,
  className,
  ...props
}: StaggerGroupProps) {
  const reducedMotion = useReducedMotion();
  const Element =
    as === "ul" ? motion.ul : as === "ol" ? motion.ol : motion.div;
  const variants = {
    hidden: {},
    visible: {
      transition: {
        delayChildren: (index: number, total: number) =>
          reducedMotion
            ? 0
            : index * Math.min(stagger, maxStagger / Math.max(total - 1, 1)),
      },
    },
  };

  return (
    <Element
      {...props}
      data-slot="stagger-group"
      className={cn(className)}
      variants={variants}
      initial="hidden"
      animate={trigger === "mount" || reducedMotion ? "visible" : undefined}
      whileInView={trigger === "in-view" ? "visible" : undefined}
      viewport={{ once: true, amount: "some" }}
    >
      {children}
    </Element>
  );
}

export interface StaggerItemProps extends StaggerAttributes {
  children: ReactNode;
  as?: "div" | "li";
}

const itemVariants = {
  hidden: { opacity: 0, y: offset.lg },
  visible: { opacity: 1, y: 0 },
};

export function StaggerItem({
  as = "div",
  children,
  className,
  ...props
}: StaggerItemProps) {
  const reducedMotion = useReducedMotion();
  const Element = as === "li" ? motion.li : motion.div;
  return (
    <Element
      {...props}
      data-slot="stagger-item"
      className={cn(className)}
      variants={itemVariants}
      transition={transitionFor(reducedMotion, {
        duration: duration.reveal,
        ease: easeOut,
      })}
    >
      {children}
    </Element>
  );
}
