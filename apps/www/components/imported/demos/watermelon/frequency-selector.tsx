"use client";

/**
 * Frequency Selector (base) demo, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from 'react';
import { FrequencySelector, type FrequencyData } from "@/registry/dahomey/watermelon/frequency-selector";

function FrequencySelectorDemo() {
    const [frequency, setFrequency] = useState<FrequencyData>({
        type: 'Weekly',
        subValue: 'Tue'
    });

    return (
        // Wrapper for centering and theme testing
        <div className="w-full min-h-100 flex items-center justify-center bg-transparent transition-colors duration-500">
            <FrequencySelector
                value={frequency}
                onChange={setFrequency}
            />
        </div>
    );
}

import { LayoutGroup as ScopedLayoutGroup } from "motion/react";

export default function ScopedPreview() {
  return (
    <ScopedLayoutGroup id="frequency-selector">
      <FrequencySelectorDemo />
    </ScopedLayoutGroup>
  );
}
