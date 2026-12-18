"use client";

/**
 * Sdf Circle Transition demo, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import SdfCircleTransition from "@/registry/dahomey/smoothui/sdf-circle-transition";
import { TransitionDemoFrame } from "./_transition-demo-frame";

const SdfCircleTransitionDemo = () => (
  <TransitionDemoFrame
    artwork={["dawn", "glacier"]}
    renderTransition={({ children, className, transitionKey }) => (
      <SdfCircleTransition className={className} transitionKey={transitionKey}>
        {children}
      </SdfCircleTransition>
    )}
  />
);

export default SdfCircleTransitionDemo;
