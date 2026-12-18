"use client";

/**
 * Quantity Stepper, from Avara UI (https://avaraui.com).
 * Copyright (c) 2026 AlgorizeTech. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { QuantityStepper, type QuantityStepperProps } from "../blocks/QuantityStepperBlock";

export default function QuantityStepperDemo({
  variant = "default",
  color = "primary",
}: Pick<QuantityStepperProps, "variant" | "color">) {
  return (
    <div className="w-full">
      <div className="mx-auto flex w-full max-w-xl items-center justify-center p-4 sm:p-6 md:p-8">
        <QuantityStepper
          key={`${variant}-${color}`}
          variant={variant}
          color={color}
          label={variant === "card" ? "Seats" : "Select Quantity"}
          initialValue={variant === "card" ? 2 : 1}
          min={1}
          max={10}
        />
      </div>
    </div>
  );
}
