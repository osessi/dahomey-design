"use client";

/**
 * Tooltip demo, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import SmoothButton from "@/registry/dahomey/smoothui/smooth-button";
import Tooltip from "@/registry/dahomey/smoothui/tooltip";

const FeaturesDemo = () => (
  <div className="flex items-center justify-center gap-4 p-8">
    <Tooltip content="Add to library" side="top">
      <SmoothButton type="button" variant="outline">
        Hover me
      </SmoothButton>
    </Tooltip>
  </div>
);

export const demoScenes = {
  Features: FeaturesDemo,
};

export default function TooltipDemo() {
  return <FeaturesDemo />;
}
