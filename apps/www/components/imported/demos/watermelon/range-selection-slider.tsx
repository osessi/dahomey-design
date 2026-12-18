"use client";

/**
 * Range Selection Slider (base) demo, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { PriceRangeCard } from "@/registry/dahomey/watermelon/range-selection-slider";

export default function RangeSelectionSliderDemo() {
  return (
    <PriceRangeCard
      defaultRange={[500, 3000]}
      min={0}
      max={10000}
      onApply={(range) => console.log("Applied:", range)}
      onCancel={(range) => console.log("Cancelled:", range)}
    />
  );
}
