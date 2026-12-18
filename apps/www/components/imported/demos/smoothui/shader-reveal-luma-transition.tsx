"use client";

/**
 * Shader Reveal Luma Transition demo, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import ShaderRevealLumaTransition from "@/registry/dahomey/smoothui/shader-reveal-luma-transition";
import { TransitionDemoFrame } from "./_transition-demo-frame";

const ShaderRevealLumaTransitionDemo = () => (
  <TransitionDemoFrame
    artwork={["cinema", "supper"]}
    renderTransition={({ children, className, transitionKey }) => (
      <ShaderRevealLumaTransition
        className={className}
        transitionKey={transitionKey}
      >
        {children}
      </ShaderRevealLumaTransition>
    )}
  />
);

export default ShaderRevealLumaTransitionDemo;
