/**
 * Invalid Checkbox, from Calm UI (https://calmui.dev).
 * Copyright 2025 Calm UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Checkbox } from "@/components/dahomey/checkbox";
import { Field, FieldLabel } from "../../primitives/field";

export default function CheckboxInvalidDemo() {
  return (
    <Field className="w-fit" data-invalid orientation="horizontal">
      <Checkbox aria-invalid id="checkbox-invalid" />
      <FieldLabel htmlFor="checkbox-invalid">
        Accept terms and conditions
      </FieldLabel>
    </Field>
  );
}
