"use client";

/**
 * Spinner demo, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import Spinner from "@/registry/dahomey/smoothui/spinner";

const FeaturesDemo = () => (
  <div className="flex items-center gap-6 p-8">
    <Spinner size="sm" />
    <Spinner />
    <Spinner size="lg" />
  </div>
);

const LabeledDemo = () => (
  <div className="flex items-center gap-2 p-8 text-muted-foreground text-sm">
    <Spinner aria-label="Saving changes" />
    Saving…
  </div>
);

export const demoScenes = {
  Features: FeaturesDemo,
  Labeled: LabeledDemo,
};

export default function SpinnerDemo() {
  return <FeaturesDemo />;
}
