"use client";

/**
 * Shader Reveal Zoom Transition demo, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import ShaderRevealZoomTransition from "@/registry/dahomey/smoothui/shader-reveal-zoom-transition";
import { TransitionDemoFrame } from "./_transition-demo-frame";

const ShaderRevealZoomTransitionDemo = () => (
  <TransitionDemoFrame
    artwork={["cove", "terracotta"]}
    renderTransition={({ children, className, transitionKey }) => (
      <ShaderRevealZoomTransition
        className={className}
        transitionKey={transitionKey}
      >
        {children}
      </ShaderRevealZoomTransition>
    )}
  />
);

export default ShaderRevealZoomTransitionDemo;
