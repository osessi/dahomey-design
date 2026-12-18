"use client";

/**
 * Adaptive Slider (base) demo, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { AdaptiveSlider } from "@/registry/dahomey/watermelon/adaptive-slider"

function AdaptiveSliderDemo() {
    return (
        <div className="flex justify-center items-center">
            <AdaptiveSlider
                min={100}
                max={800}
                step={50}
                defaultValue={300}
            />
        </div>
    )
}

export default AdaptiveSliderDemo