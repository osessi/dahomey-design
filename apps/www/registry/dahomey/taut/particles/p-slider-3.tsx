/**
 * p-slider-3, from Taut UI (https://taut-ui.com).
 * Copyright (c) 2026 Williamlp-dev. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Slider, SliderValue } from "../ui/slider";

export default function Particle() {
  return (
    <Slider
      className="w-full max-w-xs"
      defaultValue={40}
      max={100}
      min={0}
      showTicks
      showValueIndicator
      step={20}
    >
      <div className="mb-1 flex items-center justify-between gap-2">
        <span className="font-medium text-sm">Quality</span>
        <SliderValue className="text-muted-foreground tabular-nums" />
      </div>
    </Slider>
  );
}
