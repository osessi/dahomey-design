"use client";

/**
 * Shared Axis Y demo, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import SharedAxisY from "@/registry/dahomey/smoothui/shared-axis-y";

const SharedAxisYDemo = () => (
  <div className="flex min-h-[300px] flex-col items-center justify-center gap-4 text-center">
    <SharedAxisY
      className="font-bold text-4xl tracking-tight"
      phrases={[
        "Layered navigation.",
        "Hierarchy made clear.",
        "Depth with restraint.",
      ]}
    />
  </div>
);

export default SharedAxisYDemo;
