/**
 * Input with Label, from Calm UI (https://calmui.dev).
 * Copyright 2025 Calm UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Field, FieldDescription, FieldLabel } from "../../primitives/field";
import { Input } from "@/components/dahomey/input";

export default function InputWithLabelDemo() {
  return (
    <Field className="max-w-xs">
      <FieldLabel htmlFor="input-username">Username</FieldLabel>
      <Input id="input-username" placeholder="koffi" />
      <FieldDescription>This is your public display name.</FieldDescription>
    </Field>
  );
}
