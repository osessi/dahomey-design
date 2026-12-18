"use client";

/**
 * Shader Reveal Push Transition demo, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import ShaderRevealPushTransition from "@/registry/dahomey/smoothui/shader-reveal-push-transition";
import { TransitionDemoFrame } from "./_transition-demo-frame";

const ShaderRevealPushTransitionDemo = () => (
  <TransitionDemoFrame
    artwork={["alpine", "forest"]}
    renderTransition={({ children, className, transitionKey }) => (
      <ShaderRevealPushTransition
        className={className}
        transitionKey={transitionKey}
      >
        {children}
      </ShaderRevealPushTransition>
    )}
  />
);

export default ShaderRevealPushTransitionDemo;
