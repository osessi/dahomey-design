"use client";

/**
 * Animated Stepper demo, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import AnimatedStepper from "@/registry/dahomey/smoothui/animated-stepper";
import { useState } from "react";

const steps = [
  { label: "Account" },
  { label: "Profile" },
  { label: "Preferences" },
  { label: "Complete" },
];

export default function AnimatedStepperDemo() {
  const [currentStep, setCurrentStep] = useState(0);

  return (
    <div className="mx-auto w-full max-w-md px-4">
      <AnimatedStepper
        allowClickNavigation
        currentStep={currentStep}
        onStepChange={setCurrentStep}
        steps={steps}
      />
    </div>
  );
}
