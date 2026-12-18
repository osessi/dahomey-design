"use client";

/**
 * Number Flow demo, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import NumberFlow from "@/registry/dahomey/smoothui/number-flow";

const Example = () => (
  <div className="flex min-h-[300px] items-center justify-center">
    <NumberFlow max={999} min={0} />
  </div>
);

export default Example;
