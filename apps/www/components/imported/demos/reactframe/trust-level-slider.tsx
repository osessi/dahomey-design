"use client";

/**
 * Trust Level Slider demo, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { TrustLevelSlider } from "@/registry/dahomey/reactframe/trust-level-slider/trust-level-slider";

export default function Demo() {
  return (
    <div className="w-full overflow-hidden" style={{ maxHeight: 648 }}>
      <TrustLevelSlider />
    </div>
  );
}
