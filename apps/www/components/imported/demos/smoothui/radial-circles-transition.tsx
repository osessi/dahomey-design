"use client";

/**
 * Radial Circles Transition demo, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import RadialCirclesTransition from "@/registry/dahomey/smoothui/radial-circles-transition";
import { TransitionDemoFrame } from "./_transition-demo-frame";

const RadialCirclesTransitionDemo = () => (
  <TransitionDemoFrame
    artwork={["estuary", "cove"]}
    renderTransition={({ children, className, transitionKey }) => (
      <RadialCirclesTransition
        className={className}
        transitionKey={transitionKey}
      >
        {children}
      </RadialCirclesTransition>
    )}
  />
);

export default RadialCirclesTransitionDemo;
