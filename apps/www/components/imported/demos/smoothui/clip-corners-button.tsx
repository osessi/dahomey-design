"use client";

/**
 * Clip Corners Button demo, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import ClipCornersButton from "@/registry/dahomey/smoothui/clip-corners-button";

const Example = () => (
  <div className="flex min-h-[200px] items-center justify-center">
    <ClipCornersButton onClick={() => console.log("Button clicked!")}>
      Click Me
    </ClipCornersButton>
  </div>
);

export default Example;
