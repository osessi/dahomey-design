"use client";

/**
 * Prism Sweep Transition demo, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import PrismSweepTransition from "@/registry/dahomey/smoothui/prism-sweep-transition";
import { TransitionDemoFrame } from "./_transition-demo-frame";

const PrismSweepTransitionDemo = () => (
  <TransitionDemoFrame
    artwork={["canyon", "river"]}
    renderTransition={({ children, className, transitionKey }) => (
      <PrismSweepTransition
        className={className}
        direction="left"
        duration={1500}
        transitionKey={transitionKey}
      >
        {children}
      </PrismSweepTransition>
    )}
  />
);

export default PrismSweepTransitionDemo;
