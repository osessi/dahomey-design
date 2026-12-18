/**
 * Invalid Textarea, from Calm UI (https://calmui.dev).
 * Copyright 2025 Calm UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Field, FieldError, FieldLabel } from "../../primitives/field";
import { Textarea } from "@/components/dahomey/textarea";

export default function TextareaInvalidDemo() {
  return (
    <Field className="max-w-sm" data-invalid>
      <FieldLabel htmlFor="textarea-invalid">Bio</FieldLabel>
      <Textarea aria-invalid id="textarea-invalid" placeholder="Tell us about yourself" />
      <FieldError>Bio must be at least 20 characters.</FieldError>
    </Field>
  );
}
