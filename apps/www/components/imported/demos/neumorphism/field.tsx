"use client";

/**
 * Field demo, from Neumorphism UI (https://neumorphism-ui.andongmin.com).
 * Copyright (c) 2026 andongmin94. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Field, FieldControl, FieldDescription, FieldLabel } from "@/registry/dahomey/neumorphism/field";

export default function Example() {
  return (
    <Field name="displayName">
      <FieldLabel>Display name</FieldLabel>
      <FieldControl defaultValue="Aïcha" />
      <FieldDescription>This name appears on your profile.</FieldDescription>
    </Field>
  );
}