/**
 * Invalid Select, from Calm UI (https://calmui.dev).
 * Copyright 2025 Calm UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Field, FieldError, FieldLabel } from "../../primitives/field";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/dahomey/select";

const countries = [
  { label: "Canada", value: "ca" },
  { label: "Germany", value: "de" },
  { label: "India", value: "in" },
  { label: "United States", value: "us" },
];

export default function SelectInvalidDemo() {
  return (
    <Field className="max-w-xs" data-invalid>
      <FieldLabel htmlFor="select-invalid">Country</FieldLabel>
      <Select items={countries}>
        <SelectTrigger aria-invalid className="w-full" id="select-invalid">
          <SelectValue placeholder="Select a country" />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            {countries.map((country) => (
              <SelectItem key={country.value} value={country.value}>
                {country.label}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
      <FieldError>Select a country to continue.</FieldError>
    </Field>
  );
}
