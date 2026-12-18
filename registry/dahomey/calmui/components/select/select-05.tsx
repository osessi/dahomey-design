/**
 * Select with Disabled Item, from Calm UI (https://calmui.dev).
 * Copyright 2025 Calm UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/dahomey/select";

const fruits = [
  { label: "Apple", value: "apple" },
  { label: "Banana (out of stock)", value: "banana", disabled: true },
  { label: "Blueberry", value: "blueberry" },
  { label: "Grapes", value: "grapes" },
];

export default function SelectDisabledItemDemo() {
  return (
    <Select items={fruits}>
      <SelectTrigger className="w-[220px]">
        <SelectValue placeholder="Select a fruit" />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          {fruits.map((fruit) => (
            <SelectItem
              disabled={fruit.disabled}
              key={fruit.value}
              value={fruit.value}
            >
              {fruit.label}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}
