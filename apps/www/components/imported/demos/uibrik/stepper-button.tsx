"use client";

/**
 * Stepper Button demo, from uibrik (https://uibrik.com).
 * Copyright (c) 2026 uibrik. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { StepperButton } from "@/registry/dahomey/uibrik/stepper-button/stepper-button";

export default function Preview() {
  return (
    <>
    <StepperButton
      label="Add to cart"
      max={9}
      variant="solid"
      size="md"
      trashAtOne
      radius={12}
      defaultValue={0}
      onChange={(quantity) => {}}
    />
    </>
  );
}
