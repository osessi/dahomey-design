"use client";

/**
 * Slider demo, from neobrutal-ui (https://neobrutal-ui.andongmin.com).
 * Copyright (c) 2023 Samuel Breznjak. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Slider } from "@/registry/dahomey/neobrutal/slider";

export default function SliderDemo() {
  return (
    <Slider
      defaultValue={[33]}
      getAriaLabel={() => "Value"}
      getAriaValueText={(_, value) => `${value} percent`}
      max={100}
      step={1}
    />
  );
}
