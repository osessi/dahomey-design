"use client";

/**
 * Warped Circle Transition demo, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import WarpedCircleTransition from "@/registry/dahomey/smoothui/warped-circle-transition";
import { TransitionDemoFrame } from "./_transition-demo-frame";

const WarpedCircleTransitionDemo = () => (
  <TransitionDemoFrame
    artwork={["yoga", "canyon"]}
    renderTransition={({ children, className, transitionKey }) => (
      <WarpedCircleTransition
        className={className}
        transitionKey={transitionKey}
      >
        {children}
      </WarpedCircleTransition>
    )}
  />
);

export default WarpedCircleTransitionDemo;
