"use client";

/**
 * Shader Reveal Stripes Transition demo, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import ShaderRevealStripesTransition from "@/registry/dahomey/smoothui/shader-reveal-stripes-transition";
import { TransitionDemoFrame } from "./_transition-demo-frame";

const ShaderRevealStripesTransitionDemo = () => (
  <TransitionDemoFrame
    artwork={["terraces", "river"]}
    renderTransition={({ children, className, transitionKey }) => (
      <ShaderRevealStripesTransition
        className={className}
        transitionKey={transitionKey}
      >
        {children}
      </ShaderRevealStripesTransition>
    )}
  />
);

export default ShaderRevealStripesTransitionDemo;
