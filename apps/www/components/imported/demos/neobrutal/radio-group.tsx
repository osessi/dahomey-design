"use client";

/**
 * Radio group demo, from neobrutal-ui (https://neobrutal-ui.andongmin.com).
 * Copyright (c) 2023 Samuel Breznjak. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useId } from "react";

import { Label } from "@/registry/dahomey/neobrutal/label";
import { RadioGroup, RadioGroupItem } from "@/registry/dahomey/neobrutal/radio-group";

const densities = [
  {
    value: "comfortable",
    label: "Comfortable",
    detail: "More breathing room for forms and documentation.",
  },
  {
    value: "balanced",
    label: "Balanced",
    detail: "A practical default for most product screens.",
  },
  {
    value: "compact",
    label: "Compact",
    detail: "Higher information density for dashboards.",
  },
];

export default function RadioGroupDemo() {
  const labelId = useId();

  return (
    <fieldset className="w-full max-w-md">
      <legend id={labelId} className="mb-3 font-bold">
        Interface density
      </legend>
      <RadioGroup aria-labelledby={labelId} defaultValue="balanced" className="grid gap-2">
        {densities.map((density) => (
          <div
            key={density.value}
            className="flex items-start gap-3 rounded-[6px] border-2 border-foreground bg-surface-1 p-3 has-[[data-checked]]:bg-primary has-[[data-checked]]:text-primary-foreground"
          >
            <RadioGroupItem
              value={density.value}
              id={`density-${density.value}`}
              className="mt-0.5"
            />
            <Label
              htmlFor={`density-${density.value}`}
              className="grid cursor-pointer gap-1 leading-none"
            >
              <span className="font-bold">{density.label}</span>
              <span className="text-sm font-medium leading-5 opacity-80">{density.detail}</span>
            </Label>
          </div>
        ))}
      </RadioGroup>
    </fieldset>
  );
}
