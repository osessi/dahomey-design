/**
 * Disabled Radio Group, from Calm UI (https://calmui.dev).
 * Copyright 2025 Calm UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Label } from "@/components/dahomey/label";
import { RadioGroup, RadioGroupItem } from "@/components/dahomey/radio-group";

const options = [
  { value: "starter", label: "Starter" },
  { value: "pro", label: "Pro" },
  { value: "enterprise", label: "Enterprise (contact sales)", disabled: true },
];

export default function RadioGroupDisabledDemo() {
  return (
    <RadioGroup className="w-fit" defaultValue="starter">
      {options.map((option) => (
        <div className="flex items-center gap-2" key={option.value}>
          <RadioGroupItem
            className="data-disabled:cursor-not-allowed data-disabled:opacity-50"
            disabled={option.disabled}
            id={`plan-${option.value}`}
            value={option.value}
          />
          <Label
            className="peer-data-disabled:cursor-not-allowed peer-data-disabled:opacity-50"
            htmlFor={`plan-${option.value}`}
          >
            {option.label}
          </Label>
        </div>
      ))}
    </RadioGroup>
  );
}
