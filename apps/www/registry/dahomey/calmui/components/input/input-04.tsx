/**
 * Invalid Input, from Calm UI (https://calmui.dev).
 * Copyright 2025 Calm UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Field, FieldError, FieldLabel } from "../../primitives/field";
import { Input } from "@/components/dahomey/input";

export default function InputInvalidDemo() {
  return (
    <Field className="max-w-xs" data-invalid>
      <FieldLabel htmlFor="input-invalid">Email</FieldLabel>
      <Input
        aria-invalid
        defaultValue="koffi@"
        id="input-invalid"
        type="email"
      />
      <FieldError>Enter a valid email address.</FieldError>
    </Field>
  );
}
