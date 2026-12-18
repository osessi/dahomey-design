"use client";

/**
 * Shader Reveal Noise Transition demo, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import ShaderRevealNoiseTransition from "@/registry/dahomey/smoothui/shader-reveal-noise-transition";
import { TransitionDemoFrame } from "./_transition-demo-frame";

const ShaderRevealNoiseTransitionDemo = () => (
  <TransitionDemoFrame
    artwork={["wind", "alpine"]}
    renderTransition={({ children, className, transitionKey }) => (
      <ShaderRevealNoiseTransition
        className={className}
        transitionKey={transitionKey}
      >
        {children}
      </ShaderRevealNoiseTransition>
    )}
  />
);

export default ShaderRevealNoiseTransitionDemo;
