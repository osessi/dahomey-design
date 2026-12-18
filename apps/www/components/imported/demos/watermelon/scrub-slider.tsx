"use client";

/**
 * Scrub Slider (base) demo, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ScrubSlider } from "@/registry/dahomey/watermelon/scrub-slider";

function ScrubSliderDemo() {
  return <ScrubSlider initialValue={10} tickCount={30} />;
}

export default ScrubSliderDemo;
