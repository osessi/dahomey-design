"use client";

/**
 * Usage Limit Slider Card demo, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { UsageLimitSliderCard } from "@/registry/dahomey/reactframe/usage-limit-slider-card/usage-limit-slider-card";

export default function Demo() {
  return (
    <div className="w-full overflow-hidden" style={{ maxHeight: 864 }}>
      <UsageLimitSliderCard />
    </div>
  );
}
