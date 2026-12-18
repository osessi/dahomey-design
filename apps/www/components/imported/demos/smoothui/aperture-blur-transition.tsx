"use client";

/**
 * Aperture Blur Transition demo, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import ApertureBlurTransition from "@/registry/dahomey/smoothui/aperture-blur-transition";
import { TransitionDemoFrame } from "./_transition-demo-frame";

const ApertureBlurTransitionDemo = () => (
  <TransitionDemoFrame
    artwork={["terracotta", "dunes"]}
    renderTransition={({ children, className, transitionKey }) => (
      <ApertureBlurTransition
        className={className}
        transitionKey={transitionKey}
      >
        {children}
      </ApertureBlurTransition>
    )}
  />
);

export default ApertureBlurTransitionDemo;
