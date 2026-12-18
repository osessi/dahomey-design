"use client";

/**
 * Textarea demo, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import Textarea from "@/registry/dahomey/smoothui/textarea";

const FeaturesDemo = () => (
  <div className="w-full max-w-sm p-8">
    <Textarea aria-label="Message" placeholder="Write a message…" />
  </div>
);

const CompactDemo = () => (
  <div className="w-full max-w-sm p-8">
    <Textarea aria-label="Note" placeholder="Quick note" rows={2} />
  </div>
);

export const demoScenes = {
  Compact: CompactDemo,
  Features: FeaturesDemo,
};

export default function TextareaDemo() {
  return <FeaturesDemo />;
}
