"use client";

/**
 * Sdf Blob Transition demo, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import SdfBlobTransition from "@/registry/dahomey/smoothui/sdf-blob-transition";
import { TransitionDemoFrame } from "./_transition-demo-frame";

const SdfBlobTransitionDemo = () => (
  <TransitionDemoFrame
    artwork={["supper", "cinema"]}
    renderTransition={({ children, className, transitionKey }) => (
      <SdfBlobTransition className={className} transitionKey={transitionKey}>
        {children}
      </SdfBlobTransition>
    )}
  />
);

export default SdfBlobTransitionDemo;
