"use client";

/**
 * Stepper input demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { StepperInput } from "@/registry/dahomey/hairline/stepper-input";
import "./_sounds";

import { stub } from "../stub";

const updateSeats = stub();

export default function Demo() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
<StepperInput
  label="Workspace seats"
  defaultValue={5}
  min={1}
  max={50}
  unit="seats"
  onValueChange={(seats) => updateSeats(seats)}
/>
    </div>
  );
}
