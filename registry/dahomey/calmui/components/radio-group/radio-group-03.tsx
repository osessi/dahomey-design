/**
 * Horizontal Radio Group, from Calm UI (https://calmui.dev).
 * Copyright 2025 Calm UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Label } from "@/components/dahomey/label";
import { RadioGroup, RadioGroupItem } from "@/components/dahomey/radio-group";

const sizes = [
  { value: "small", label: "Small" },
  { value: "medium", label: "Medium" },
  { value: "large", label: "Large" },
];

export default function RadioGroupHorizontalDemo() {
  return (
    <RadioGroup
      aria-label="Size"
      className="flex w-fit flex-wrap gap-6"
      defaultValue="medium"
    >
      {sizes.map((size) => (
        <div className="flex items-center gap-2" key={size.value}>
          <RadioGroupItem id={`size-${size.value}`} value={size.value} />
          <Label htmlFor={`size-${size.value}`}>{size.label}</Label>
        </div>
      ))}
    </RadioGroup>
  );
}
