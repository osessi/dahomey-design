/**
 * Textarea with Label, from Calm UI (https://calmui.dev).
 * Copyright 2025 Calm UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Field, FieldDescription, FieldLabel } from "../../primitives/field";
import { Textarea } from "@/components/dahomey/textarea";

export default function TextareaWithLabelDemo() {
  return (
    <Field className="max-w-sm">
      <FieldLabel htmlFor="textarea-message">Your message</FieldLabel>
      <Textarea id="textarea-message" placeholder="Type your message here." />
      <FieldDescription>Your message will be sent to support.</FieldDescription>
    </Field>
  );
}
