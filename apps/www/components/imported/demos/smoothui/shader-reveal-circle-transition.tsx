"use client";

/**
 * Shader Reveal Circle Transition demo, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import ShaderRevealCircleTransition from "@/registry/dahomey/smoothui/shader-reveal-circle-transition";
import { TransitionDemoFrame } from "./_transition-demo-frame";

const ShaderRevealCircleTransitionDemo = () => (
  <TransitionDemoFrame
    artwork={["river", "terracotta"]}
    renderTransition={({ children, className, transitionKey }) => (
      <ShaderRevealCircleTransition
        className={className}
        transitionKey={transitionKey}
      >
        {children}
      </ShaderRevealCircleTransition>
    )}
  />
);

export default ShaderRevealCircleTransitionDemo;
