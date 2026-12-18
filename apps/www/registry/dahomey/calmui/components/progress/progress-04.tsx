"use client";

/**
 * Step Progress, from Calm UI (https://calmui.dev).
 * Copyright 2025 Calm UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Progress, ProgressLabel, ProgressValue } from "../../primitives/progress";

const currentStep = 3;
const totalSteps = 5;

export default function ProgressStepsDemo() {
  return (
    <Progress className="w-full max-w-sm" max={totalSteps} value={currentStep}>
      <ProgressLabel>Set up your workspace</ProgressLabel>
      <ProgressValue>
        {() => `Step ${currentStep} of ${totalSteps}`}
      </ProgressValue>
    </Progress>
  );
}
