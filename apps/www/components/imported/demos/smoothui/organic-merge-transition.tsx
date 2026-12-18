"use client";

/**
 * Organic Merge Transition demo, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import OrganicMergeTransition from "@/registry/dahomey/smoothui/organic-merge-transition";
import { TransitionDemoFrame } from "./_transition-demo-frame";

const OrganicMergeTransitionDemo = () => (
  <TransitionDemoFrame
    artwork={["forest", "terraces"]}
    renderTransition={({ children, className, transitionKey }) => (
      <OrganicMergeTransition
        className={className}
        transitionKey={transitionKey}
      >
        {children}
      </OrganicMergeTransition>
    )}
  />
);

export default OrganicMergeTransitionDemo;
