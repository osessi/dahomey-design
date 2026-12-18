"use client";

/**
 * Short Slide Right demo, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import ShortSlideRight from "@/registry/dahomey/smoothui/short-slide-right";

const ShortSlideRightDemo = () => (
  <div className="flex min-h-[300px] flex-col items-center justify-center gap-4 text-center">
    <ShortSlideRight
      className="font-bold text-4xl tracking-tight"
      phrases={[
        "Move with intent.",
        "Words glide across.",
        "Build the rhythm.",
      ]}
    />
  </div>
);

export default ShortSlideRightDemo;
