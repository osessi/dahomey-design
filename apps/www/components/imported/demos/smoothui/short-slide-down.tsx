"use client";

/**
 * Short Slide Down demo, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import ShortSlideDown from "@/registry/dahomey/smoothui/short-slide-down";

const ShortSlideDownDemo = () => (
  <div className="flex min-h-[300px] flex-col items-center justify-center gap-4 text-center">
    <ShortSlideDown
      className="font-bold text-4xl tracking-tight"
      phrases={["Words drop down", "Lines stack centered", "Build the column"]}
    />
  </div>
);

export default ShortSlideDownDemo;
