/**
 * Disabled Checkbox, from Calm UI (https://calmui.dev).
 * Copyright 2025 Calm UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Checkbox } from "@/components/dahomey/checkbox";
import { Field, FieldLabel } from "../../primitives/field";

export default function CheckboxDisabledDemo() {
  return (
    <div className="flex flex-col gap-3">
      <Field data-disabled orientation="horizontal">
        <Checkbox disabled id="checkbox-disabled" />
        <FieldLabel htmlFor="checkbox-disabled">Unchecked</FieldLabel>
      </Field>
      <Field data-disabled orientation="horizontal">
        <Checkbox defaultChecked disabled id="checkbox-disabled-checked" />
        <FieldLabel htmlFor="checkbox-disabled-checked">Checked</FieldLabel>
      </Field>
    </div>
  );
}
