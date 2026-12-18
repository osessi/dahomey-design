"use client";

/**
 * Step Progress demo, from GooseUI (https://gooseui.pro).
 * Copyright (c) 2024 GooseUI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { StepProgressDemo } from "@/registry/dahomey/gooseui/previews/step-progress";

export default function Preview() {
  return (
    <div style={{ width: 380, maxWidth: "100%" }}>
      <StepProgressDemo />
    </div>
  );
}
