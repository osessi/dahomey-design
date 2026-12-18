"use client";

/**
 * Shared Axis X demo, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import SharedAxisX from "@/registry/dahomey/smoothui/shared-axis-x";

const SharedAxisXDemo = () => (
  <div className="flex min-h-[300px] flex-col items-center justify-center gap-4 text-center">
    <SharedAxisX
      className="font-bold text-4xl tracking-tight"
      phrases={[
        "Move with purpose.",
        "Direction matters.",
        "Axis of progress.",
      ]}
    />
  </div>
);

export default SharedAxisXDemo;
