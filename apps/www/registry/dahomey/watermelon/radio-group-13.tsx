/**
 * Choix d'appareil, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useId } from 'react';
import { Smartphone as FaMobileAlt, Tablet as FaTabletAlt, Laptop as FaLaptop, Monitor as FaDesktop, Layers as FaLayerGroup } from "lucide-react";

import { RadioGroup, RadioGroupItem } from '@/components/dahomey/radio-group';

const RadioGroup13 = () => {
  const id = useId();

  const items = [
    { value: '1', label: 'Mobile', icon: FaMobileAlt },
    { value: '2', label: 'Tablet', icon: FaTabletAlt, disabled: true },
    { value: '3', label: 'Laptop', icon: FaLaptop },
    { value: '4', label: 'Desktop', icon: FaDesktop },
    { value: '5', label: 'Hybrid', icon: FaLayerGroup },
  ];

  return (
    <fieldset className="w-full max-w-96 space-y-4">
      <legend className="text-foreground text-sm font-medium">
        Select Device:
      </legend>

      <RadioGroup className="grid grid-cols-3 gap-2" defaultValue="1">
        {items.map((item) => {
          const Icon = item.icon;

          return (
            <label
              key={`${id}-${item.value}`}
              className="border-input has-data-[state=checked]:border-primary/80 has-data-[state=checked]:bg-accent/40 has-focus-visible:border-ring has-focus-visible:ring-ring/50 relative flex flex-col items-center justify-center gap-2 rounded-md border px-2 py-3 text-center transition outline-none has-focus-visible:ring-[3px] has-data-disabled:cursor-not-allowed has-data-disabled:opacity-50"
            >
              <RadioGroupItem
                id={`${id}-${item.value}`}
                value={item.value}
                className="sr-only after:absolute after:inset-0"
                aria-label={`device-radio-${item.value}`}
                disabled={item.disabled}
              />

              <Icon className="text-muted-foreground size-5 shrink-0" />

              <p className="text-foreground text-sm font-medium">
                {item.label}
              </p>
            </label>
          );
        })}
      </RadioGroup>
    </fieldset>
  );
};

export default RadioGroup13;
