"use client";

/**
 * stepper (base) demo, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import { Stepper } from "@/registry/dahomey/watermelon/stepper";

export default function StepperDemo() {
  const [value, setValue] = useState(50);

  return (
      <Stepper min={0} max={200} value={value} onChange={setValue} />
  );
}
