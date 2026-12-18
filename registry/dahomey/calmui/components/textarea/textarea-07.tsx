/**
 * Auto-Growing Textarea, from Calm UI (https://calmui.dev).
 * Copyright 2025 Calm UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Field, FieldDescription, FieldLabel } from "../../primitives/field";
import { Textarea } from "@/components/dahomey/textarea";

export default function TextareaAutoGrowDemo() {
  return (
    <Field className="max-w-sm">
      <FieldLabel htmlFor="textarea-auto-grow">Release notes</FieldLabel>
      <Textarea
        className="max-h-40"
        id="textarea-auto-grow"
        placeholder="Summarize what changed in this release"
      />
      <FieldDescription>
        The field grows as you type, then scrolls.
      </FieldDescription>
    </Field>
  );
}
