"use client";

/**
 * Shader Reveal Planetary Transition demo, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import ShaderRevealPlanetaryTransition from "@/registry/dahomey/smoothui/shader-reveal-planetary-transition";
import { TransitionDemoFrame } from "./_transition-demo-frame";

const ShaderRevealPlanetaryTransitionDemo = () => (
  <TransitionDemoFrame
    artwork={["glacier", "coast"]}
    renderTransition={({ children, className, transitionKey }) => (
      <ShaderRevealPlanetaryTransition
        className={className}
        transitionKey={transitionKey}
      >
        {children}
      </ShaderRevealPlanetaryTransition>
    )}
  />
);

export default ShaderRevealPlanetaryTransitionDemo;
