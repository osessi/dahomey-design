"use client";

/**
 * Shader Reveal Wipe Transition demo, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import ShaderRevealWipeTransition from "@/registry/dahomey/smoothui/shader-reveal-wipe-transition";
import { TransitionDemoFrame } from "./_transition-demo-frame";

const ShaderRevealWipeTransitionDemo = () => (
  <TransitionDemoFrame
    artwork={["coast", "dawn"]}
    renderTransition={({ children, className, transitionKey }) => (
      <ShaderRevealWipeTransition
        className={className}
        transitionKey={transitionKey}
      >
        {children}
      </ShaderRevealWipeTransition>
    )}
  />
);

export default ShaderRevealWipeTransitionDemo;
