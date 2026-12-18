"use client";

/**
 * Étapes d'un formulaire demo, from vip/ui (https://vip-ui.dev).
 * Copyright (c) 2026 vip/ui contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ChevronLeft as CaretLeftIcon, ChevronRight as CaretRightIcon } from "lucide-react";
import { useState } from "react";
import { Button } from "@/registry/dahomey/vipui/ui/button";
import { Stepper } from "@/registry/dahomey/vipui/ui/stepper";

const steps = [
  { label: "Details", description: "Add the essentials" },
  { label: "Review", description: "Check your choices" },
  { label: "Complete", description: "Ready to submit" },
];

function StepperDemo() {
  const [currentStep, setCurrentStep] = useState(0);

  return (
    <div className="grid w-full max-w-xl gap-4">
      <Stepper
        steps={steps}
        currentStep={currentStep}
        aria-label="Project setup progress"
      />
      <div className="flex justify-end gap-2 border-t border-border pt-4">
        <Button
          size="sm"
          variant="outline"
          isDisabled={currentStep === 0}
          onPress={() => setCurrentStep((step) => step - 1)}
        >
          <CaretLeftIcon size="1em" data-icon="inline-start" aria-hidden="true" /> Back
        </Button>
        <Button
          size="sm"
          isDisabled={currentStep === steps.length - 1}
          onPress={() => setCurrentStep((step) => step + 1)}
        >
          Next <CaretRightIcon size="1em" data-icon="inline-end" aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}

export default function TitledPreview() {
  return (
    <>
      <h2 className="sr-only">Étapes d'un formulaire</h2>
      <StepperDemo />
    </>
  );
}
