/**
 * Vertical Slider, from Calm UI (https://calmui.dev).
 * Copyright 2025 Calm UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Slider } from "../../primitives/slider";

export default function SliderVerticalDemo() {
  return (
    <div className="flex h-40 items-center gap-8">
      <Slider defaultValue={[50]} orientation="vertical" />
      <Slider defaultValue={[20, 80]} orientation="vertical" />
    </div>
  );
}
