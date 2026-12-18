/**
 * p-field-2, from Taut UI (https://taut-ui.com).
 * Copyright (c) 2026 Williamlp-dev. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "../ui/field";
import { Input } from "../ui/input";

export default function Particle() {
  return (
    <Field invalid>
      <FieldLabel>Work email</FieldLabel>
      <Input defaultValue="lucas@invalid" type="email" />
      <FieldDescription>Use your company email address.</FieldDescription>
      <FieldError match>Please enter a valid email address.</FieldError>
    </Field>
  );
}
