/**
 * File Input, from Calm UI (https://calmui.dev).
 * Copyright 2025 Calm UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Field, FieldLabel } from "../../primitives/field";
import { Input } from "@/components/dahomey/input";

export default function InputFileDemo() {
  return (
    <Field className="max-w-xs">
      <FieldLabel htmlFor="input-file">Picture</FieldLabel>
      <Input id="input-file" type="file" />
    </Field>
  );
}
