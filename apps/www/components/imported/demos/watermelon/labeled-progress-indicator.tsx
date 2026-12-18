"use client";

/**
 * Labeled Progress Indicator (base) demo, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { LabeledProgressIndicator } from "@/registry/dahomey/watermelon/labeled-progress-indicator";

const labels = [
  'almost there',
  'working now',
  'one moment',
  'finishing up',
  'hang tight',
];

function LabeledProgressIndicatorDemo() {
  return (
    <LabeledProgressIndicator
      labels={labels}
      progress="55%"
      intervalMs={2000}
    />
  );
}

export default LabeledProgressIndicatorDemo;
