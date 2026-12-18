"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";

/** The live demo of each motion item, loaded only where it is shown. */
export const MOTION_DEMOS: Record<string, ComponentType> = {
  "motion-tokens": dynamic(() => import("@/registry/dahomey/motion-demos/motion-tokens-demo")),
  "use-in-view": dynamic(() => import("@/registry/dahomey/motion-demos/use-in-view-demo")),
  "reveal": dynamic(() => import("@/registry/dahomey/motion-demos/reveal-demo")),
  "stagger": dynamic(() => import("@/registry/dahomey/motion-demos/stagger-demo")),
  "blur-fade": dynamic(() => import("@/registry/dahomey/motion-demos/blur-fade-demo")),
  "reveal-title": dynamic(() => import("@/registry/dahomey/motion-demos/reveal-title-demo")),
  "animated-list": dynamic(() => import("@/registry/dahomey/motion-demos/animated-list-demo")),
  "text-effect": dynamic(() => import("@/registry/dahomey/motion-demos/text-effect-demo")),
  "decode-text": dynamic(() => import("@/registry/dahomey/motion-demos/decode-text-demo")),
  "typed-eyebrow": dynamic(() => import("@/registry/dahomey/motion-demos/typed-eyebrow-demo")),
  "odometer": dynamic(() => import("@/registry/dahomey/motion-demos/odometer-demo")),
  "animated-number": dynamic(() => import("@/registry/dahomey/motion-demos/animated-number-demo")),
  "scroll-progress": dynamic(() => import("@/registry/dahomey/motion-demos/scroll-progress-demo")),
  "marquee": dynamic(() => import("@/registry/dahomey/motion-demos/marquee-demo")),
  "magnetic": dynamic(() => import("@/registry/dahomey/motion-demos/magnetic-demo")),
  "custom-cursor": dynamic(() => import("@/registry/dahomey/motion-demos/custom-cursor-demo")),
  "route-transition": dynamic(() => import("@/registry/dahomey/motion-demos/route-transition-demo")),
  "active-marker": dynamic(() => import("@/registry/dahomey/motion-demos/active-marker-demo")),
  "skeleton": dynamic(() => import("@/registry/dahomey/motion-demos/skeleton-demo")),
  "progress-steps": dynamic(() => import("@/registry/dahomey/motion-demos/progress-steps-demo")),
  "streaming-text": dynamic(() => import("@/registry/dahomey/motion-demos/streaming-text-demo")),
  "thinking-indicator": dynamic(() => import("@/registry/dahomey/motion-demos/thinking-indicator-demo")),
};
