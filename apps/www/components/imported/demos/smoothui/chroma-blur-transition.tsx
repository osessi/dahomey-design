"use client";

/**
 * Chroma Blur Transition demo, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import ChromaBlurTransition from "@/registry/dahomey/smoothui/chroma-blur-transition";
import { TransitionDemoFrame } from "./_transition-demo-frame";

const ChromaBlurTransitionDemo = () => (
  <TransitionDemoFrame
    artwork={["meadow", "estuary"]}
    renderTransition={({ children, className, transitionKey }) => (
      <ChromaBlurTransition className={className} transitionKey={transitionKey}>
        {children}
      </ChromaBlurTransition>
    )}
  />
);

export default ChromaBlurTransitionDemo;
