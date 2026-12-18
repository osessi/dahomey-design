"use client";

/**
 * Slider demo, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import Slider from "@/registry/dahomey/smoothui/slider";
import { useState } from "react";

const FeaturesDemo = () => {
  const [value, setValue] = useState(40);

  return (
    <div className="flex w-full flex-col items-center justify-center gap-3 p-8">
      <Slider
        aria-label="Volume"
        className="w-full max-w-xs"
        onValueChange={setValue}
        value={value}
      />
      <p className="text-muted-foreground text-sm tabular-nums">{value}</p>
    </div>
  );
};

const DisabledDemo = () => (
  <div className="flex w-full items-center justify-center p-8">
    <Slider
      aria-label="Disabled volume"
      className="w-full max-w-xs"
      defaultValue={60}
      disabled
    />
  </div>
);

export const demoScenes = {
  Disabled: DisabledDemo,
  Features: FeaturesDemo,
};

export default function SliderDemo() {
  return <FeaturesDemo />;
}
