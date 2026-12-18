"use client";

/**
 * Shared Axis Z demo, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import SharedAxisZ from "@/registry/dahomey/smoothui/shared-axis-z";

const SharedAxisZDemo = () => (
  <div className="flex min-h-[300px] flex-col items-center justify-center gap-4 text-center">
    <SharedAxisZ
      className="font-bold text-4xl tracking-tight"
      phrases={[
        "Zooming between states.",
        "Elevate and settle.",
        "Scale with purpose.",
      ]}
    />
  </div>
);

export default SharedAxisZDemo;
